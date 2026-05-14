import { useState, useEffect } from 'react'
import {
  User, Mail, Award, Settings, Flame, BookOpen, Star, Trophy, Loader2,
} from 'lucide-react'
import { apiGet } from '../hooks/useApi'
import { cn } from '../lib/utils'

interface Profile {
  id: number
  username: string
  email: string
  avatar?: string
  level: number
  xp: number
  total_courses: number
  completed_units: number
  streak_days: number
}

interface LanguageProgress {
  language: string
  level: string
  progress: number
}

interface ProfileResponse {
  user: Profile
}

interface LanguagesResponse {
  languages: LanguageProgress[]
}

const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500]

function getLevelProgress(xp: number, level: number): number {
  const currentThreshold = LEVEL_THRESHOLDS[level - 1] ?? 0
  const nextThreshold = LEVEL_THRESHOLDS[level] ?? currentThreshold + 1000
  const progress = ((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100
  return Math.min(Math.max(progress, 0), 100)
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: '英语',
  ja: '日语',
  ko: '韩语',
}

const LANGUAGE_FLAGS: Record<string, string> = {
  en: '🇺🇸',
  ja: '🇯🇵',
  ko: '🇰🇷',
}

export default function Profile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [languages, setLanguages] = useState<LanguageProgress[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setError('')
      try {
        const [profileRes, languagesRes] = await Promise.all([
          apiGet<ProfileResponse>('/api/auth/profile'),
          apiGet<LanguagesResponse>('/api/progress/languages'),
        ])
        setProfile(profileRes.data.user)
        setLanguages(languagesRes.data.languages)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#1A237E]" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>
    )
  }

  if (!profile) {
    return (
      <div className="text-center py-20 text-gray-500">无法加载个人资料</div>
    )
  }

  const levelProgress = getLevelProgress(profile.xp, profile.level)

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-[#1A237E] mb-6">个人资料</h1>

      <div className="card mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FF6F61] to-[#FFD54F] flex items-center justify-center text-white text-xl font-bold shrink-0">
            {profile.avatar ? (
              <img src={profile.avatar} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              profile.username.charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-900">{profile.username}</h2>
            <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5" />
              {profile.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center gap-1.5 bg-[#1A237E]/10 text-[#1A237E] px-3 py-1.5 rounded-lg text-sm font-medium">
            <Award className="w-4 h-4" />
            Lv.{profile.level}
          </div>
          <div className="flex items-center gap-1.5 bg-[#FFD54F]/20 text-[#B8860B] px-3 py-1.5 rounded-lg text-sm font-medium">
            <Star className="w-4 h-4" />
            {profile.xp.toLocaleString()} XP
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm text-gray-500 mb-1.5">
            <span>Lv.{profile.level}</span>
            <span>Lv.{profile.level + 1}</span>
          </div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1A237E] to-[#FF6F61] transition-all duration-700"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1 text-right">{Math.round(levelProgress)}% 进度</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#1A237E]/10 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-[#1A237E]" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{profile.total_courses}</p>
            <p className="text-xs text-gray-500">总课程</p>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#4DB6AC]/10 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-[#4DB6AC]" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{profile.completed_units}</p>
            <p className="text-xs text-gray-500">已完成单元</p>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#FF6F61]/10 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 text-[#FF6F61]" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{profile.streak_days}</p>
            <p className="text-xs text-gray-500">连续学习天数</p>
          </div>
        </div>
      </div>

      <div className="card mb-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#1A237E]" />
          语言学习
        </h3>
        {languages.length === 0 ? (
          <p className="text-sm text-gray-400">尚未加入任何语言课程</p>
        ) : (
          <div className="space-y-4">
            {languages.map((lang) => (
              <div key={lang.language} className="flex items-center gap-3">
                <span className="text-xl">{LANGUAGE_FLAGS[lang.language] || '🌐'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {LANGUAGE_NAMES[lang.language] || lang.language}
                    </span>
                    <span className="text-xs text-gray-500">{lang.level}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#4DB6AC] to-[#1A237E] transition-all duration-500"
                      style={{ width: `${lang.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Settings className="w-4 h-4 text-[#1A237E]" />
          设置
        </h3>
        <div className="space-y-3">
          <button className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <span className="text-sm text-gray-700">修改密码</span>
            <span className="text-xs text-gray-400">即将推出</span>
          </button>
          <button className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <span className="text-sm text-gray-700">通知设置</span>
            <span className="text-xs text-gray-400">即将推出</span>
          </button>
          <button className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <span className="text-sm text-gray-700">语言偏好</span>
            <span className="text-xs text-gray-400">即将推出</span>
          </button>
          <button className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <span className="text-sm text-gray-700">隐私设置</span>
            <span className="text-xs text-gray-400">即将推出</span>
          </button>
        </div>
      </div>
    </div>
  )
}