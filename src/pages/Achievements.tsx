import { useState, useEffect } from 'react'
import {
  Trophy, Medal, Star, Flame, BookOpen, Mic, Headphones, MessageSquare, Award, Crown, TrendingUp, Loader2,
} from 'lucide-react'
import { apiGet } from '../hooks/useApi'
import { cn } from '../lib/utils'

const CATEGORIES = ['All', 'Streak', 'Vocabulary', 'Grammar', 'Speaking', 'Listening', 'Community'] as const
const LEADERBOARD_TABS = ['XP', 'Streak', 'Vocabulary'] as const
const PERIOD_FILTERS = ['Daily', 'Weekly', 'Monthly', 'All'] as const

interface Achievement {
  id: number
  name: string
  description: string
  icon: string
  category: string
  progress: number
  max_progress: number
  unlocked: boolean
}

interface LeaderboardEntry {
  rank: number
  user_id: number
  username: string
  avatar?: string
  score: number
}

interface AchievementsResponse {
  achievements: Achievement[]
}

interface LeaderboardResponse {
  entries: LeaderboardEntry[]
}

const ICON_MAP: Record<string, React.ReactNode> = {
  trophy: <Trophy className="w-6 h-6" />,
  medal: <Medal className="w-6 h-6" />,
  star: <Star className="w-6 h-6" />,
  flame: <Flame className="w-6 h-6" />,
  book: <BookOpen className="w-6 h-6" />,
  mic: <Mic className="w-6 h-6" />,
  headphones: <Headphones className="w-6 h-6" />,
  message: <MessageSquare className="w-6 h-6" />,
  award: <Award className="w-6 h-6" />,
  crown: <Crown className="w-6 h-6" />,
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  streak: <Flame className="w-4 h-4" />,
  vocabulary: <BookOpen className="w-4 h-4" />,
  grammar: <Star className="w-4 h-4" />,
  speaking: <Mic className="w-4 h-4" />,
  listening: <Headphones className="w-4 h-4" />,
  community: <MessageSquare className="w-4 h-4" />,
}

function getIcon(name: string): React.ReactNode {
  return ICON_MAP[name.toLowerCase()] || <Award className="w-6 h-6" />
}

const RANK_COLORS = ['text-yellow-400', 'text-gray-300', 'text-amber-600']

export default function Achievements() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All')
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [achievementsLoading, setAchievementsLoading] = useState(true)
  const [achievementsError, setAchievementsError] = useState('')

  const [leaderboardTab, setLeaderboardTab] = useState<(typeof LEADERBOARD_TABS)[number]>('XP')
  const [period, setPeriod] = useState<(typeof PERIOD_FILTERS)[number]>('Daily')
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [leaderboardLoading, setLeaderboardLoading] = useState(true)
  const [leaderboardError, setLeaderboardError] = useState('')

  useEffect(() => {
    const fetchAchievements = async () => {
      setAchievementsLoading(true)
      setAchievementsError('')
      try {
        const params = category !== 'All' ? `?category=${category.toLowerCase()}` : ''
        const res = await apiGet<AchievementsResponse>(`/api/achievements${params}`)
        setAchievements(res.data.achievements)
      } catch (err) {
        setAchievementsError(err instanceof Error ? err.message : 'Failed to load achievements')
      } finally {
        setAchievementsLoading(false)
      }
    }
    fetchAchievements()
  }, [category])

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLeaderboardLoading(true)
      setLeaderboardError('')
      try {
        const params = new URLSearchParams({
          type: leaderboardTab.toLowerCase(),
          period: period.toLowerCase(),
        })
        const res = await apiGet<LeaderboardResponse>(`/api/leaderboard?${params}`)
        setLeaderboard(res.data.entries)
      } catch (err) {
        setLeaderboardError(err instanceof Error ? err.message : 'Failed to load leaderboard')
      } finally {
        setLeaderboardLoading(false)
      }
    }
    fetchLeaderboard()
  }, [leaderboardTab, period])

  const filteredAchievements = achievements

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1A237E] mb-6">成就</h1>

      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1.5',
              category === cat
                ? 'bg-[#1A237E] text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            )}
          >
            {cat !== 'All' && CATEGORY_ICONS[cat.toLowerCase()]}
            {cat === 'All' ? '全部' : cat}
          </button>
        ))}
      </div>

      {achievementsError && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">{achievementsError}</div>
      )}

      {achievementsLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-[#1A237E]" />
        </div>
      ) : filteredAchievements.length === 0 ? (
        <div className="text-center py-12 text-gray-500">暂无成就</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {filteredAchievements.map((achievement) => (
            <div
              key={achievement.id}
              className={cn(
                'card flex flex-col items-center text-center transition-all',
                achievement.unlocked ? '' : 'opacity-60'
              )}
            >
              <div
                className={cn(
                  'w-14 h-14 rounded-full flex items-center justify-center mb-3',
                  achievement.unlocked
                    ? 'bg-gradient-to-br from-[#FFD54F] to-[#FF6F61] text-white shadow-md'
                    : 'bg-gray-200 text-gray-400'
                )}
              >
                {getIcon(achievement.icon)}
              </div>
              <h3
                className={cn(
                  'font-semibold text-sm mb-1',
                  achievement.unlocked ? 'text-gray-900' : 'text-gray-500'
                )}
              >
                {achievement.name}
              </h3>
              <p className="text-xs text-gray-500 mb-3">{achievement.description}</p>
              <div className="w-full">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>{achievement.progress}/{achievement.max_progress}</span>
                  <span>{Math.round((achievement.progress / achievement.max_progress) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      achievement.unlocked ? 'bg-gradient-to-r from-[#FFD54F] to-[#FF6F61]' : 'bg-gray-300'
                    )}
                    style={{ width: `${(achievement.progress / achievement.max_progress) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="text-xl font-bold text-[#1A237E] mb-4 flex items-center gap-2">
        <TrendingUp className="w-5 h-5" />
        排行榜
      </h2>

      <div className="card mb-4">
        <div className="flex flex-wrap gap-2 mb-4">
          {LEADERBOARD_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setLeaderboardTab(tab)}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-all',
                leaderboardTab === tab
                  ? 'bg-[#1A237E] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {tab === 'XP' ? '经验值' : tab === 'Streak' ? '连续学习' : '词汇量'}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {PERIOD_FILTERS.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                'px-3 py-1 rounded-lg text-xs font-medium transition-all',
                period === p
                  ? 'bg-[#FF6F61] text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              )}
            >
              {p === 'Daily' ? '每日' : p === 'Weekly' ? '每周' : p === 'Monthly' ? '每月' : '全部'}
            </button>
          ))}
        </div>

        {leaderboardError && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">{leaderboardError}</div>
        )}

        {leaderboardLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-[#1A237E]" />
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-8 text-gray-500">暂无排行数据</div>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((entry) => (
              <div
                key={entry.rank}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 text-center shrink-0">
                  {entry.rank <= 3 ? (
                    <span className={cn('text-lg', RANK_COLORS[entry.rank - 1])}>
                      {entry.rank === 1 ? <Crown className="w-5 h-5 mx-auto" /> : entry.rank === 2 ? <Medal className="w-5 h-5 mx-auto" /> : <Award className="w-5 h-5 mx-auto" />}
                    </span>
                  ) : (
                    <span className="text-sm font-medium text-gray-500">{entry.rank}</span>
                  )}
                </div>
                <div className="w-9 h-9 rounded-full bg-[#FF6F61] flex items-center justify-center text-white text-sm font-medium shrink-0">
                  {entry.avatar ? (
                    <img src={entry.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    entry.username.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-gray-900">{entry.username}</span>
                </div>
                <div className="text-sm font-semibold text-[#1A237E]">
                  {entry.score.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}