import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  BookOpen,
  Pencil,
  Mic,
  Headphones,
  Lock,
  CheckCircle,
  ArrowLeft,
} from 'lucide-react'
import { apiGet } from '../hooks/useApi'

interface Unit {
  id: string
  title: string
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening'
  locked: boolean
  completed: boolean
  moduleId: string
}

interface CourseDetail {
  id: string
  title: string
  description: string
  level: string
  language: string
  units: Unit[]
}

const LANGUAGE_CONFIG: Record<string, { name: string; flag: string }> = {
  en: { name: '英语', flag: '🇺🇸' },
  ja: { name: '日本語', flag: '🇯🇵' },
  ko: { name: '한국어', flag: '🇰🇷' },
}

const LEVEL_LABELS: Record<string, string> = {
  beginner: '初级',
  intermediate: '中级',
  advanced: '高级',
}

const UNIT_ICONS: Record<string, typeof BookOpen> = {
  vocabulary: BookOpen,
  grammar: Pencil,
  speaking: Mic,
  listening: Headphones,
}

const UNIT_LABELS: Record<string, string> = {
  vocabulary: '词汇',
  grammar: '语法',
  speaking: '口语',
  listening: '听力',
}

const UNIT_COLORS: Record<string, string> = {
  vocabulary: 'from-blue-500/20 to-blue-600/10 text-blue-600',
  grammar: 'from-purple-500/20 to-purple-600/10 text-purple-600',
  speaking: 'from-orange-500/20 to-orange-600/10 text-orange-600',
  listening: 'from-green-500/20 to-green-600/10 text-green-600',
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, x: -16 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: 'easeOut' as const },
  },
}

export default function CourseDetail() {
  const { lang, id } = useParams<{ lang: string; id: string }>()
  const navigate = useNavigate()
  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [loading, setLoading] = useState(true)

  const langConfig = lang ? LANGUAGE_CONFIG[lang] : undefined

  useEffect(() => {
    if (!id) return
    setLoading(true)
    apiGet<CourseDetail>(`/api/courses/${id}`)
      .then((res) => setCourse(res.data))
      .catch(() => setCourse(null))
      .finally(() => setLoading(false))
  }, [id])

  if (!lang || !langConfig) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-gray-500">
        不支持的语言
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4" />
          <div className="h-10 bg-gray-200 rounded w-2/3" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
        <div className="space-y-3 mt-8">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-400 gap-4">
        <p>课程未找到</p>
        <button
          onClick={() => navigate(`/courses/${lang}`)}
          className="btn-primary text-sm"
        >
          返回课程列表
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <motion.button
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate(`/courses/${lang}`)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#1A237E] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回课程列表
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex items-start gap-4">
          <span className="text-4xl">{langConfig.flag}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900">
                {course.title}
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#1A237E]/10 text-[#1A237E]">
                {LEVEL_LABELS[course.level] || course.level}
              </span>
            </div>
            <p className="text-gray-500 mt-2">{course.description}</p>
          </div>
        </div>
      </motion.div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          课程单元 ({course.units.length})
        </h2>

        {course.units.length === 0 ? (
          <div className="flex items-center justify-center min-h-[20vh] text-gray-400">
            暂无单元
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            {course.units.map((unit) => {
              const Icon = UNIT_ICONS[unit.type] || BookOpen
              const colorClass = UNIT_COLORS[unit.type] || UNIT_COLORS.vocabulary

              return (
                <motion.div
                  key={unit.id}
                  variants={itemVariants}
                  whileHover={unit.locked ? undefined : { x: 4 }}
                  onClick={() => {
                    if (!unit.locked) {
                      navigate(
                        `/learn/${lang}/${unit.moduleId}?unit=${unit.id}`
                      )
                    }
                  }}
                  className={`
                    card flex items-center gap-4 transition-all
                    ${unit.locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'}
                    ${unit.completed ? 'ring-1 ring-[#4DB6AC]/30' : ''}
                  `}
                >
                  <div
                    className={`
                      w-12 h-12 rounded-xl bg-gradient-to-br ${colorClass}
                      flex items-center justify-center flex-shrink-0
                    `}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900 truncate">
                        {unit.title}
                      </h3>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        {UNIT_LABELS[unit.type]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {unit.completed
                        ? '已完成'
                        : unit.locked
                          ? '尚未解锁'
                          : '准备开始'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {unit.completed && (
                      <CheckCircle className="w-5 h-5 text-[#4DB6AC]" />
                    )}
                    {unit.locked && !unit.completed && (
                      <Lock className="w-5 h-5 text-gray-300" />
                    )}
                    {!unit.locked && !unit.completed && (
                      <span className="text-xs font-medium text-[#1A237E]">
                        开始
                      </span>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </div>
    </div>
  )
}