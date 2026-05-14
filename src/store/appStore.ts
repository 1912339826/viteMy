import { create } from 'zustand'

interface AppState {
  currentLanguage: string | null
  setCurrentLanguage: (lang: string | null) => void
  sidebarOpen: boolean
  toggleSidebar: () => void
}

export const useAppStore = create<AppState>((set) => ({
  currentLanguage: null,
  setCurrentLanguage: (lang) => set({ currentLanguage: lang }),
  sidebarOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}))