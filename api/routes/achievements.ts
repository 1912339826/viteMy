import { Router, type Response } from 'express';
import { getDb } from '../database.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', (req: AuthRequest, res: Response): void => {
  try {
    const db = getDb();
    const userId = req.userId!;

    const achievements = db.prepare('SELECT * FROM achievements ORDER BY category, target').all() as any[];

    const userAchievements = db.prepare(
      'SELECT achievement_id, unlocked_at FROM user_achievements WHERE user_id = ?'
    ).all(userId) as { achievement_id: number; unlocked_at: string }[];

    const unlockedMap = new Map<number, string>();
    for (const ua of userAchievements) {
      unlockedMap.set(ua.achievement_id, ua.unlocked_at);
    }

    const user = db.prepare('SELECT streak_days FROM users WHERE id = ?').get(userId) as { streak_days: number };
    const vocabCount = db.prepare(
      "SELECT COUNT(*) as count FROM word_progress WHERE user_id = ? AND status != 'new'"
    ).get(userId) as { count: number };
    const grammarCount = db.prepare(
      `SELECT COUNT(*) as count FROM learning_progress lp
       JOIN course_units cu ON lp.unit_id = cu.id
       WHERE lp.user_id = ? AND cu.type = 'grammar' AND lp.status = 'completed'`
    ).get(userId) as { count: number };
    const speakingCount = db.prepare(
      `SELECT COUNT(*) as count FROM learning_progress lp
       JOIN course_units cu ON lp.unit_id = cu.id
       WHERE lp.user_id = ? AND cu.type = 'speaking' AND lp.status = 'completed'`
    ).get(userId) as { count: number };
    const listeningCount = db.prepare(
      `SELECT COUNT(*) as count FROM learning_progress lp
       JOIN course_units cu ON lp.unit_id = cu.id
       WHERE lp.user_id = ? AND cu.type = 'listening' AND lp.status = 'completed'`
    ).get(userId) as { count: number };
    const postCount = db.prepare(
      'SELECT COUNT(*) as count FROM community_posts WHERE user_id = ?'
    ).get(userId) as { count: number };

    const progressMap: Record<string, number> = {
      streak: user.streak_days,
      vocabulary: vocabCount.count,
      grammar: grammarCount.count,
      speaking: speakingCount.count,
      listening: listeningCount.count,
      community: postCount.count,
    };

    const data = achievements.map(a => {
      const currentProgress = progressMap[a.category] || 0;
      const progress = Math.min(currentProgress, a.target);

      return {
        id: a.id,
        name: a.name,
        description: a.description,
        icon: a.icon,
        category: a.category,
        target: a.target,
        progress,
        isUnlocked: unlockedMap.has(a.id),
        unlockedAt: unlockedMap.get(a.id) || null,
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({ success: false, error: '获取成就列表失败' });
  }
});

router.get('/leaderboard', (req: AuthRequest, res: Response): void => {
  try {
    const db = getDb();
    const userId = req.userId!;

    const type = (req.query.type as string) || 'xp';
    const period = (req.query.period as string) || 'all';

    if (!['xp', 'streak', 'vocabulary'].includes(type)) {
      res.status(400).json({ success: false, error: '无效的排行榜类型，可选值: xp, streak, vocabulary' });
      return;
    }

    if (!['daily', 'weekly', 'monthly', 'all'].includes(period)) {
      res.status(400).json({ success: false, error: '无效的时间范围，可选值: daily, weekly, monthly, all' });
      return;
    }

    let periodStart: string | null = null;
    if (period === 'daily') {
      periodStart = "date('now')";
    } else if (period === 'weekly') {
      periodStart = "date('now', '-7 days')";
    } else if (period === 'monthly') {
      periodStart = "date('now', '-30 days')";
    }

    let sql: string;
    let entries: any[];

    if (type === 'xp') {
      if (periodStart) {
        sql = `
          SELECT u.id, u.username, u.avatar, COALESCE(SUM(lp.xp_earned), 0) as value
          FROM users u
          LEFT JOIN learning_progress lp ON lp.user_id = u.id AND lp.completed_at >= ${periodStart}
          GROUP BY u.id
          ORDER BY value DESC
        `;
      } else {
        sql = `
          SELECT u.id, u.username, u.avatar, u.xp as value
          FROM users u
          ORDER BY u.xp DESC
        `;
      }
      entries = db.prepare(sql).all() as any[];
    } else if (type === 'streak') {
      if (periodStart) {
        sql = `
          SELECT u.id, u.username, u.avatar, COUNT(DISTINCT us.date) as value
          FROM users u
          LEFT JOIN user_streaks us ON us.user_id = u.id AND us.date >= ${periodStart}
          GROUP BY u.id
          ORDER BY value DESC
        `;
      } else {
        sql = `
          SELECT u.id, u.username, u.avatar, u.streak_days as value
          FROM users u
          ORDER BY u.streak_days DESC
        `;
      }
      entries = db.prepare(sql).all() as any[];
    } else {
      if (periodStart) {
        sql = `
          SELECT u.id, u.username, u.avatar, COUNT(wp.id) as value
          FROM users u
          LEFT JOIN word_progress wp ON wp.user_id = u.id AND wp.status != 'new' AND wp.last_reviewed >= ${periodStart}
          GROUP BY u.id
          ORDER BY value DESC
        `;
      } else {
        sql = `
          SELECT u.id, u.username, u.avatar, COUNT(wp.id) as value
          FROM users u
          LEFT JOIN word_progress wp ON wp.user_id = u.id AND wp.status != 'new'
          GROUP BY u.id
          ORDER BY value DESC
        `;
      }
      entries = db.prepare(sql).all() as any[];
    }

    let currentUserRank: number | null = null;
    const data = entries.map((entry, index) => {
      const rank = index + 1;
      if (entry.id === userId) {
        currentUserRank = rank;
      }
      return {
        rank,
        userId: entry.id,
        username: entry.username,
        avatar: entry.avatar,
        value: entry.value,
      };
    });

    res.json({
      success: true,
      data: {
        type,
        period,
        entries: data,
        currentUserRank,
      },
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ success: false, error: '获取排行榜失败' });
  }
});

export default router;