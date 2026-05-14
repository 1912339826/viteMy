import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, Zap, Target, BookOpen, Activity, Award, TrendingUp, BarChart3 } from 'lucide-react'
import { cn } from '../lib/utils'
import { apiGet, apiPost } from '../hooks/useApi'

interface RecommendData {
  currentLevel: string
  currentLevelLabel: string
  nextMilestone: string
  nextMilestoneLabel: string
  recommendedCourses: {
    id: string
    title: string
    description: string
    duration: string
    difficulty: string
  }[]
  weakAreas: {
    skill: string
    score: number
    suggestions: string[]
  }[]
  hasAssessment: boolean
}

interface AssessmentQuestion {
  id: number
  question: string
  options: string[]
  correctAnswer: number
}

interface AssessmentResult {
  score: number
  level: string
  levelLabel: string
  totalQuestions: number
  correctAnswers: number
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 30 } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } },
}

const mockQuestions: AssessmentQuestion[] = [
  {
    id: 1,
    question: '选择正确的句子：',
    options: ['She go to school.', 'She goes to school.', 'She going to school.', 'She gone to school.'],
    correctAnswer: 1,
  },
  {
    id: 2,
    question: '"Beautiful" 的反义词是？',
    options: ['Pretty', 'Ugly', 'Nice', 'Lovely'],
    correctAnswer: 1,
  },
  {
    id: 3,
    question: 'I have ___ apple.',
    options: ['a', 'an', 'the', 'some'],
    correctAnswer: 1,
  },
  {
    id: 4,
    question: '过去式 "eat" 的正确形式是？',
    options: ['eated', 'ate', 'aten', 'eating'],
    correctAnswer: 1,
  },
  {
    id: 5,
    question: '选择正确的疑问句：',
    options: ['You are a student?', 'Are you a student?', 'Do you a student?', 'Is you a student?'],
    correctAnswer: 1,
  },
]

const skillIcons: Record<string, typeof Zap> = {
  vocabulary: BookOpen,
  grammar: Activity,
  speaking: TrendingUp,
  listening: BarChart3,
}

const skillLabels: Record<string, string> = {
  vocabulary: '词汇',
  grammar: '语法',
  speaking: '口语',
  listening: '听力',
}

export default function Path() {
  const [data, setData] = useState<RecommendData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [assessmentOpen, setAssessmentOpen] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<AssessmentResult | null>(null)

  useEffect(() => {
    apiGet<RecommendData>('/path/recommend')
      .then((res) => {
        setData(res.data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  const handleStartAssessment = () => {
    setAssessmentOpen(true)
    setCurrentQuestion(0)
    setAnswers([])
    setResult(null)
  }

  const handleSelectAnswer = (answerIndex: number) => {
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = answerIndex
    setAnswers(newAnswers)
  }

  const handleNextQuestion = () => {
    if (currentQuestion < mockQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmitAssessment = async () => {
    setSubmitting(true)
    try {
      const correctCount = answers.reduce((count, answer, idx) => {
        return answer === mockQuestions[idx].correctAnswer ? count + 1 : count
      }, 0)
      const score = Math.round((correctCount / mockQuestions.length) * 100)

      const res = await apiPost<AssessmentResult>('/path/assess', {
        answers,
        score,
        totalQuestions: mockQuestions.length,
        correctAnswers: correctCount,
      })
      setResult(res.data)
      setData((prev) =>
        prev
          ? {
              ...prev,
              hasAssessment: true,
              currentLevel: res.data.level,
              currentLevelLabel: res.data.levelLabel,
            }
          : prev
      )
    } catch {
      setResult({
        score: Math.round((answers.filter((a, i) => a === mockQuestions[i].correctAnswer).length / mockQuestions.length) * 100),
        level: 'A2',
        levelLabel: '初级',
        totalQuestions: mockQuestions.length,
        correctAnswers: answers.filter((a, i) => a === mockQuestions[i].correctAnswer).length,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const progressPercent = data
    ? ((answers.filter((a) => a !== undefined).length) / mockQuestions.length) * 100
    : 0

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

  return (
    <>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <motion.div variants={itemVariants}>
          <h1 className="text-2xl font-bold text-gray-800">学习路径</h1>
          <p className="text-gray-500 text-sm mt-1">发现你的学习路线，追踪成长轨迹</p>
        </motion.div>

        <motion.div variants={itemVariants} className="card">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-[#1A237E]/10">
                <Award className="w-6 h-6 text-[#1A237E]" />
              </div>
              <div>
                <p className="text-sm text-gray-500">当前水平</p>
                <p className="text-xl font-bold text-gray-800">
                  {data?.hasAssessment
                    ? `${data.currentLevel} - ${data.currentLevelLabel}`
                    : '尚未评估'}
                </p>
              </div>
            </div>
            <button
              onClick={handleStartAssessment}
              className={cn(
                'btn-accent flex items-center gap-2 whitespace-nowrap',
                assessmentOpen && 'opacity-50 cursor-not-allowed'
              )}
              disabled={assessmentOpen}
            >
              <Zap className="w-4 h-4" />
              {data?.hasAssessment ? '重新评估' : '开始评估'}
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div variants={itemVariants} className="card">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-[#1A237E]" />
              <h2 className="text-lg font-semibold text-gray-800">推荐路径</h2>
            </div>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
              <div className="space-y-6 relative">
                <div className="flex items-start gap-4 pl-0">
                  <div className="w-8 h-8 rounded-full bg-[#1A237E] flex items-center justify-center text-white text-xs font-bold relative z-10 flex-shrink-0">
                    1
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">当前阶段</p>
                    <p className="text-xs text-gray-500">
                      {data?.currentLevelLabel} ({data?.currentLevel})
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4 pl-0">
                  <div className="w-8 h-8 rounded-full bg-[#FF6F61] flex items-center justify-center text-white text-xs font-bold relative z-10 flex-shrink-0">
                    2
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">下一个里程碑</p>
                    <p className="text-xs text-gray-500">
                      {data?.nextMilestoneLabel} ({data?.nextMilestone})
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4 pl-0">
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-white text-xs font-bold relative z-10 flex-shrink-0">
                    3
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-400">目标</p>
                    <p className="text-xs text-gray-400">掌握该语言</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="card">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-5 h-5 text-[#1A237E]" />
              <h2 className="text-lg font-semibold text-gray-800">推荐课程</h2>
            </div>
            <div className="space-y-3">
              {data?.recommendedCourses.map((course, index) => (
                <motion.div
                  key={course.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{course.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{course.description}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-xs text-gray-400">{course.duration}</span>
                      <span className="text-xs text-gray-400">{course.difficulty}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#1A237E] transition-colors flex-shrink-0" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div variants={itemVariants} className="card">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-[#1A237E]" />
            <h2 className="text-lg font-semibold text-gray-800">薄弱环节</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data?.weakAreas.map((area) => {
              const Icon = skillIcons[area.skill] || BookOpen
              return (
                <div key={area.skill} className="p-4 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="w-4 h-4 text-[#FF6F61]" />
                    <span className="text-sm font-medium text-gray-700">
                      {skillLabels[area.skill] || area.skill}
                    </span>
                    <span className="ml-auto text-xs font-bold text-[#FF6F61]">{area.score}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                    <motion.div
                      className="bg-[#FF6F61] h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${area.score}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' as const }}
                    />
                  </div>
                  <ul className="space-y-1">
                    {area.suggestions.map((suggestion, i) => (
                      <li key={i} className="text-xs text-gray-500 flex items-start gap-1.5">
                        <span className="text-[#4DB6AC] mt-0.5">&#x2022;</span>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {assessmentOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {result ? (
                <div className="p-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-[#1A237E]/10 flex items-center justify-center mx-auto mb-4">
                    <Award className="w-8 h-8 text-[#1A237E]" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-800 mb-2">评估完成</h2>
                  <p className="text-4xl font-bold text-[#1A237E] mb-2">{result.score}%</p>
                  <p className="text-sm text-gray-500 mb-1">
                    正确 {result.correctAnswers}/{result.totalQuestions} 题
                  </p>
                  <p className="text-sm text-gray-500 mb-6">
                    当前水平：{result.levelLabel} ({result.level})
                  </p>
                  <button
                    onClick={() => {
                      setAssessmentOpen(false)
                      setResult(null)
                    }}
                    className="btn-primary"
                  >
                    关闭
                  </button>
                </div>
              ) : (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-800">水平评估</h2>
                    <button
                      onClick={() => setAssessmentOpen(false)}
                      className="text-gray-400 hover:text-gray-600 text-sm"
                    >
                      关闭
                    </button>
                  </div>

                  <div className="w-full bg-gray-100 rounded-full h-2 mb-6">
                    <motion.div
                      className="bg-[#1A237E] h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>

                  <p className="text-xs text-gray-400 mb-4 text-right">
                    {currentQuestion + 1} / {mockQuestions.length}
                  </p>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentQuestion}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="text-base font-medium text-gray-800 mb-4">
                        {mockQuestions[currentQuestion].question}
                      </p>
                      <div className="space-y-2">
                        {mockQuestions[currentQuestion].options.map((option, optIndex) => (
                          <button
                            key={optIndex}
                            onClick={() => handleSelectAnswer(optIndex)}
                            className={cn(
                              'w-full text-left p-3 rounded-lg border transition-all text-sm',
                              answers[currentQuestion] === optIndex
                                ? 'border-[#1A237E] bg-[#1A237E]/5 text-[#1A237E] font-medium'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700'
                            )}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="flex items-center justify-between mt-6">
                    <button
                      onClick={handlePrevQuestion}
                      disabled={currentQuestion === 0}
                      className={cn(
                        'text-sm px-4 py-2 rounded-lg transition-colors',
                        currentQuestion === 0
                          ? 'text-gray-300 cursor-not-allowed'
                          : 'text-gray-600 hover:bg-gray-100'
                      )}
                    >
                      上一题
                    </button>

                    {currentQuestion < mockQuestions.length - 1 ? (
                      <button
                        onClick={handleNextQuestion}
                        disabled={answers[currentQuestion] === undefined}
                        className={cn(
                          'btn-primary text-sm',
                          answers[currentQuestion] === undefined && 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        下一题
                      </button>
                    ) : (
                      <button
                        onClick={handleSubmitAssessment}
                        disabled={
                          submitting || answers.filter((a) => a !== undefined).length < mockQuestions.length
                        }
                        className={cn(
                          'btn-accent text-sm flex items-center gap-2',
                          (submitting || answers.filter((a) => a !== undefined).length < mockQuestions.length) &&
                            'opacity-50 cursor-not-allowed'
                        )}
                      >
                        {submitting ? '提交中...' : '提交'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}