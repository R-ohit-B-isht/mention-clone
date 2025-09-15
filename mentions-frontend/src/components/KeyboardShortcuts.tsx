import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Keyboard, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface KeyboardShortcutsProps {
  isOpen: boolean
  onClose: () => void
}

export function KeyboardShortcuts({ isOpen, onClose }: KeyboardShortcutsProps) {
  const shortcuts = [
    { key: '/', description: 'Focus search bar' },
    { key: 'Ctrl + K', description: 'Open command palette' },
    { key: 'Ctrl + N', description: 'Create new prompt' },
    { key: 'Ctrl + R', description: 'Refresh data' },
    { key: 'Ctrl + E', description: 'Export report' },
    { key: 'Ctrl + A', description: 'Open alerts' },
    { key: 'Ctrl + S', description: 'Open settings' },
    { key: 'Esc', description: 'Close modal/panel' },
    { key: 'Tab', description: 'Navigate between elements' },
    { key: 'Enter', description: 'Activate focused element' },
    { key: 'Space', description: 'Toggle switches/checkboxes' },
    { key: '?', description: 'Show keyboard shortcuts' }
  ]

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-md border border-gray-700 rounded-lg shadow-xl z-50"
            style={{ backgroundColor: '#000000' }}
            role="dialog"
            aria-label="Keyboard shortcuts"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Keyboard className="w-5 h-5" />
                  Keyboard Shortcuts
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-gray-400 hover:text-white"
                  aria-label="Close shortcuts"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {shortcuts.map((shortcut, index) => (
                  <div key={index} className="flex items-center justify-between py-2">
                    <span className="text-gray-300 text-sm">{shortcut.description}</span>
                    <kbd className="px-2 py-1 bg-gray-800 border border-gray-600 rounded text-xs text-gray-300 font-mono">
                      {shortcut.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export function useKeyboardShortcuts(onShortcut: (shortcut: string) => void) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case 'k':
            event.preventDefault()
            onShortcut('command-palette')
            break
          case 'n':
            event.preventDefault()
            onShortcut('new-prompt')
            break
          case 'r':
            event.preventDefault()
            onShortcut('refresh')
            break
          case 'e':
            event.preventDefault()
            onShortcut('export')
            break
          case 'a':
            event.preventDefault()
            onShortcut('alerts')
            break
          case 's':
            event.preventDefault()
            onShortcut('settings')
            break
        }
      } else {
        switch (event.key) {
          case '/':
            event.preventDefault()
            onShortcut('search')
            break
          case '?':
            event.preventDefault()
            onShortcut('help')
            break
          case 'Escape':
            onShortcut('escape')
            break
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onShortcut])
}
