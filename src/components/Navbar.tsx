import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, BookOpen, User, LogOut, ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import { cn } from '../lib/utils'

const navLinks = [
  { to: '/', label: '首页' },
  { to: '/courses/en', label: '课程' },
  { to: '/path', label: '学习路径' },
  { to: '/community', label: '社区' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { isAuthenticated, user, logout } = useAuthStore()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    setDropdownOpen(false)
    navigate('/')
  }

  return (
    <nav className="bg-[#1A237E] text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <BookOpen className="w-6 h-6" />
            <span>LinguaLearn</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-white/80 hover:text-white transition-colors text-sm font-medium"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-[#FF6F61] flex items-center justify-center text-sm font-medium">
                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 text-gray-700">
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
                    >
                      <User className="w-4 h-4" />
                      个人资料
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
                    >
                      <BookOpen className="w-4 h-4" />
                      学习面板
                    </Link>
                    <hr className="my-1" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 w-full text-left text-red-500"
                    >
                      <LogOut className="w-4 h-4" />
                      退出登录
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-white/80 hover:text-white transition-colors text-sm font-medium"
                >
                  登录
                </Link>
                <Link
                  to="/register"
                  className="bg-[#FF6F61] text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  注册
                </Link>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-white/80 hover:text-white"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <div className={cn(
        'md:hidden overflow-hidden transition-all duration-300',
        mobileOpen ? 'max-h-96' : 'max-h-0'
      )}>
        <div className="px-4 pb-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className="block text-white/80 hover:text-white transition-colors text-sm font-medium py-2"
            >
              {link.label}
            </Link>
          ))}
          <hr className="border-white/20" />
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 py-2 text-sm text-white/80">
                <div className="w-8 h-8 rounded-full bg-[#FF6F61] flex items-center justify-center text-sm font-medium">
                  {user?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                {user?.username || '用户'}
              </div>
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="block text-white/80 hover:text-white text-sm py-2"
              >
                个人资料
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="block text-white/80 hover:text-white text-sm py-2"
              >
                学习面板
              </Link>
              <button
                onClick={handleLogout}
                className="block text-red-300 hover:text-red-200 text-sm py-2 w-full text-left"
              >
                退出登录
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block text-white/80 hover:text-white text-sm font-medium py-2"
              >
                登录
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="block bg-[#FF6F61] text-white text-center px-4 py-2 rounded-lg text-sm font-medium"
              >
                注册
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}