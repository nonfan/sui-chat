import { useState, useEffect, useCallback } from 'react'

export interface ThemeConfig {
  primaryColor: string
  chatWallpaper: string | null
}

const THEME_STORAGE_KEY = 'suichat-theme'
const WALLPAPER_STORAGE_KEY = 'suichat-wallpaper'

const defaultTheme: ThemeConfig = {
  primaryColor: '#5682a3', // Telegram 风格蓝色
  chatWallpaper: null,
}

// 预设主题色
export const themeColors = [
  { name: '经典蓝', color: '#5682a3' },
  { name: '深蓝', color: '#3b82f6' },
  { name: '紫色', color: '#8b5cf6' },
  { name: '绿色', color: '#22c55e' },
  { name: '橙色', color: '#f97316' },
  { name: '粉色', color: '#ec4899' },
  { name: '青色', color: '#06b6d4' },
  { name: '红色', color: '#ef4444' },
]

export function useTheme() {
  const [theme, setTheme] = useState<ThemeConfig>(defaultTheme)

  // 加载主题
  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
    const savedWallpaper = localStorage.getItem(WALLPAPER_STORAGE_KEY)
    
    if (savedTheme) {
      try {
        const parsed = JSON.parse(savedTheme)
        setTheme(prev => ({ ...prev, ...parsed, chatWallpaper: savedWallpaper }))
      } catch (e) {
        console.error('Failed to parse theme:', e)
      }
    }
    if (savedWallpaper) {
      setTheme(prev => ({ ...prev, chatWallpaper: savedWallpaper }))
    }
  }, [])

  // 应用主题色到 CSS 变量
  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', theme.primaryColor)
  }, [theme.primaryColor])

  const setPrimaryColor = useCallback((color: string) => {
    setTheme(prev => {
      const newTheme = { ...prev, primaryColor: color }
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ primaryColor: color }))
      return newTheme
    })
  }, [])

  const setWallpaper = useCallback((wallpaperData: string | null) => {
    setTheme(prev => ({ ...prev, chatWallpaper: wallpaperData }))
    if (wallpaperData) {
      localStorage.setItem(WALLPAPER_STORAGE_KEY, wallpaperData)
    } else {
      localStorage.removeItem(WALLPAPER_STORAGE_KEY)
    }
  }, [])

  return { theme, setPrimaryColor, setWallpaper }
}
