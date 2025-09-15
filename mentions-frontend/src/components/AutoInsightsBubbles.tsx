import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lightbulb, TrendingUp, AlertTriangle, Target, X } from 'lucide-react'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'

interface Insight {
  id: string
  type: 'opportunity' | 'trend' | 'alert' | 'recommendation'
  title: string
  description: string
  action?: string
  priority: 'high' | 'medium' | 'low'
}

interface AutoInsightsBubblesProps {
  insights?: Insight[]
  onInsightAction?: (insight: Insight) => void
  onDismiss?: (insightId: string) => void
}


export function AutoInsightsBubbles({ 
  insights = [], 
  onInsightAction,
  onDismiss 
}: AutoInsightsBubblesProps) {
  const [visibleInsights, setVisibleInsights] = useState<Insight[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (insights.length === 0) return
    
    const timer = setInterval(() => {
      if (currentIndex < insights.length) {
        setVisibleInsights(prev => [...prev, insights[currentIndex]])
        setCurrentIndex(prev => prev + 1)
      }
    }, 2000)

    return () => clearInterval(timer)
  }, [insights, currentIndex])

  const getIcon = (type: Insight['type']) => {
    switch (type) {
      case 'opportunity': return <Target className="w-5 h-5" />
      case 'trend': return <TrendingUp className="w-5 h-5" />
      case 'alert': return <AlertTriangle className="w-5 h-5" />
      case 'recommendation': return <Lightbulb className="w-5 h-5" />
    }
  }

  const getColor = (type: Insight['type'], priority: Insight['priority']) => {
    if (priority === 'high') {
      return type === 'alert' ? 'border-red-500 bg-red-500/10' : 'border-orange-500 bg-orange-500/10'
    }
    if (type === 'opportunity') return 'border-green-500 bg-green-500/10'
    if (type === 'trend') return 'border-blue-500 bg-blue-500/10'
    return 'border-violet-500 bg-violet-500/10'
  }

  const handleDismiss = (insightId: string) => {
    setVisibleInsights(prev => prev.filter(insight => insight.id !== insightId))
    onDismiss?.(insightId)
  }

  return (
    <div className="fixed top-20 right-6 z-50 space-y-3 max-w-sm">
      <AnimatePresence>
        {visibleInsights.map((insight, index) => (
          <motion.div
            key={insight.id}
            initial={{ opacity: 0, x: 300, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.8 }}
            transition={{ 
              type: "spring", 
              stiffness: 300, 
              damping: 30,
              delay: index * 0.1 
            }}
            whileHover={{ scale: 1.02 }}
          >
            <Card className={`border-2 ${getColor(insight.type, insight.priority)} backdrop-blur-sm`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className={`p-1 rounded-full ${
                      insight.priority === 'high' ? 'bg-red-500/20' : 
                      insight.type === 'opportunity' ? 'bg-green-500/20' :
                      insight.type === 'trend' ? 'bg-blue-500/20' : 'bg-violet-500/20'
                    }`}>
                      {getIcon(insight.type)}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-white">{insight.title}</h4>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDismiss(insight.id)}
                    className="h-6 w-6 p-0 text-gray-400 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
                
                <p className="text-xs text-gray-300 mb-3">{insight.description}</p>
                
                {insight.action && (
                  <Button
                    size="sm"
                    onClick={() => onInsightAction?.(insight)}
                    className={`w-full text-xs ${
                      insight.priority === 'high' ? 'bg-red-600 hover:bg-red-700' :
                      insight.type === 'opportunity' ? 'bg-green-600 hover:bg-green-700' :
                      insight.type === 'trend' ? 'bg-blue-600 hover:bg-blue-700' :
                      'bg-violet-600 hover:bg-violet-700'
                    }`}
                  >
                    {insight.action}
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
