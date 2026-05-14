import { create } from 'zustand'

interface User {
  id: number
  email: string
  username: string
  avatar?: string
}

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  login: (token: string, user: User) => void
  logout: () => void
  updateUser: (user: User) => void
}

const loadToken = (): string | null => {
  try {
    return localStorage.getItem('auth_token')
  } catch {
    return null
  }
}

const saveToken = (token: string | null) => {
  if (token) {
    localStorage.setItem('auth_token', token)
  } else {
    localStorage.removeItem('auth_token')
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: loadToken(),
  user: null,
  isAuthenticated: !!loadToken(),
  login: (token, user) => {
    saveToken(token)
    set({ token, user, isAuthenticated: true })
  },
  logout: () => {
    saveToken(null)
    set({ token: null, user: null, isAuthenticated: false })
  },
  updateUser: (user) => {
    set({ user })
  },
}))