import React, { createContext, useContext, useState, useEffect } from 'react'

interface AccessibilityContextType {
  highContrast: boolean
  reducedMotion: boolean
  fontSize: 'normal' | 'large' | 'extra-large'
  toggleHighContrast: () => void
  toggleReducedMotion: () => void
  setFontSize: (size: 'normal' | 'large' | 'extra-large') => void
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined)

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [highContrast, setHighContrast] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'extra-large'>('normal')

  useEffect(() => {
    const savedPrefs = localStorage.getItem('accessibility-preferences')
    if (savedPrefs) {
      const prefs = JSON.parse(savedPrefs)
      setHighContrast(prefs.highContrast || false)
      setReducedMotion(prefs.reducedMotion || false)
      setFontSize(prefs.fontSize || 'normal')
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mediaQuery.matches)
  }, [])

  useEffect(() => {
    const preferences = { highContrast, reducedMotion, fontSize }
    localStorage.setItem('accessibility-preferences', JSON.stringify(preferences))

    document.documentElement.classList.toggle('high-contrast', highContrast)
    document.documentElement.classList.toggle('reduced-motion', reducedMotion)
    document.documentElement.setAttribute('data-font-size', fontSize)
  }, [highContrast, reducedMotion, fontSize])

  const toggleHighContrast = () => setHighContrast(!highContrast)
  const toggleReducedMotion = () => setReducedMotion(!reducedMotion)

  return (
    <AccessibilityContext.Provider value={{
      highContrast,
      reducedMotion,
      fontSize,
      toggleHighContrast,
      toggleReducedMotion,
      setFontSize
    }}>
      {children}
    </AccessibilityContext.Provider>
  )
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext)
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider')
  }
  return context
}
