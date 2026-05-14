import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Globe, BookOpen, Flame, Target, ArrowRight } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { apiGet } from '../hooks/useApi'

interface Course {
  id: number
  title: string
  language: string
  level: string
  description: string
  totalUnits: number
  thumbnail: string
}

interface ProgressData {
  totalCourses: number
  completedUnits: number
  skillRadar: {
    vocabulary: number
    grammar: number
    speaking: number
    listening: number
  }
  streakDays: number
  todayMinutes: number
  weeklyMinutes: number[]
}

const languages = [
  {
    key: 'en',
    name: '英语',
    flag: '🇬🇧',
    description: '全球通用语言，开启国际视野',
    gradient: 'from-blue-500 to-blue-700',
    shadowColor: 'rgba(37, 99, 235, 0.3)',
  },
  {
    key: 'ja',
    name: '日语',
    flag: '🇯🇵',
    description: '感受和风文化，探索动漫世界',
    gradient: 'from-red-500 to-red-700',
    shadowColor: 'rgba(220, 38, 38, 0.3)',
  },
  {
    key: 'ko',
    name: '韩语',
    flag: '🇰🇷',
    description: '追韩剧学韩语，体验K-pop魅力',
    gradient: 'from-emerald-500 to-emerald-700',
    shadowColor: 'rgba(16, 185, 129, 0.3)',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' as const },
  },
}

function ProgressCircle({ percentage }: { percentage: number }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="relative w-32 h-32">
      <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth="8"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#FF6F61"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-bold text-[#1A237E]">{Math.round(percentage)}%</span>
      </div>
    </div>
  )
}

export default function Home() {
  const { isAuthenticated } = useAuthStore()
  const [courses, setCourses] = useState<Course[]>([])
  const [progress, setProgress] = useState<ProgressData | null>(null)
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [progressLoading, setProgressLoading] = useState(false)

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await apiGet<Course[]>('/courses')
        setCourses(res.data || [])
      } catch {
        setCourses([])
      } finally {
        setCoursesLoading(false)
      }
    }
    fetchCourses()
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    setProgressLoading(true)
    async function fetchProgress() {
      try {
        const res = await apiGet<ProgressData>('/progress')
        setProgress(res.data || null)
      } catch {
        setProgress(null)
      } finally {
        setProgressLoading(false)
      }
    }
    fetchProgress()
  }, [isAuthenticated])

  return (
    <div className="space-y-16 pb-16">
      <motion.section
        className="text-center pt-12 pb-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <motion.h1
          className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1A237E] leading-tight"
          variants={itemVariants}
        >
          开启你的语言学习之旅
        </motion.h1>
        <motion.p
          className="mt-4 text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto"
          variants={itemVariants}
        >
          通过智能课程和互动练习，轻松掌握新语言。选择你的目标语言，今天就开始学习！
        </motion.p>
        <motion.div className="mt-8 flex justify-center gap-4" variants={itemVariants}>
          <Link
            to="/courses/en"
            className="btn-accent inline-flex items-center gap-2 text-base px-8 py-3"
          >
            <BookOpen className="w-5 h-5" />
            浏览课程
          </Link>
          {!isAuthenticated && (
            <Link
              to="/register"
              className="btn-outline inline-flex items-center gap-2 text-base px-8 py-3"
            >
              <Target className="w-5 h-5" />
              免费注册
            </Link>
          )}
        </motion.div>
      </motion.section>

      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        variants={containerVariants}
      >
        <motion.h2
          className="text-2xl font-bold text-[#1A237E] mb-8 text-center"
          variants={itemVariants}
        >
          选择你想学习的语言
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {languages.map((lang) => (
            <motion.div key={lang.key} variants={itemVariants} whileHover="hover">
              <Link to={`/courses/${lang.key}`}>
                <motion.div
                  className="relative rounded-2xl p-6 text-white overflow-hidden cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${lang.gradient.split(' ')[1]}, ${lang.gradient.split(' ')[3]})`,
                  }}
                  whileHover={{
                    scale: 1.05,
                    boxShadow: `0 20px 40px ${lang.shadowColor}`,
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <div className="text-5xl mb-4">{lang.flag}</div>
                  <h3 className="text-xl font-bold mb-2">{lang.name}</h3>
                  <p className="text-white/80 text-sm">{lang.description}</p>
                  <motion.div
                    className="mt-4 flex items-center gap-1 text-sm text-white/70"
                    initial={{ x: -5, opacity: 0 }}
                    whileHover={{ x: 0, opacity: 1 }}
                  >
                    <span>开始学习</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.div>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {isAuthenticated && (
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={containerVariants}
        >
          <motion.h2
            className="text-2xl font-bold text-[#1A237E] mb-8 text-center"
            variants={itemVariants}
          >
            今日学习概览
          </motion.h2>
          {progressLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-[#1A237E] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : progress ? (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto"
              variants={containerVariants}
            >
              <motion.div
                className="card flex flex-col items-center gap-3"
                variants={itemVariants}
              >
                <ProgressCircle percentage={Math.min(100, Math.round((progress.todayMinutes / 30) * 100))} />
                <p className="text-gray-500 text-sm">今日学习进度</p>
              </motion.div>
              <motion.div
                className="card flex flex-col items-center justify-center gap-3"
                variants={itemVariants}
              >
                <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center">
                  <Flame className="w-7 h-7 text-orange-500" />
                </div>
                <span className="text-3xl font-bold text-[#1A237E]">{progress.streakDays}</span>
                <p className="text-gray-500 text-sm">连续学习天数</p>
              </motion.div>
              <motion.div
                className="card flex flex-col items-center justify-center gap-3"
                variants={itemVariants}
              >
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                  <Target className="w-7 h-7 text-green-500" />
                </div>
                <span className="text-3xl font-bold text-[#1A237E]">{progress.completedUnits}</span>
                <p className="text-gray-500 text-sm">已完成单元</p>
              </motion.div>
            </motion.div>
          ) : (
            <p className="text-center text-gray-400">暂无学习数据，开始你的第一堂课吧！</p>
          )}
        </motion.section>
      )}

      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        variants={containerVariants}
      >
        <motion.div
          className="flex items-center justify-between mb-8"
          variants={itemVariants}
        >
          <h2 className="text-2xl font-bold text-[#1A237E]">推荐课程</h2>
          <Link
            to="/courses/en"
            className="text-[#FF6F61] hover:text-[#e55a4e] text-sm font-medium flex items-center gap-1 transition-colors"
          >
            查看全部 <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
        {coursesLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-[#1A237E] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : courses.length > 0 ? (
          <motion.div
            className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide"
            variants={itemVariants}
          >
            {courses.map((course, index) => (
              <motion.div
                key={course.id}
                className="card flex-shrink-0 w-72"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, duration: 0.4 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <Link to={`/courses/${course.language}/${course.id}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Globe className="w-5 h-5 text-[#FF6F61]" />
                    <span className="text-xs font-medium text-gray-400 uppercase">
                      {course.language} · {course.level}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#1A237E] mb-2 line-clamp-1">
                    {course.title}
                  </h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                    {course.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">{course.totalUnits} 个单元</span>
                    <span className="text-[#FF6F61] text-sm font-medium flex items-center gap-1">
                      开始 <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <p className="text-center text-gray-400 py-8">暂无推荐课程</p>
        )}
      </motion.section>
    </div>
  )
}