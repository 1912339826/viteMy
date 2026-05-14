import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Calendar, Award, Target, Zap, BookOpen, BarChart3, Activity } from 'lucide-react'
import { cn } from '../lib/utils'
import { apiGet } from '../hooks/useApi'

interface ProgressData {
  stats: {
    totalLearningTime: number
    streakDays: number
    completedUnits: number
    averageScore: number
  }
  skills: {
    vocabulary: number
    grammar: number
    speaking: number
    listening: number
  }
  weeklyActivity: number[]
  calendarHeatmap: { date: string; count: number }[]
  languages: {
    name: string
    progress: number
    level: string
    flag: string
  }[]
}

const initialData: ProgressData = {
  stats: { totalLearningTime: 0, streakDays: 0, completedUnits: 0, averageScore: 0 },
  skills: { vocabulary: 0, grammar: 0, speaking: 0, listening: 0 },
  weeklyActivity: [0, 0, 0, 0, 0, 0, 0],
  calendarHeatmap: [],
  languages: [],
}

const DAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

function RadarChart({ skills }: { skills: ProgressData['skills'] }) {
  const axes = [
    { key: 'vocabulary', label: '词汇', value: skills.vocabulary },
    { key: 'grammar', label: '语法', value: skills.grammar },
    { key: 'speaking', label: '口语', value: skills.speaking },
    { key: 'listening', label: '听力', value: skills.listening },
  ]

  const size = 220
  const cx = size / 2
  const cy = size / 2
  const radius = 80
  const levels = 4

  const angleStep = (Math.PI * 2) / axes.length

  function getPoint(index: number, value: number) {
    const angle = angleStep * index - Math.PI / 2
    const r = (value / 100) * radius
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  }

  const gridPolygons = Array.from({ length: levels }, (_, level) => {
    const factor = (level + 1) / levels
    const points = axes
      .map((_, i) => getPoint(i, factor * 100))
      .map((p) => `${p.x},${p.y}`)
      .join(' ')
    return points
  })

  const dataPoints = axes.map((_, i) => getPoint(i, axes[i].value))
  const dataPolygon = dataPoints.map((p) => `${p.x},${p.y}`).join(' ')
  const axisLines = axes.map((_, i) => {
    const p = getPoint(i, 100)
    return { x1: cx, y1: cy, x2: p.x, y2: p.y }
  })

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      {gridPolygons.map((points, i) => (
        <polygon
          key={i}
          points={points}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={1}
        />
      ))}
      {axisLines.map((line, i) => (
        <line key={i} {...line} stroke="#e5e7eb" strokeWidth={1} />
      ))}
      <polygon points={dataPolygon} fill="rgba(26, 35, 126, 0.15)" stroke="#1A237E" strokeWidth={2} />
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill="#1A237E" />
      ))}
      {axes.map((axis, i) => {
        const labelPoint = getPoint(i, 125)
        return (
          <text
            key={axis.key}
            x={labelPoint.x}
            y={labelPoint.y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-xs fill-gray-600"
            fontSize={12}
          >
            {axis.label} {axis.value}%
          </text>
        )
      })}
    </svg>
  )
}

function WeeklyBarChart({ data }: { data: number[] }) {
  const max = Math.max(...data, 1)

  return (
    <div className="flex items-end justify-between gap-2 h-40">
      {data.map((value, i) => {
        const height = (value / max) * 100
        return (
          <div key={i} className="flex flex-col items-center gap-1 flex-1">
            <span className="text-xs text-gray-500 font-medium">{value}</span>
            <div className="w-full bg-gray-100 rounded-t-md relative" style={{ height: '100%' }}>
              <motion.div
                className="absolute bottom-0 left-0 right-0 bg-[#1A237E] rounded-t-md"
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{ duration: 0.6, delay: i * 0.05, ease: 'easeOut' as const }}
              />
            </div>
            <span className="text-xs text-gray-400">{DAY_LABELS[i]}</span>
          </div>
        )
      })}
    </div>
  )
}

function CalendarHeatmap({ data }: { data: { date: string; count: number }[] }) {
  const today = new Date()
  const days: { date: string; count: number; dayOfWeek: number }[] = []

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const entry = data.find((item) => item.date === dateStr)
    days.push({
      date: dateStr,
      count: entry?.count ?? 0,
      dayOfWeek: d.getDay(),
    })
  }

  const maxCount = Math.max(...days.map((d) => d.count), 1)

  function getIntensity(count: number) {
    if (count === 0) return 'bg-gray-100'
    const ratio = count / maxCount
    if (ratio <= 0.25) return 'bg-[#C5CAE9]'
    if (ratio <= 0.5) return 'bg-[#7986CB]'
    if (ratio <= 0.75) return 'bg-[#3F51B5]'
    return 'bg-[#1A237E]'
  }

  const weekCount = Math.ceil(days.length / 7)

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1" style={{ minWidth: weekCount * 16 + (weekCount - 1) * 4 }}>
        {Array.from({ length: weekCount }, (_, week) => (
          <div key={week} className="flex flex-col gap-1">
            {Array.from({ length: 7 }, (_, day) => {
              const idx = week * 7 + day
              if (idx >= days.length) return <div key={day} className="w-4 h-4" />
              const d = days[idx]
              return (
                <motion.div
                  key={d.date}
                  className={cn('w-4 h-4 rounded-sm cursor-pointer', getIntensity(d.count))}
                  title={`${d.date}: ${d.count} 次活动`}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: idx * 0.005 }}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-3 justify-end text-xs text-gray-400">
        <span>少</span>
        <div className="w-4 h-4 rounded-sm bg-gray-100" />
        <div className="w-4 h-4 rounded-sm bg-[#C5CAE9]" />
        <div className="w-4 h-4 rounded-sm bg-[#7986CB]" />
        <div className="w-4 h-4 rounded-sm bg-[#3F51B5]" />
        <div className="w-4 h-4 rounded-sm bg-[#1A237E]" />
        <span>多</span>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState<ProgressData>(initialData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiGet<ProgressData>('/progress')
      .then((res) => {
        setData(res.data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}小时${mins}分钟`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          className="w-10 h-10 border-4 border-[#1A237E] border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' as const }}
        />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="card text-center">
          <p className="text-red-500 mb-2">加载失败</p>
          <p className="text-sm text-gray-400">{error}</p>
        </div>
      </div>
    )
  }

  const statCards = [
    { icon: TrendingUp, label: '总学习时长', value: formatTime(data.stats.totalLearningTime), color: 'text-[#FF6F61]', bg: 'bg-[#FF6F61]/10' },
    { icon: Zap, label: '连续学习', value: `${data.stats.streakDays} 天`, color: 'text-[#FFD54F]', bg: 'bg-[#FFD54F]/10' },
    { icon: BookOpen, label: '已完成单元', value: `${data.stats.completedUnits}`, color: 'text-[#4DB6AC]', bg: 'bg-[#4DB6AC]/10' },
    { icon: Award, label: '平均得分', value: `${data.stats.averageScore}`, color: 'text-[#1A237E]', bg: 'bg-[#1A237E]/10' },
  ]

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-gray-800">学习面板</h1>
        <p className="text-gray-500 text-sm mt-1">跟踪你的学习进度和表现</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="card flex items-center gap-4">
            <div className={cn('p-3 rounded-lg', stat.bg)}>
              <stat.icon className={cn('w-6 h-6', stat.color)} />
            </div>
            <div>
              <p className="text-xs text-gray-500">{stat.label}</p>
              <p className="text-lg font-bold text-gray-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVariants} className="card">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-[#1A237E]" />
            <h2 className="text-lg font-semibold text-gray-800">技能雷达</h2>
          </div>
          <RadarChart skills={data.skills} />
        </motion.div>

        <motion.div variants={itemVariants} className="card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-[#1A237E]" />
            <h2 className="text-lg font-semibold text-gray-800">本周活动</h2>
          </div>
          <WeeklyBarChart data={data.weeklyActivity} />
        </motion.div>
      </div>

      <motion.div variants={itemVariants} className="card">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-[#1A237E]" />
          <h2 className="text-lg font-semibold text-gray-800">近30天活动</h2>
        </div>
        <CalendarHeatmap data={data.calendarHeatmap} />
      </motion.div>

      <motion.div variants={itemVariants} className="card">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-[#1A237E]" />
          <h2 className="text-lg font-semibold text-gray-800">语言进度</h2>
        </div>
        <div className="space-y-4">
          {data.languages.map((lang) => (
            <div key={lang.name} className="flex items-center gap-4">
              <span className="text-2xl">{lang.flag}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{lang.name}</span>
                  <span className="text-xs text-gray-500">{lang.level}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <motion.div
                    className="bg-[#1A237E] h-2.5 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${lang.progress}%` }}
                    transition={{ duration: 1, ease: 'easeOut' as const }}
                  />
                </div>
                <span className="text-xs text-gray-400 mt-0.5 block">{lang.progress}% 完成</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}