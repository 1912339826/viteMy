import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock, BarChart3, BookOpen } from 'lucide-react'
import { apiGet } from '../hooks/useApi'
import { cn } from '../lib/utils'

interface Course {
  id: string
  title: string
  description: string
  level: string
  language: string
  thumbnail?: string
  unitCount: number
  estimatedHours: number
  progress: number
}

const LANGUAGE_CONFIG: Record<string, { name: string; flag: string }> = {
  en: { name: '英语', flag: '🇺🇸' },
  ja: { name: '日本語', flag: '🇯🇵' },
  ko: { name: '한국어', flag: '🇰🇷' },
}

const LEVELS = [
  { key: 'beginner', label: '初级' },
  { key: 'intermediate', label: '中级' },
  { key: 'advanced', label: '高级' },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' as const },
  },
}

export default function Courses() {
  const { lang } = useParams<{ lang: string }>()
  const navigate = useNavigate()
  const [activeLevel, setActiveLevel] = useState('beginner')
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  const langConfig = lang ? LANGUAGE_CONFIG[lang] : undefined
  const filteredCourses = courses.filter((c) => c.level === activeLevel)

  useEffect(() => {
    if (!lang) return
    setLoading(true)
    apiGet<Course[]>(`/api/courses?language=${lang}`)
      .then((res) => setCourses(res.data))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false))
  }, [lang])

  if (!lang || !langConfig) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-gray-500">
        不支持的语言
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <span className="text-4xl">{langConfig.flag}</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {langConfig.name}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            选择适合你的课程开始学习
          </p>
        </div>
      </motion.div>

      <div className="flex gap-2 border-b border-gray-200">
        {LEVELS.map((level) => (
          <button
            key={level.key}
            onClick={() => setActiveLevel(level.key)}
            className={cn(
              'px-5 py-3 text-sm font-medium transition-colors relative',
              activeLevel === level.key
                ? 'text-[#1A237E]'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {level.label}
            {activeLevel === level.key && (
              <motion.div
                layoutId="activeLevel"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1A237E]"
              />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="card animate-pulse space-y-4"
            >
              <div className="h-40 bg-gray-200 rounded-lg" />
              <div className="h-5 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="flex items-center justify-center min-h-[40vh] text-gray-400">
          暂无课程
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          key={activeLevel}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredCourses.map((course) => (
            <motion.div
              key={course.id}
              variants={cardVariants}
              whileHover={{ y: -4 }}
              onClick={() => navigate(`/courses/${lang}/${course.id}`)}
              className="card cursor-pointer group"
            >
              <div className="h-40 bg-gradient-to-br from-[#1A237E]/10 to-[#FF6F61]/10 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                {course.thumbnail ? (
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BookOpen className="w-12 h-12 text-[#1A237E]/30" />
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-[#1A237E] transition-colors line-clamp-1">
                {course.title}
              </h3>

              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {course.description}
              </p>

              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    {course.unitCount} 单元
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {course.estimatedHours} 小时
                  </span>
                  <span className="flex items-center gap-1">
                    <BarChart3 className="w-3.5 h-3.5" />
                    {course.level === 'beginner'
                      ? '初级'
                      : course.level === 'intermediate'
                        ? '中级'
                        : '高级'}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">学习进度</span>
                    <span className="text-[#4DB6AC] font-medium">
                      {course.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${course.progress}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' as const }}
                      className="h-full bg-gradient-to-r from-[#4DB6AC] to-[#FFD54F] rounded-full"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}