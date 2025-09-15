import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Settings, Eye, Type, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAccessibility } from './AccessibilityProvider'

export function AccessibilityMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const { 
    highContrast, 
    reducedMotion, 
    fontSize, 
    toggleHighContrast, 
    toggleReducedMotion, 
    setFontSize 
  } = useAccessibility()

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="text-gray-400 hover:text-white focus:ring-2 focus:ring-violet-500"
        aria-label="Accessibility settings"
        aria-expanded={isOpen}
      >
        <Settings className="w-4 h-4" />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute right-0 top-full mt-2 w-64 border border-gray-700 rounded-lg shadow-lg z-50"
            style={{ backgroundColor: '#000000' }}
            role="menu"
            aria-label="Accessibility options"
          >
            <div className="p-4 space-y-4">
              <h3 className="text-sm font-medium text-white">Accessibility Settings</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-gray-400" />
                    <label htmlFor="high-contrast" className="text-sm text-gray-300">
                      High Contrast
                    </label>
                  </div>
                  <Switch
                    id="high-contrast"
                    checked={highContrast}
                    onCheckedChange={toggleHighContrast}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-gray-400" />
                    <label htmlFor="reduced-motion" className="text-sm text-gray-300">
                      Reduce Motion
                    </label>
                  </div>
                  <Switch
                    id="reduced-motion"
                    checked={reducedMotion}
                    onCheckedChange={toggleReducedMotion}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-gray-400" />
                    <label className="text-sm text-gray-300">Font Size</label>
                  </div>
                  <Select value={fontSize} onValueChange={setFontSize}>
                    <SelectTrigger className="bg-gray-800 border-gray-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                      <SelectItem value="extra-large">Extra Large</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
