import { Router, type Response } from 'express';
import { getDb } from '../database.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/posts', (req: AuthRequest, res: Response): void => {
  try {
    const db = getDb();
    const { language, page } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limit = 10;
    const offset = (pageNum - 1) * limit;

    let sql = 'SELECT cp.*, u.username, u.avatar FROM community_posts cp JOIN users u ON cp.user_id = u.id WHERE 1=1';
    const params: unknown[] = [];

    if (language && typeof language === 'string') {
      sql += ' AND cp.language = ?';
      params.push(language);
    }

    sql += ' ORDER BY cp.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const posts = db.prepare(sql).all(...params) as any[];

    let countSql = 'SELECT COUNT(*) as total FROM community_posts WHERE 1=1';
    const countParams: unknown[] = [];
    if (language && typeof language === 'string') {
      countSql += ' AND language = ?';
      countParams.push(language);
    }
    const { total } = db.prepare(countSql).get(...countParams) as { total: number };

    const postIds = posts.map(p => p.id);
    let likedSet = new Set<number>();
    if (req.userId && postIds.length > 0) {
      const placeholders = postIds.map(() => '?').join(',');
      const likes = db.prepare(
        `SELECT post_id FROM post_likes WHERE user_id = ? AND post_id IN (${placeholders})`
      ).all(req.userId, ...postIds) as { post_id: number }[];
      likedSet = new Set(likes.map(l => l.post_id));
    }

    const data = posts.map(post => ({
      id: post.id,
      userId: post.user_id,
      username: post.username,
      avatar: post.avatar,
      content: post.content,
      images: post.images ? JSON.parse(post.images) : [],
      language: post.language,
      likes: post.likes,
      isLiked: likedSet.has(post.id),
      createdAt: post.created_at,
    }));

    res.json({
      success: true,
      data: {
        posts: data,
        pagination: {
          page: pageNum,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ success: false, error: '获取帖子列表失败' });
  }
});

router.post('/posts', (req: AuthRequest, res: Response): void => {
  try {
    const db = getDb();
    const { content, images, language } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      res.status(400).json({ success: false, error: '内容不能为空' });
      return;
    }

    const imagesJson = images ? JSON.stringify(images) : '[]';

    const result = db.prepare(
      'INSERT INTO community_posts (user_id, content, images, language) VALUES (?, ?, ?, ?)'
    ).run(req.userId, content.trim(), imagesJson, language || null);

    const post = db.prepare(
      'SELECT cp.*, u.username, u.avatar FROM community_posts cp JOIN users u ON cp.user_id = u.id WHERE cp.id = ?'
    ).get(result.lastInsertRowid) as any;

    res.status(201).json({
      success: true,
      data: {
        id: post.id,
        userId: post.user_id,
        username: post.username,
        avatar: post.avatar,
        content: post.content,
        images: post.images ? JSON.parse(post.images) : [],
        language: post.language,
        likes: post.likes,
        isLiked: false,
        createdAt: post.created_at,
      },
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ success: false, error: '创建帖子失败' });
  }
});

router.post('/posts/:id/like', (req: AuthRequest, res: Response): void => {
  try {
    const db = getDb();
    const postId = parseInt(req.params.id, 10);

    if (isNaN(postId)) {
      res.status(400).json({ success: false, error: '无效的帖子 ID' });
      return;
    }

    const post = db.prepare('SELECT id FROM community_posts WHERE id = ?').get(postId);
    if (!post) {
      res.status(404).json({ success: false, error: '帖子不存在' });
      return;
    }

    const existingLike = db.prepare(
      'SELECT id FROM post_likes WHERE user_id = ? AND post_id = ?'
    ).get(req.userId, postId);

    if (existingLike) {
      db.prepare('DELETE FROM post_likes WHERE user_id = ? AND post_id = ?').run(req.userId, postId);
      db.prepare('UPDATE community_posts SET likes = likes - 1 WHERE id = ?').run(postId);
    } else {
      db.prepare('INSERT INTO post_likes (user_id, post_id) VALUES (?, ?)').run(req.userId, postId);
      db.prepare('UPDATE community_posts SET likes = likes + 1 WHERE id = ?').run(postId);
    }

    const updated = db.prepare('SELECT likes FROM community_posts WHERE id = ?').get(postId) as { likes: number };

    res.json({
      success: true,
      data: {
        isLiked: !existingLike,
        likes: updated.likes,
      },
    });
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ success: false, error: '操作失败' });
  }
});

router.get('/posts/:id/comments', (req: AuthRequest, res: Response): void => {
  try {
    const db = getDb();
    const postId = parseInt(req.params.id, 10);

    if (isNaN(postId)) {
      res.status(400).json({ success: false, error: '无效的帖子 ID' });
      return;
    }

    const post = db.prepare('SELECT id FROM community_posts WHERE id = ?').get(postId);
    if (!post) {
      res.status(404).json({ success: false, error: '帖子不存在' });
      return;
    }

    const comments = db.prepare(
      'SELECT c.*, u.username, u.avatar FROM comments c JOIN users u ON c.user_id = u.id WHERE c.post_id = ? ORDER BY c.created_at ASC'
    ).all(postId) as any[];

    const data = comments.map(c => ({
      id: c.id,
      postId: c.post_id,
      userId: c.user_id,
      username: c.username,
      avatar: c.avatar,
      content: c.content,
      createdAt: c.created_at,
    }));

    res.json({ success: true, data });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ success: false, error: '获取评论失败' });
  }
});

router.post('/posts/:id/comments', (req: AuthRequest, res: Response): void => {
  try {
    const db = getDb();
    const postId = parseInt(req.params.id, 10);

    if (isNaN(postId)) {
      res.status(400).json({ success: false, error: '无效的帖子 ID' });
      return;
    }

    const { content } = req.body;
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      res.status(400).json({ success: false, error: '评论内容不能为空' });
      return;
    }

    const post = db.prepare('SELECT id FROM community_posts WHERE id = ?').get(postId);
    if (!post) {
      res.status(404).json({ success: false, error: '帖子不存在' });
      return;
    }

    const result = db.prepare(
      'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)'
    ).run(postId, req.userId, content.trim());

    const comment = db.prepare(
      'SELECT c.*, u.username, u.avatar FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = ?'
    ).get(result.lastInsertRowid) as any;

    res.status(201).json({
      success: true,
      data: {
        id: comment.id,
        postId: comment.post_id,
        userId: comment.user_id,
        username: comment.username,
        avatar: comment.avatar,
        content: comment.content,
        createdAt: comment.created_at,
      },
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ success: false, error: '添加评论失败' });
  }
});

export default router;