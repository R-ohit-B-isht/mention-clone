import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Contrast } from 'lucide-react'
import { Button } from './ui/button'

export function HighContrastToggle() {
  const [isHighContrast, setIsHighContrast] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('high-contrast')
    if (saved === 'true') {
      setIsHighContrast(true)
      document.documentElement.classList.add('high-contrast')
    }
  }, [])

  const toggleHighContrast = () => {
    const newValue = !isHighContrast
    setIsHighContrast(newValue)
    
    if (newValue) {
      document.documentElement.classList.add('high-contrast')
      localStorage.setItem('high-contrast', 'true')
    } else {
      document.documentElement.classList.remove('high-contrast')
      localStorage.setItem('high-contrast', 'false')
    }
  }

  return (
    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleHighContrast}
        className={`p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 ${
          isHighContrast 
            ? 'bg-yellow-600 text-zinc-900 hover:bg-yellow-500' 
            : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
        }`}
        aria-label={isHighContrast ? "Disable high contrast" : "Enable high contrast"}
        aria-pressed={isHighContrast}
      >
        <Contrast className="w-4 h-4" />
      </Button>
    </motion.div>
  )
}
