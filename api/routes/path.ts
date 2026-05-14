import { Router, type Response } from 'express'
import { getDb } from '../database.js'
import { authMiddleware, AuthRequest } from '../middleware/auth.js'

const router = Router()

router.use(authMiddleware)

interface AssessAnswer {
  questionId: number
  answer: string
}

interface AssessBody {
  language: string
  answers: AssessAnswer[]
}

router.post('/assess', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const db = getDb()
    const { language, answers } = req.body as AssessBody

    if (!language || !answers || !Array.isArray(answers) || answers.length === 0) {
      res.status(400).json({ success: false, error: '请提供语言和答案' })
      return
    }

    const exercises = db.prepare(
      `SELECT ge.id, ge.correct_answer
       FROM grammar_exercises ge
       JOIN course_units cu ON ge.unit_id = cu.id
       JOIN courses c ON cu.course_id = c.id
       WHERE c.language = ?`
    ).all(language) as { id: number; correct_answer: string }[]

    let correctCount = 0
    for (const answer of answers) {
      const exercise = exercises.find((e) => e.id === answer.questionId)
      if (exercise && exercise.correct_answer === answer.answer) {
        correctCount++
      }
    }

    const totalQuestions = answers.length
    const score = Math.round((correctCount / totalQuestions) * 100)

    let level: string
    let recommendation: string
    if (score >= 90) {
      level = 'advanced'
      recommendation = '您的水平较高，建议学习高级课程，专注于复杂语法和地道表达。'
    } else if (score >= 70) {
      level = 'intermediate'
      recommendation = '您有较好的基础，建议学习中高级课程，加强实际应用能力。'
    } else if (score >= 40) {
      level = 'elementary'
      recommendation = '您掌握了一些基础知识，建议继续学习中级课程，巩固语法和词汇。'
    } else {
      level = 'beginner'
      recommendation = '建议从基础课程开始，逐步建立语言基础。'
    }

    res.json({
      success: true,
      data: {
        score,
        correctCount,
        totalQuestions,
        level,
        recommendation,
      },
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '评估失败' })
  }
})

router.get('/recommend', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const db = getDb()
    const userId = req.userId!

    const user = db.prepare('SELECT level, xp FROM users WHERE id = ?').get(userId) as {
      level: number
      xp: number
    } | undefined

    if (!user) {
      res.status(404).json({ success: false, error: '用户不存在' })
      return
    }

    const currentLevel = user.level
    const nextMilestone = currentLevel + 1

    const userLanguages = db.prepare(
      'SELECT language, level FROM user_languages WHERE user_id = ? AND is_active = 1'
    ).all(userId) as { language: string; level: string }[]

    const courseRows = db.prepare(
      `SELECT c.*,
              COUNT(cu.id) as total_units,
              COUNT(lp.id) as completed_units
       FROM courses c
       LEFT JOIN course_units cu ON cu.course_id = c.id
       LEFT JOIN learning_progress lp
         ON lp.unit_id = cu.id AND lp.user_id = ? AND lp.status = 'completed'
       GROUP BY c.id
       HAVING completed_units < total_units OR completed_units = 0
       ORDER BY c.language, c.level`
    ).all(userId) as {
      id: number
      title: string
      language: string
      level: string
      description: string
      thumbnail: string
      total_units: number
      completed_units: number
    }[]

    const recommendedCourses = courseRows.map((c) => ({
      id: c.id,
      title: c.title,
      language: c.language,
      level: c.level,
      description: c.description,
      totalUnits: c.total_units,
      completedUnits: c.completed_units,
      progress:
        c.total_units > 0
          ? Math.round((c.completed_units / c.total_units) * 100)
          : 0,
    }))

    const weakRows = db.prepare(
      `SELECT cu.type, AVG(lp.score) as avg_score
       FROM learning_progress lp
       JOIN course_units cu ON lp.unit_id = cu.id
       WHERE lp.user_id = ? AND lp.status = 'completed'
       GROUP BY cu.type`
    ).all(userId) as { type: string; avg_score: number }[]

    const weakAreas: string[] = []
    for (const row of weakRows) {
      if (row.avg_score < 70) {
        weakAreas.push(row.type)
      }
    }
    if (weakRows.length === 0) {
      weakAreas.push('vocabulary', 'grammar', 'speaking', 'listening')
    }

    let focusModules: { id: number; title: string; type: string; courseTitle: string; language: string }[] = []
    if (weakAreas.length > 0 && userLanguages.length > 0) {
      const typePlaceholders = weakAreas.map(() => '?').join(',')
      const langPlaceholders = userLanguages.map(() => '?').join(',')
      const moduleRows = db.prepare(
        `SELECT cu.id, cu.title, cu.type, c.title as course_title, c.language
         FROM course_units cu
         JOIN courses c ON cu.course_id = c.id
         WHERE cu.type IN (${typePlaceholders})
           AND c.language IN (${langPlaceholders})
           AND cu.id NOT IN (
             SELECT unit_id FROM learning_progress
             WHERE user_id = ? AND status = 'completed'
           )
         ORDER BY c.language, cu.type
         LIMIT 10`
      ).all(...weakAreas, ...userLanguages.map((l) => l.language), userId) as {
        id: number
        title: string
        type: string
        course_title: string
        language: string
      }[]

      focusModules = moduleRows.map((m) => ({
        id: m.id,
        title: m.title,
        type: m.type,
        courseTitle: m.course_title,
        language: m.language,
      }))
    }

    res.json({
      success: true,
      data: {
        currentLevel,
        nextMilestone,
        recommendedCourses,
        weakAreas,
        focusModules,
      },
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取推荐失败' })
  }
})

export default router