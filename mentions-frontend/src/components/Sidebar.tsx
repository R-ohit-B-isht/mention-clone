import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart3, 
  Brain, 
  Users, 
  Bell,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Home,
  Search,
  Filter,
  Download,
  Settings,
  MessageSquare,
  ExternalLink,
  Target,
  TrendingUp,
  Zap,
  Activity
} from 'lucide-react'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
  onShowAlerts: () => void
  onShowSearch: () => void
  onShowFilters: () => void
  onExportReport: () => void
  onSetupGuide: () => void
  selectedWorkspace: string
  onWorkspaceChange: (workspace: string) => void
}

export function Sidebar({ 
  activeTab, 
  onTabChange, 
  onShowAlerts,
  onShowSearch,
  onShowFilters,
  onExportReport,
  onSetupGuide,
  selectedWorkspace,
  onWorkspaceChange
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    'core-analytics': true,
    'strategy-optimization': false,
    'content-management': false,
    'competitive-intelligence': false,
    'administration': false
  })

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }))
  }

  const navigationGroups = [
    {
      id: 'core-analytics',
      title: 'Core Analytics',
      icon: BarChart3,
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: Home, badge: null },
        { id: 'analytics', label: 'Analytics', icon: BarChart3, badge: null },
        { id: 'time-series', label: 'Time Series Analytics', icon: TrendingUp, badge: null },
        { id: 'ai-monitoring', label: 'AI Monitoring', icon: Brain, badge: 'Live' },
      ]
    },
    {
      id: 'strategy-optimization',
      title: 'Strategy & Optimization',
      icon: Target,
      items: [
        { id: 'geo-strategy', label: 'GEO Strategy', icon: Target, badge: null },
        { id: 'optimization', label: 'Optimization', icon: Zap, badge: null },
        { id: 'performance', label: 'Performance', icon: Activity, badge: null },
        { id: 'strategy', label: 'Strategy', icon: Target, badge: null },
      ]
    },
    {
      id: 'content-management',
      title: 'Content Management',
      icon: MessageSquare,
      items: [
        { id: 'prompts', label: 'Prompt Manager', icon: MessageSquare, badge: null },
        { id: 'citations', label: 'Citation Tracker', icon: ExternalLink, badge: null },
        { id: 'citation-analytics', label: 'Citation Analytics', icon: BarChart3, badge: null },
      ]
    },
    {
      id: 'competitive-intelligence',
      title: 'Competitive Intelligence',
      icon: TrendingUp,
      items: [
        { id: 'share-of-voice', label: 'Share of Voice', icon: Target, badge: null },
        { id: 'competitor-benchmarking', label: 'Competitor Benchmarking', icon: TrendingUp, badge: null },
        { id: 'content-gap-analysis', label: 'Content Gap Analysis', icon: Target, badge: null },
      ]
    },
    {
      id: 'administration',
      title: 'Administration',
      icon: Settings,
      items: [
        { id: 'workspaces', label: 'Workspaces', icon: Users, badge: null }
      ]
    }
  ]

  const actionItems = [
    { id: 'search', label: 'Search', icon: Search, action: onShowSearch },
    { id: 'filters', label: 'Filters', icon: Filter, action: onShowFilters },
    { id: 'alerts', label: 'Alerts', icon: Bell, action: onShowAlerts, badge: '3' },
    { id: 'export', label: 'Export', icon: Download, action: onExportReport }
  ]

  return (
    <motion.div
      initial={false}
      animate={{ width: isCollapsed ? '4rem' : '16rem' }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed left-0 top-0 h-full backdrop-blur-xl border-r border-gray-800 z-40 shadow-2xl grid grid-rows-[auto_1fr_auto_auto_auto] hover:bg-black/70 transition-all"
      style={{ backgroundColor: '#000000' }}
    >
      <div className="p-4 border-b border-gray-800 backdrop-blur-sm" style={{ backgroundColor: '#000000' }}>
        <div className="flex items-center justify-between">
          {!isCollapsed ? (
            <motion.div 
              className="flex items-center space-x-3"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Mentions.so
              </h1>
            </motion.div>
          ) : (
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg mx-auto">
              <Brain className="w-5 h-5 text-white" />
            </div>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`text-gray-400 hover:text-gray-200 hover:bg-gray-800/60 p-1.5 rounded-lg transition-all duration-200 ${isCollapsed ? 'mx-auto mt-2' : ''}`}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <nav className="px-2 py-3 space-y-1 min-h-0 flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent" role="navigation" aria-label="Main navigation">
        {navigationGroups.map((group) => {
          const GroupIcon = group.icon
          const isExpanded = expandedGroups[group.id]
          const hasActiveItem = group.items.some(item => item.id === activeTab)
          
          return (
            <div key={group.id} className="space-y-0.5">
              <motion.button
                onClick={() => !isCollapsed && toggleGroup(group.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus-within:ring-2 focus-within:ring-violet-500 group relative ${
                  hasActiveItem || isExpanded
                    ? 'bg-blue-600/25 text-blue-200 shadow-lg border border-blue-500/30 backdrop-blur-sm hover:bg-black/70' 
                    : 'text-gray-400 hover:text-gray-200 hover:bg-black/70 border border-transparent hover:border-gray-700'
                } ${isCollapsed ? 'justify-center px-2 py-2.5' : ''}`}
                whileHover={{ scale: isCollapsed ? 1.05 : 1.01, y: -1 }}
                whileTap={{ scale: 0.98 }}
                aria-expanded={isExpanded}
                title={isCollapsed ? group.title : undefined}
              >
                <GroupIcon className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0 ${hasActiveItem || isExpanded ? 'text-blue-300' : ''}`} />
                {!isCollapsed && (
                  <>
                    <span className="font-medium text-sm flex-1 truncate">{group.title}</span>
                    <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''} ${hasActiveItem || isExpanded ? 'text-blue-300' : 'text-gray-500'}`} />
                  </>
                )}
                {isCollapsed && hasActiveItem && (
                  <div className="absolute -right-0.5 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-blue-400 rounded-full"></div>
                )}
              </motion.button>

              {isExpanded && !isCollapsed && (
                <motion.div 
                  className="ml-4 space-y-0.5 border-l border-gray-800/50 pl-2 py-1"
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                >
                  {group.items.map((item, index) => {
                    const Icon = item.icon
                    const isActive = activeTab === item.id
                    
                    return (
                      <motion.button
                        key={item.id}
                        onClick={() => onTabChange(item.id)}
                        className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus-within:ring-2 focus-within:ring-violet-500 relative ${
                          isActive 
                            ? 'bg-blue-600/25 text-blue-200 shadow-lg border-l-2 border-blue-400 backdrop-blur-sm hover:bg-black/70' 
                            : 'text-gray-400 hover:text-gray-200 hover:bg-black/70 border-l-2 border-transparent hover:border-gray-600/50'
                        }`}
                        whileHover={{ x: 3, scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.2 }}
                      >
                        <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-blue-300' : ''}`} />
                        <span className="text-sm flex-1 truncate">{item.label}</span>
                        {item.badge && (
                          <Badge 
                            variant={isActive ? "default" : "secondary"} 
                            className={`text-xs ml-auto ${isActive ? 'bg-blue-500/20 text-blue-200 border-blue-400/30' : ''}`}
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </motion.button>
                    )
                  })}
                </motion.div>
              )}
            </div>
          )
        })}
      </nav>

      <div className="px-2 py-2 border-t border-gray-800 space-y-0.5 bg-gray-800/50 backdrop-blur-sm shadow-xl">
        {actionItems.map((item) => {
          const Icon = item.icon
          
          return (
            <motion.button
              key={item.id}
              onClick={item.action}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-gray-400 hover:text-gray-200 hover:bg-black/70 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus-within:ring-2 focus-within:ring-violet-500 relative ${isCollapsed ? 'justify-center px-2' : ''}`}
              aria-label={item.label}
              title={isCollapsed ? item.label : undefined}
              whileHover={{ scale: isCollapsed ? 1.05 : 1.01, y: -1 }}
              whileTap={{ scale: 0.98 }}
            >
              <Icon className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
              {!isCollapsed && (
                <div className="flex items-center justify-between w-full">
                  <span className="text-sm font-medium">{item.label}</span>
                  {item.badge && (
                    <Badge variant="destructive" className="text-xs ml-auto bg-red-500/20 text-red-300 border-red-400/30">
                      {item.badge}
                    </Badge>
                  )}
                </div>
              )}
              {isCollapsed && item.badge && (
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border border-gray-900"></div>
              )}
            </motion.button>
          )
        })}
        
        <motion.button
          onClick={onSetupGuide}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-gray-400 hover:text-gray-200 hover:bg-black/70 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus-within:ring-2 focus-within:ring-violet-500 ${isCollapsed ? 'justify-center px-2' : ''}`}
          aria-label="Setup Guide"
          title={isCollapsed ? "Setup Guide" : undefined}
          whileHover={{ scale: isCollapsed ? 1.05 : 1.01, y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          <Settings className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
          {!isCollapsed && <span className="text-sm font-medium">Setup Guide</span>}
        </motion.button>
      </div>

      {!isCollapsed && (
        <motion.div 
          className="p-2.5 border-t border-gray-800 bg-gray-800/50 backdrop-blur-sm shadow-xl"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.3 }}
        >
          <Select value={selectedWorkspace} onValueChange={onWorkspaceChange}>
            <SelectTrigger className="w-full bg-gray-800/50 border-gray-800 text-gray-200 text-sm hover:bg-black/70 transition-all duration-200 focus:ring-2 focus:ring-violet-500 focus-within:ring-2 focus-within:ring-violet-500 focus:border-violet-500 shadow-lg">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-800/95 border-gray-800 backdrop-blur-sm shadow-2xl">
              <SelectItem value="My Brand" className="text-gray-200 hover:bg-gray-700/80 focus:bg-gray-700/80">My Brand</SelectItem>
              <SelectItem value="Client A" className="text-gray-200 hover:bg-gray-700/80 focus:bg-gray-700/80">Client A</SelectItem>
              <SelectItem value="Client B" className="text-gray-200 hover:bg-gray-700/80 focus:bg-gray-700/80">Client B</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>
      )}

      <div className="p-2.5 border-t border-gray-800 backdrop-blur-sm shadow-xl" style={{ backgroundColor: '#000000' }}>
        <div className={`flex items-center gap-2.5 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center shadow-2xl ring-2 ring-blue-500/30 hover:ring-violet-500/50 focus-within:ring-2 focus-within:ring-violet-500 transition-all duration-200">
            <span className="text-sm font-bold text-white">JD</span>
          </div>
          {!isCollapsed && (
            <motion.div 
              className="flex-1 min-w-0"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              <p className="text-sm font-semibold text-gray-100 truncate">John Doe</p>
              <p className="text-xs text-gray-400 truncate flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
                Pro Plan
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
