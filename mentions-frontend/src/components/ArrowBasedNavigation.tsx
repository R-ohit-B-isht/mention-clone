import { motion } from 'framer-motion'
import { ArrowRight, ArrowDown, CheckCircle, Circle } from 'lucide-react'

interface NavigationStep {
  id: string
  title: string
  description: string
  completed: boolean
  active: boolean
}

interface ArrowBasedNavigationProps {
  steps: NavigationStep[]
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

export function ArrowBasedNavigation({ 
  steps, 
  orientation = 'horizontal', 
  className = '' 
}: ArrowBasedNavigationProps) {
  const ArrowIcon = orientation === 'horizontal' ? ArrowRight : ArrowDown

  return (
    <div className={`flex ${orientation === 'horizontal' ? 'flex-row items-center' : 'flex-col'} ${className}`}>
      {steps.map((step, index) => (
        <div key={step.id} className={`flex ${orientation === 'horizontal' ? 'items-center' : 'flex-col'}`}>
          <motion.div
            className={`relative flex items-center justify-center w-12 h-12 rounded-full border-2 ${
              step.completed 
                ? 'bg-green-600 border-green-500' 
                : step.active 
                ? 'bg-violet-600 border-violet-500' 
                : 'bg-gray-700 border-gray-600'
            }`}
            animate={{
              scale: step.active ? 1.1 : 1,
              boxShadow: step.active ? '0 0 20px rgba(124, 58, 237, 0.5)' : '0 0 0px rgba(0,0,0,0)'
            }}
            transition={{ duration: 0.3 }}
          >
            {step.completed ? (
              <CheckCircle className="w-6 h-6 text-white" />
            ) : (
              <Circle className={`w-6 h-6 ${step.active ? 'text-white' : 'text-gray-400'}`} />
            )}
            
            {step.active && (
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-violet-400"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.7, 0, 0.7]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            )}
          </motion.div>

          <div className={`${orientation === 'horizontal' ? 'ml-3' : 'mt-2 text-center'}`}>
            <h4 className={`font-medium ${step.active ? 'text-white' : 'text-gray-400'}`}>
              {step.title}
            </h4>
            <p className={`text-sm ${step.active ? 'text-gray-300' : 'text-gray-500'}`}>
              {step.description}
            </p>
          </div>

          {index < steps.length - 1 && (
            <motion.div
              className={`${orientation === 'horizontal' ? 'mx-4' : 'my-4'} flex items-center justify-center`}
              animate={{
                opacity: step.completed ? 1 : 0.5,
                color: step.completed ? '#10b981' : '#6b7280'
              }}
            >
              <ArrowIcon className="w-5 h-5" />
            </motion.div>
          )}
        </div>
      ))}
    </div>
  )
}
