import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import courseRoutes from './routes/courses.js'
import learnRoutes from './routes/learn.js'
import progressRoutes from './routes/progress.js'
import pathRoutes from './routes/path.js'
import communityRoutes from './routes/community.js'
import achievementRoutes from './routes/achievements.js'
import { ensureDataDir, initDb, seedDb } from './database.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

ensureDataDir()
initDb()
seedDb()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/courses', courseRoutes)
app.use('/api/learn', learnRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/path', pathRoutes)
app.use('/api/community', communityRoutes)
app.use('/api/achievements', achievementRoutes)

app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Server error:', error)
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app