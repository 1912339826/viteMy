import { Router, type Response } from 'express'
import { getDb } from '../database.js'
import { authMiddleware, AuthRequest } from '../middleware/auth.js'

const router = Router()

router.use(authMiddleware)

interface SkillRadar {
  vocabulary: number
  grammar: number
  speaking: number
  listening: number
}

interface CalendarDay {
  date: string
  minutes: number
}

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const db = getDb()
    const userId = req.userId!

    const totalCourses = (
      db.prepare('SELECT COUNT(*) as count FROM courses').get() as { count: number }
    ).count

    const completedUnits = (
      db.prepare(
        "SELECT COUNT(*) as count FROM learning_progress WHERE user_id = ? AND status = 'completed'"
      ).get(userId) as { count: number }
    ).count

    const skillRows = db.prepare(
      `SELECT cu.type, AVG(lp.score) as avg_score
       FROM learning_progress lp
       JOIN course_units cu ON lp.unit_id = cu.id
       WHERE lp.user_id = ? AND lp.status = 'completed'
       GROUP BY cu.type`
    ).all(userId) as { type: string; avg_score: number }[]

    const skillRadar: SkillRadar = {
      vocabulary: 0,
      grammar: 0,
      speaking: 0,
      listening: 0,
    }
    for (const row of skillRows) {
      if (row.type in skillRadar) {
        skillRadar[row.type as keyof SkillRadar] = Math.round(row.avg_score)
      }
    }

    const user = db.prepare('SELECT streak_days FROM users WHERE id = ?').get(userId) as {
      streak_days: number
    }
    const streakDays = user.streak_days

    const today = new Date().toISOString().split('T')[0]
    const todayRow = db.prepare(
      'SELECT minutes FROM user_streaks WHERE user_id = ? AND date = ?'
    ).get(userId, today) as { minutes: number } | undefined
    const todayMinutes = todayRow?.minutes ?? 0

    const weeklyMinutes: number[] = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const row = db.prepare(
        'SELECT minutes FROM user_streaks WHERE user_id = ? AND date = ?'
      ).get(userId, dateStr) as { minutes: number } | undefined
      weeklyMinutes.push(row?.minutes ?? 0)
    }

    const calendarData: CalendarDay[] = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const row = db.prepare(
        'SELECT minutes FROM user_streaks WHERE user_id = ? AND date = ?'
      ).get(userId, dateStr) as { minutes: number } | undefined
      calendarData.push({ date: dateStr, minutes: row?.minutes ?? 0 })
    }

    res.json({
      success: true,
      data: {
        totalCourses,
        completedUnits,
        skillRadar,
        streakDays,
        todayMinutes,
        weeklyMinutes,
        calendarData,
      },
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取学习进度失败' })
  }
})

router.get('/languages', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const db = getDb()
    const userId = req.userId!

    const rows = db.prepare(
      `SELECT
         ul.language,
         ul.level,
         COUNT(DISTINCT lp.id) as completed_units,
         COUNT(DISTINCT cu.id) as total_units,
         COALESCE(AVG(lp.score), 0) as avg_score
       FROM user_languages ul
       LEFT JOIN courses c ON c.language = ul.language
       LEFT JOIN course_units cu ON cu.course_id = c.id
       LEFT JOIN learning_progress lp
         ON lp.unit_id = cu.id AND lp.user_id = ? AND lp.status = 'completed'
       WHERE ul.user_id = ?
       GROUP BY ul.language, ul.level`
    ).all(userId, userId) as {
      language: string
      level: string
      completed_units: number
      total_units: number
      avg_score: number
    }[]

    const data = rows.map((row) => ({
      language: row.language,
      level: row.level,
      completedUnits: row.completed_units,
      totalUnits: row.total_units,
      progress:
        row.total_units > 0
          ? Math.round((row.completed_units / row.total_units) * 100)
          : 0,
      averageScore: Math.round(row.avg_score),
    }))

    res.json({ success: true, data })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取语言进度失败' })
  }
})

export default router