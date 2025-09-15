import React from 'react'
import { ChevronRight, Home } from 'lucide-react'
import { motion } from 'framer-motion'

interface BreadcrumbItem {
  label: string
  href?: string
  current?: boolean
}

interface BreadcrumbNavigationProps {
  items: BreadcrumbItem[]
  onNavigate?: (href: string) => void
}

export function BreadcrumbNavigation({ items, onNavigate }: BreadcrumbNavigationProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-sm text-gray-400">
      <motion.button
        onClick={() => onNavigate?.('/')}
        className="flex items-center hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 rounded"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Home className="w-4 h-4" />
      </motion.button>
      
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronRight className="w-4 h-4 text-gray-600" />
          {item.current ? (
            <span className="text-white font-medium" aria-current="page">
              {item.label}
            </span>
          ) : (
            <motion.button
              onClick={() => item.href && onNavigate?.(item.href)}
              className="hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 rounded px-1"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {item.label}
            </motion.button>
          )}
        </React.Fragment>
      ))}
    </nav>
  )
}
