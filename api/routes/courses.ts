import { Router, type Request, type Response } from 'express'
import { getDb } from '../database.js'
import { authMiddleware, optionalAuth, AuthRequest } from '../middleware/auth.js'

const router = Router()

interface CourseRow {
  id: number
  title: string
  language: string
  level: string
  description: string
  thumbnail: string
  total_units: number
  created_at: string
}

interface UnitRow {
  id: number
  course_id: number
  title: string
  type: string
  unit_order: number
  content: string | null
}

interface ProgressRow {
  unit_id: number
  status: string
}

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getDb()
    const { language, level } = req.query

    let sql = 'SELECT * FROM courses WHERE 1=1'
    const params: unknown[] = []

    if (language && typeof language === 'string') {
      sql += ' AND language = ?'
      params.push(language)
    }
    if (level && typeof level === 'string') {
      sql += ' AND level = ?'
      params.push(level)
    }

    sql += ' ORDER BY language, level'

    const rows = db.prepare(sql).all(...params) as CourseRow[]

    const courses = rows.map((row) => ({
      id: row.id,
      title: row.title,
      language: row.language,
      level: row.level,
      description: row.description,
      totalUnits: row.total_units,
      completedUnits: 0,
      estimatedHours: row.total_units * 2,
      thumbnail: row.thumbnail,
    }))

    res.json({ success: true, data: courses })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取课程列表失败' })
  }
})

router.get('/:id', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const db = getDb()
    const courseId = parseInt(req.params.id, 10)

    if (isNaN(courseId)) {
      res.status(400).json({ success: false, error: '无效的课程 ID' })
      return
    }

    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId) as CourseRow | undefined

    if (!course) {
      res.status(404).json({ success: false, error: '课程不存在' })
      return
    }

    const unitRows = db.prepare(
      'SELECT * FROM course_units WHERE course_id = ? ORDER BY unit_order'
    ).all(courseId) as UnitRow[]

    let progressMap: Record<number, string> = {}
    if (req.userId) {
      const unitIds = unitRows.map((u) => u.id)
      if (unitIds.length > 0) {
        const placeholders = unitIds.map(() => '?').join(',')
        const progressRows = db.prepare(
          `SELECT unit_id, status FROM learning_progress WHERE user_id = ? AND unit_id IN (${placeholders})`
        ).all(req.userId, ...unitIds) as ProgressRow[]

        for (const p of progressRows) {
          progressMap[p.unit_id] = p.status
        }
      }
    }

    const units = unitRows.map((unit, index) => {
      const isCompleted = progressMap[unit.id] === 'completed'

      let isLocked = false
      if (req.userId) {
        if (index > 0) {
          const prevUnitId = unitRows[index - 1].id
          isLocked = progressMap[prevUnitId] !== 'completed'
        }
      }

      return {
        id: unit.id,
        title: unit.title,
        type: unit.type,
        order: unit.unit_order,
        isLocked,
        isCompleted,
      }
    })

    const objectives: string[] = [
      `掌握 ${course.level === 'beginner' ? '基础' : course.level === 'intermediate' ? '中级' : '高级'} ${course.language === 'en' ? '英语' : course.language === 'ja' ? '日语' : '韩语'} 词汇`,
      `完成 ${course.total_units} 个单元的学习`,
      `提升 ${course.language === 'en' ? '英语' : course.language === 'ja' ? '日语' : '韩语'} ${course.level === 'beginner' ? '入门' : course.level === 'intermediate' ? '进阶' : '流利'} 水平`,
    ]

    const data = {
      id: course.id,
      title: course.title,
      language: course.language,
      level: course.level,
      description: course.description,
      totalUnits: course.total_units,
      completedUnits: 0,
      estimatedHours: course.total_units * 2,
      thumbnail: course.thumbnail,
      objectives,
      units,
    }

    res.json({ success: true, data })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取课程详情失败' })
  }
})

export default router