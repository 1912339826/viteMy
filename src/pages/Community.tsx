import { useState, useEffect } from 'react'
import { Heart, MessageCircle, Send, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { apiGet, apiPost } from '../hooks/useApi'
import { useAuthStore } from '../store/authStore'
import { cn } from '../lib/utils'

const LANGUAGES = ['All', 'English', 'Japanese', 'Korean'] as const

interface Post {
  id: number
  userId: number
  username: string
  avatar: string
  content: string
  images: string[]
  language: string
  likes: number
  isLiked: boolean
  createdAt: string
}

interface Comment {
  id: number
  postId: number
  userId: number
  username: string
  avatar: string
  content: string
  createdAt: string
}

interface PostsResponse {
  posts: Post[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export default function Community() {
  const { user } = useAuthStore()
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>('All')
  const [posts, setPosts] = useState<Post[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newPost, setNewPost] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [expandedPost, setExpandedPost] = useState<number | null>(null)
  const [comments, setComments] = useState<Record<number, Comment[]>>({})
  const [commentsLoading, setCommentsLoading] = useState<Record<number, boolean>>({})
  const [newComment, setNewComment] = useState<Record<number, string>>({})
  const [commentSubmitting, setCommentSubmitting] = useState<Record<number, boolean>>({})

  const fetchPosts = async (page: number) => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (language !== 'All') {
        params.set('language', language.toLowerCase())
      }
      const res = await apiGet<PostsResponse>(`/community/posts?${params}`)
      setPosts(res.data.posts)
      setTotalPages(res.data.pagination.totalPages)
      setCurrentPage(res.data.pagination.page)
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载帖子失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts(1)
  }, [language])

  const handleCreatePost = async () => {
    if (!newPost.trim()) return
    setSubmitting(true)
    try {
      const lang = language === 'All' ? 'english' : language.toLowerCase()
      await apiPost('/community/posts', { content: newPost.trim(), language: lang })
      setNewPost('')
      fetchPosts(1)
    } catch (err) {
      setError(err instanceof Error ? err.message : '发布失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLike = async (postId: number) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    )
    try {
      await apiPost(`/community/posts/${postId}/like`, {})
    } catch {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 }
            : p
        )
      )
    }
  }

  const toggleComments = async (postId: number) => {
    if (expandedPost === postId) {
      setExpandedPost(null)
      return
    }
    setExpandedPost(postId)
    if (!comments[postId]) {
      setCommentsLoading((prev) => ({ ...prev, [postId]: true }))
      try {
        const res = await apiGet<Comment[]>(`/community/posts/${postId}/comments`)
        setComments((prev) => ({ ...prev, [postId]: res.data }))
      } catch {
        setComments((prev) => ({ ...prev, [postId]: [] }))
      } finally {
        setCommentsLoading((prev) => ({ ...prev, [postId]: false }))
      }
    }
  }

  const handleAddComment = async (postId: number) => {
    const content = newComment[postId]?.trim()
    if (!content) return
    setCommentSubmitting((prev) => ({ ...prev, [postId]: true }))
    try {
      const res = await apiPost<Comment>(`/community/posts/${postId}/comments`, { content })
      setComments((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), res.data],
      }))
      setNewComment((prev) => ({ ...prev, [postId]: '' }))
    } catch {
      // silently fail
    } finally {
      setCommentSubmitting((prev) => ({ ...prev, [postId]: false }))
    }
  }

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return '刚刚'
    if (mins < 60) return `${mins}分钟前`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}小时前`
    const days = Math.floor(hours / 24)
    if (days < 30) return `${days}天前`
    return date.toLocaleDateString('zh-CN')
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-[#1A237E] mb-6">社区</h1>

      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
        {LANGUAGES.map((lang) => (
          <button
            key={lang}
            onClick={() => setLanguage(lang)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap',
              language === lang
                ? 'bg-[#1A237E] text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            )}
          >
            {lang === 'All' ? '全部' : lang}
          </button>
        ))}
      </div>

      {user && (
        <div className="card mb-6">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="分享你的学习心得..."
            rows={3}
            className="input-field resize-none mb-3"
          />
          <div className="flex justify-end">
            <button
              onClick={handleCreatePost}
              disabled={!newPost.trim() || submitting}
              className="btn-accent flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              发布
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-[#1A237E]" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">暂无帖子</div>
      ) : (
        <>
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="card">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#FF6F61] flex items-center justify-center text-white text-sm font-medium shrink-0">
                    {post.avatar && !post.avatar.includes('default') ? (
                      <img src={post.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      post.username.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 text-sm">{post.username}</span>
                      <span className="text-xs text-gray-400">{formatTime(post.createdAt)}</span>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
                    <div className="flex items-center gap-4 mt-3">
                      <motion.button
                        whileTap={{ scale: 1.3 }}
                        onClick={() => handleLike(post.id)}
                        className="flex items-center gap-1.5 text-sm"
                      >
                        <Heart
                          className={cn(
                            'w-4 h-4 transition-colors',
                            post.isLiked ? 'fill-red-500 text-red-500' : 'text-gray-400'
                          )}
                        />
                        <span className={post.isLiked ? 'text-red-500' : 'text-gray-500'}>{post.likes}</span>
                      </motion.button>
                      <button
                        onClick={() => toggleComments(post.id)}
                        className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span className="text-gray-500">
                          {comments[post.id]?.length || 0}
                        </span>
                      </button>
                    </div>

                    <AnimatePresence>
                      {expandedPost === post.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-gray-100 mt-3 pt-3 space-y-3">
                            {commentsLoading[post.id] ? (
                              <div className="flex justify-center py-2">
                                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                              </div>
                            ) : (
                              (comments[post.id] || []).map((comment) => (
                                <div key={comment.id} className="flex gap-2">
                                  <div className="w-7 h-7 rounded-full bg-[#4DB6AC] flex items-center justify-center text-white text-xs font-medium shrink-0">
                                    {comment.username.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium text-gray-900 text-xs">{comment.username}</span>
                                      <span className="text-xs text-gray-400">{formatTime(comment.createdAt)}</span>
                                    </div>
                                    <p className="text-sm text-gray-700">{comment.content}</p>
                                  </div>
                                </div>
                              ))
                            )}
                            <div className="flex gap-2">
                              <input
                                value={newComment[post.id] || ''}
                                onChange={(e) => setNewComment((prev) => ({ ...prev, [post.id]: e.target.value }))}
                                placeholder="写下你的评论..."
                                className="input-field flex-1 text-sm py-1.5"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault()
                                    handleAddComment(post.id)
                                  }
                                }}
                              />
                              <button
                                onClick={() => handleAddComment(post.id)}
                                disabled={!newComment[post.id]?.trim() || commentSubmitting[post.id]}
                                className="btn-primary text-sm py-1.5 px-3 disabled:opacity-50"
                              >
                                {commentSubmitting[post.id] ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Send className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-6">
              <button
                onClick={() => fetchPosts(currentPage - 1)}
                disabled={currentPage <= 1}
                className="btn-outline p-2 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => fetchPosts(page)}
                  className={cn(
                    'w-9 h-9 rounded-lg text-sm font-medium transition-all',
                    page === currentPage
                      ? 'bg-[#1A237E] text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  )}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => fetchPosts(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="btn-outline p-2 disabled:opacity-30"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}