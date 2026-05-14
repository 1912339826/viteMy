import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RotateCw,
  Volume2,
  Mic,
  Check,
  X,
  HelpCircle,
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  Headphones,
  PenTool,
} from 'lucide-react'

type Module = 'vocabulary' | 'grammar' | 'speaking' | 'listening'
type GrammarType = 'fill-blank' | 'multiple-choice' | 'error-correction'
type ListeningType = 'dictation' | 'comprehension'
type Difficulty = 'known' | 'fuzzy' | 'forgot'

interface VocabularyItem {
  id: string
  word: string
  translation: string
  pronunciation: string
  example: string
}

interface GrammarQuestion {
  id: string
  type: GrammarType
  question: string
  options?: string[]
  correctAnswer: string
  explanation: string
}

interface SpeakingItem {
  id: string
  sentence: string
  translation: string
  audioUrl?: string
}

interface ListeningItem {
  id: string
  type: ListeningType
  audioUrl?: string
  question: string
  correctAnswer: string
  options?: string[]
}

const MODULE_NAMES: Record<Module, string> = {
  vocabulary: '词汇学习',
  grammar: '语法练习',
  speaking: '口语练习',
  listening: '听力练习',
}

const MODULE_ICONS: Record<Module, React.ReactNode> = {
  vocabulary: <PenTool className="w-5 h-5" />,
  grammar: <HelpCircle className="w-5 h-5" />,
  speaking: <Mic className="w-5 h-5" />,
  listening: <Headphones className="w-5 h-5" />,
}

async function fetchData<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`)
  return res.json()
}

async function postData(url: string, body: unknown): Promise<void> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Failed to post: ${res.status}`)
}

function VocabularyMode({ lang, unitId }: { lang: string; unitId: string }) {
  const [words, setWords] = useState<VocabularyItem[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [completed, setCompleted] = useState(0)
  const [loading, setLoading] = useState(true)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  useEffect(() => {
    setLoading(true)
    fetchData<VocabularyItem[]>(`/api/learn/${lang}/vocabulary?unit=${unitId}`)
      .then((data) => {
        setWords(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [lang, unitId])

  const handleFlip = useCallback(() => {
    setFlipped((prev) => !prev)
  }, [])

  const handleSwipe = useCallback(() => {
    const diff = touchStartX.current - touchEndX.current
    if (Math.abs(diff) > 50) {
      if (diff > 0 && currentIndex < words.length - 1) {
        setCurrentIndex((prev) => prev + 1)
        setFlipped(false)
      } else if (diff < 0 && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1)
        setFlipped(false)
      }
    }
  }, [currentIndex, words.length])

  const handleProgress = useCallback(
    async (difficulty: Difficulty) => {
      if (!words[currentIndex]) return
      await postData('/api/learn/vocabulary/progress', {
        wordId: words[currentIndex].id,
        difficulty,
      })
      setCompleted((prev) => prev + 1)
      if (currentIndex < words.length - 1) {
        setCurrentIndex((prev) => prev + 1)
        setFlipped(false)
      }
    },
    [currentIndex, words],
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (words.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500">
        暂无词汇数据
      </div>
    )
  }

  const current = words[currentIndex]

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center text-sm text-gray-500 mb-4">
        已完成 {completed} / {words.length} 词
      </div>

      <div
        className="perspective-1000 cursor-pointer mb-6"
        onClick={handleFlip}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          touchEndX.current = e.changedTouches[0].clientX
          handleSwipe()
        }}
      >
        <motion.div
          key={current.id}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          className="relative w-full aspect-[3/4]"
          style={{ perspective: '1000px' }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ transformStyle: 'preserve-3d' }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.6, type: 'tween' }}
          >
            <div
              className="absolute inset-0 bg-white rounded-2xl shadow-lg flex flex-col items-center justify-center p-8"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <p className="text-3xl font-bold text-gray-800 mb-4">{current.word}</p>
              <p className="text-sm text-gray-400">点击翻转</p>
            </div>

            <div
              className="absolute inset-0 bg-white rounded-2xl shadow-lg flex flex-col items-center justify-center p-8"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <p className="text-2xl font-semibold text-gray-800 mb-2">{current.translation}</p>
              <p className="text-lg text-blue-500 mb-4">{current.pronunciation}</p>
              <p className="text-sm text-gray-500 text-center italic">{current.example}</p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <div className="flex justify-center gap-4">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => handleProgress('forgot')}
          className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600 transition-colors"
        >
          <X className="w-5 h-5" /> 忘记
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => handleProgress('fuzzy')}
          className="flex items-center gap-2 px-6 py-3 bg-yellow-500 text-white rounded-full shadow-md hover:bg-yellow-600 transition-colors"
        >
          <HelpCircle className="w-5 h-5" /> 模糊
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => handleProgress('known')}
          className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-full shadow-md hover:bg-green-600 transition-colors"
        >
          <Check className="w-5 h-5" /> 认识
        </motion.button>
      </div>
    </div>
  )
}

function GrammarMode({ lang, unitId }: { lang: string; unitId: string }) {
  const [questions, setQuestions] = useState<GrammarQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [fillValue, setFillValue] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchData<GrammarQuestion[]>(`/api/learn/${lang}/grammar?unit=${unitId}`)
      .then((data) => {
        setQuestions(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [lang, unitId])

  const resetQuestion = useCallback(() => {
    setSelectedOption(null)
    setFillValue('')
    setSubmitted(false)
    setIsCorrect(false)
  }, [])

  const handleSubmit = useCallback(async () => {
    const current = questions[currentIndex]
    if (!current) return

    const answer = current.type === 'fill-blank' ? fillValue : selectedOption
    if (!answer) return

    const correct = answer === current.correctAnswer
    setIsCorrect(correct)
    setSubmitted(true)

    await postData('/api/learn/grammar/answer', {
      questionId: current.id,
      answer,
    })
  }, [currentIndex, questions, fillValue, selectedOption])

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      resetQuestion()
    }
  }, [currentIndex, questions.length, resetQuestion])

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1)
      resetQuestion()
    }
  }, [currentIndex, resetQuestion])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (questions.length === 0) {
    return <div className="text-center py-20 text-gray-500">暂无语法题目</div>
  }

  const current = questions[currentIndex]
  const typeLabels: Record<GrammarType, string> = {
    'fill-blank': '填空题',
    'multiple-choice': '选择题',
    'error-correction': '改错题',
  }

  const typeColors: Record<GrammarType, string> = {
    'fill-blank': 'bg-purple-100 text-purple-700',
    'multiple-choice': 'bg-blue-100 text-blue-700',
    'error-correction': 'bg-orange-100 text-orange-700',
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <span className={`text-xs font-medium px-3 py-1 rounded-full ${typeColors[current.type]}`}>
          {typeLabels[current.type]}
        </span>
        <span className="text-sm text-gray-500">
          {currentIndex + 1} / {questions.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-6"
        >
          <p className="text-lg font-medium text-gray-800 mb-6">{current.question}</p>

          {current.type === 'multiple-choice' && current.options && (
            <div className="space-y-3">
              {current.options.map((option) => {
                const isSelected = selectedOption === option
                const showCorrect = submitted && option === current.correctAnswer
                const showWrong = submitted && isSelected && option !== current.correctAnswer

                return (
                  <button
                    key={option}
                    disabled={submitted}
                    onClick={() => setSelectedOption(option)}
                    className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${
                      showCorrect
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : showWrong
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : isSelected
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
          )}

          {current.type === 'fill-blank' && (
            <div>
              <input
                type="text"
                value={fillValue}
                onChange={(e) => setFillValue(e.target.value)}
                disabled={submitted}
                placeholder="请输入答案..."
                className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                  submitted
                    ? isCorrect
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 focus:border-blue-500'
                }`}
              />
              {submitted && !isCorrect && (
                <p className="mt-2 text-sm text-green-600">
                  正确答案: {current.correctAnswer}
                </p>
              )}
            </div>
          )}

          {current.type === 'error-correction' && (
            <div>
              <input
                type="text"
                value={fillValue}
                onChange={(e) => setFillValue(e.target.value)}
                disabled={submitted}
                placeholder="输入更正后的内容..."
                className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                  submitted
                    ? isCorrect
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 focus:border-blue-500'
                }`}
              />
              {submitted && !isCorrect && (
                <p className="mt-2 text-sm text-green-600">
                  正确答案: {current.correctAnswer}
                </p>
              )}
            </div>
          )}

          {submitted && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className={`mt-4 p-4 rounded-xl ${
                isCorrect ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {isCorrect ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <X className="w-5 h-5" />
                )}
                <span className="font-medium">{isCorrect ? '正确!' : '错误'}</span>
              </div>
              <p className="text-sm">{current.explanation}</p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {!submitted ? (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleSubmit}
          disabled={
            current.type === 'fill-blank' || current.type === 'error-correction'
              ? !fillValue.trim()
              : !selectedOption
          }
          className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium shadow-md hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          提交答案
        </motion.button>
      ) : (
        <div className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex items-center justify-center gap-2 flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <ArrowLeft className="w-5 h-5" /> 上一题
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleNext}
            disabled={currentIndex === questions.length - 1}
            className="flex items-center justify-center gap-2 flex-1 py-3 bg-blue-500 text-white rounded-xl font-medium shadow-md hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            下一题 <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>
      )}
    </div>
  )
}

function SpeakingMode({ lang, unitId }: { lang: string; unitId: string }) {
  const [sentences, setSentences] = useState<SpeakingItem[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [score, setScore] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchData<SpeakingItem[]>(`/api/learn/${lang}/speaking?unit=${unitId}`)
      .then((data) => {
        setSentences(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [lang, unitId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (sentences.length === 0) {
    return <div className="text-center py-20 text-gray-500">暂无口语练习</div>
  }

  const current = sentences[currentIndex]

  return (
    <div className="max-w-lg mx-auto">
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-8 text-center"
        >
          <p className="text-2xl font-semibold text-gray-800 mb-4">{current.sentence}</p>
          <p className="text-lg text-gray-500 mb-8">{current.translation}</p>

          <div className="flex justify-center gap-6 mb-8">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex items-center justify-center w-16 h-16 rounded-full shadow-md transition-colors ${
                isPlaying
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {isPlaying ? <Pause className="w-7 h-7" /> : <Volume2 className="w-7 h-7" />}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsRecording(!isRecording)}
              className={`flex items-center justify-center w-16 h-16 rounded-full shadow-md transition-colors ${
                isRecording
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Mic className="w-7 h-7" />
            </motion.button>
          </div>

          {score !== null && (
            <div className="flex flex-col items-center">
              <div className="relative w-24 h-24 mb-3">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50" cy="50" r="42"
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="50" cy="50" r="42"
                    fill="none"
                    stroke={score >= 80 ? '#22C55E' : score >= 60 ? '#EAB308' : '#EF4444'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                    animate={{
                      strokeDashoffset: 2 * Math.PI * 42 * (1 - score / 100),
                    }}
                    transition={{ duration: 1, ease: 'easeOut' as const }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-gray-800">
                  {score}
                </span>
              </div>
              <p className="text-sm text-gray-500">发音评分</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex gap-3">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (currentIndex > 0) setCurrentIndex((prev) => prev - 1)
          }}
          disabled={currentIndex === 0}
          className="flex items-center justify-center gap-2 flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
        >
          <ArrowLeft className="w-5 h-5" /> 上一句
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setScore(null)
            setIsPlaying(false)
            setIsRecording(false)
            if (currentIndex < sentences.length - 1) setCurrentIndex((prev) => prev + 1)
          }}
          disabled={currentIndex === sentences.length - 1}
          className="flex items-center justify-center gap-2 flex-1 py-3 bg-blue-500 text-white rounded-xl font-medium shadow-md hover:bg-blue-600 transition-colors disabled:opacity-50"
        >
          下一句 <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>

      <div className="mt-6 text-center">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setScore(Math.floor(Math.random() * 40) + 60)}
          className="px-8 py-3 bg-green-500 text-white rounded-xl font-medium shadow-md hover:bg-green-600 transition-colors"
        >
          获取评分
        </motion.button>
        <p className="text-xs text-gray-400 mt-2">点击模拟评分（演示功能）</p>
      </div>
    </div>
  )
}

function ListeningMode({ lang, unitId }: { lang: string; unitId: string }) {
  const [items, setItems] = useState<ListeningItem[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasListened, setHasListened] = useState(false)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [dictationValue, setDictationValue] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchData<ListeningItem[]>(`/api/learn/${lang}/listening?unit=${unitId}`)
      .then((data) => {
        setItems(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [lang, unitId])

  const resetQuestion = useCallback(() => {
    setSelectedOption(null)
    setDictationValue('')
    setSubmitted(false)
    setIsCorrect(false)
    setHasListened(false)
    setIsPlaying(false)
  }, [])

  const handleSubmit = useCallback(() => {
    const current = items[currentIndex]
    if (!current) return

    const answer = current.type === 'dictation' ? dictationValue : selectedOption
    if (!answer) return

    const correct = answer === current.correctAnswer
    setIsCorrect(correct)
    setSubmitted(true)
  }, [currentIndex, items, dictationValue, selectedOption])

  const handleNext = useCallback(() => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      resetQuestion()
    }
  }, [currentIndex, items.length, resetQuestion])

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1)
      resetQuestion()
    }
  }, [currentIndex, resetQuestion])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (items.length === 0) {
    return <div className="text-center py-20 text-gray-500">暂无听力练习</div>
  }

  const current = items[currentIndex]
  const typeLabels: Record<ListeningType, string> = {
    dictation: '听写题',
    comprehension: '理解题',
  }
  const typeColors: Record<ListeningType, string> = {
    dictation: 'bg-teal-100 text-teal-700',
    comprehension: 'bg-indigo-100 text-indigo-700',
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <span className={`text-xs font-medium px-3 py-1 rounded-full ${typeColors[current.type]}`}>
          {typeLabels[current.type]}
        </span>
        <span className="text-sm text-gray-500">
          {currentIndex + 1} / {items.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex justify-center mb-6">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  setIsPlaying(!isPlaying)
                  if (!hasListened) setHasListened(true)
                }}
                className={`flex items-center justify-center w-20 h-20 rounded-full shadow-lg transition-colors ${
                  isPlaying
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {isPlaying ? (
                  <Pause className="w-8 h-8" />
                ) : (
                  <Play className="w-8 h-8 ml-1" />
                )}
              </motion.button>
            </div>

            {isPlaying && (
              <div className="flex justify-center gap-1 mb-6">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-blue-500 rounded-full"
                    animate={{ height: [8, 24, 12, 28, 16] }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.05,
                    }}
                    style={{ height: 8 }}
                  />
                ))}
              </div>
            )}

            {!isPlaying && hasListened && (
              <p className="text-center text-sm text-gray-400 mb-6">
                点击播放按钮重新播放音频
              </p>
            )}

            {hasListened && (
              <div className="border-t pt-6">
                <p className="text-base font-medium text-gray-800 mb-4">{current.question}</p>

                {current.type === 'comprehension' && current.options && (
                  <div className="space-y-3">
                    {current.options.map((option) => {
                      const isSel = selectedOption === option
                      const showCorrect = submitted && option === current.correctAnswer
                      const showWrong = submitted && isSel && option !== current.correctAnswer

                      return (
                        <button
                          key={option}
                          disabled={submitted}
                          onClick={() => setSelectedOption(option)}
                          className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${
                            showCorrect
                              ? 'border-green-500 bg-green-50 text-green-700'
                              : showWrong
                                ? 'border-red-500 bg-red-50 text-red-700'
                                : isSel
                                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
                          }`}
                        >
                          {option}
                        </button>
                      )
                    })}
                  </div>
                )}

                {current.type === 'dictation' && (
                  <div>
                    <input
                      type="text"
                      value={dictationValue}
                      onChange={(e) => setDictationValue(e.target.value)}
                      disabled={submitted}
                      placeholder="输入听到的内容..."
                      className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                        submitted
                          ? isCorrect
                            ? 'border-green-500 bg-green-50 text-green-700'
                            : 'border-red-500 bg-red-50 text-red-700'
                          : 'border-gray-200 focus:border-blue-500'
                      }`}
                    />
                    {submitted && !isCorrect && (
                      <p className="mt-2 text-sm text-green-600">
                        正确答案: {current.correctAnswer}
                      </p>
                    )}
                  </div>
                )}

                {submitted && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={`mt-4 p-4 rounded-xl ${
                      isCorrect ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {isCorrect ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <X className="w-5 h-5" />
                      )}
                      <span className="font-medium">{isCorrect ? '正确!' : '错误'}</span>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </div>

          {hasListened && !submitted && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmit}
              disabled={
                current.type === 'dictation'
                  ? !dictationValue.trim()
                  : !selectedOption
              }
              className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium shadow-md hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-3"
            >
              提交答案
            </motion.button>
          )}

          {submitted && (
            <div className="flex gap-3">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="flex items-center justify-center gap-2 flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                <ArrowLeft className="w-5 h-5" /> 上一题
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleNext}
                disabled={currentIndex === items.length - 1}
                className="flex items-center justify-center gap-2 flex-1 py-3 bg-blue-500 text-white rounded-xl font-medium shadow-md hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                下一题 <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default function Learn() {
  const { lang, module } = useParams<{ lang: string; module: Module }>()
  const [searchParams] = useSearchParams()
  const unitId = searchParams.get('unit') || '1'

  if (!lang || !module) {
    return (
      <div className="text-center py-20 text-gray-500">
        缺少必要参数
      </div>
    )
  }

  if (!['vocabulary', 'grammar', 'speaking', 'listening'].includes(module)) {
    return (
      <div className="text-center py-20 text-gray-500">
        无效的学习模块: {module}
      </div>
    )
  }

  const renderModule = () => {
    switch (module) {
      case 'vocabulary':
        return <VocabularyMode lang={lang} unitId={unitId} />
      case 'grammar':
        return <GrammarMode lang={lang} unitId={unitId} />
      case 'speaking':
        return <SpeakingMode lang={lang} unitId={unitId} />
      case 'listening':
        return <ListeningMode lang={lang} unitId={unitId} />
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-[60vh]"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="flex items-center justify-center w-10 h-10 bg-blue-100 text-blue-600 rounded-xl">
          {MODULE_ICONS[module]}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {MODULE_NAMES[module]}
          </h1>
          <p className="text-sm text-gray-500">
            {lang?.toUpperCase()} · 单元 {unitId}
          </p>
        </div>
      </div>

      {renderModule()}
    </motion.div>
  )
}