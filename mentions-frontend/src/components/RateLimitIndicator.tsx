import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, AlertCircle } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

interface RateLimitIndicatorProps {
  currentUsage: number
  maxUsage: number
  resetTime?: Date
  isVisible?: boolean
}

export function RateLimitIndicator({ 
  currentUsage, 
  maxUsage, 
  resetTime, 
  isVisible = true 
}: RateLimitIndicatorProps) {
  const [timeUntilReset, setTimeUntilReset] = useState<string>('')
  
  const usagePercentage = (currentUsage / maxUsage) * 100
  const isNearLimit = usagePercentage >= 80
  const isAtLimit = usagePercentage >= 100

  useEffect(() => {
    if (!resetTime) return

    const updateTimer = () => {
      const now = new Date()
      const diff = resetTime.getTime() - now.getTime()
      
      if (diff <= 0) {
        setTimeUntilReset('Reset available')
        return
      }

      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      if (hours > 0) {
        setTimeUntilReset(`${hours}h ${minutes}m`)
      } else if (minutes > 0) {
        setTimeUntilReset(`${minutes}m ${seconds}s`)
      } else {
        setTimeUntilReset(`${seconds}s`)
      }
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [resetTime])

  if (!isVisible && !isNearLimit) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={`fixed top-20 right-4 w-80 p-4 rounded-lg border backdrop-blur-sm z-40 ${
          isAtLimit 
            ? 'bg-red-900/90 border-red-500/50' 
            : isNearLimit 
            ? 'bg-yellow-900/90 border-yellow-500/50' 
            : 'border-gray-700'
        }`}
      >
        <div className="flex items-center gap-2 mb-3">
          {isAtLimit ? (
            <AlertCircle className="w-4 h-4 text-red-400" />
          ) : (
            <Clock className="w-4 h-4 text-gray-400" />
          )}
          <span className="text-sm font-medium text-white">
            {isAtLimit ? 'Rate Limit Reached' : 'API Usage'}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-300">
            <span>{currentUsage} / {maxUsage} requests</span>
            <span>{usagePercentage.toFixed(1)}%</span>
          </div>
          
          <Progress 
            value={usagePercentage} 
            className={`h-2 ${
              isAtLimit ? 'bg-red-900' : isNearLimit ? 'bg-yellow-900' : 'bg-gray-800'
            }`}
          />

          {resetTime && timeUntilReset && (
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>Resets in:</span>
              <span className="font-mono">{timeUntilReset}</span>
            </div>
          )}

          {isAtLimit && (
            <p className="text-xs text-red-300 mt-2">
              You've reached your API limit. Please wait for the reset or upgrade your plan.
            </p>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
