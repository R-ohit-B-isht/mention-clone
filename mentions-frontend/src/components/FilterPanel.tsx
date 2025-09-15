import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, TrendingUp, Brain } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface FilterPanelProps {
  isOpen: boolean
  onClose: () => void
  filters: {
    timeRange: string
    sentiment: string
    aiModels: string[]
    showTrends: boolean
  }
  onFiltersChange: (filters: {
    timeRange: string
    sentiment: string
    aiModels: string[]
    showTrends: boolean
  }) => void
}

export function FilterPanel({ isOpen, onClose, filters, onFiltersChange }: FilterPanelProps) {
  const updateFilter = (key: string, value: string | string[] | boolean) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const toggleAIModel = (model: string) => {
    const updatedModels = filters.aiModels.includes(model)
      ? filters.aiModels.filter(m => m !== model)
      : [...filters.aiModels, model]
    updateFilter('aiModels', updatedModels)
  }

  const aiModels = ['ChatGPT', 'Claude', 'Gemini', 'Perplexity', 'Grok']

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-80 border-l z-50 p-6 overflow-y-auto"
            style={{ backgroundColor: '#000000', borderColor: '#333333' }}
            role="dialog"
            aria-label="Filter options"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Filters
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-gray-400 hover:text-white"
                aria-label="Close filters"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-6">
              <div>
                <Label className="text-sm font-medium text-gray-300 flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4" />
                  Time Range
                </Label>
                <Select value={filters.timeRange} onValueChange={(value: string) => updateFilter('timeRange', value)}>
                  <SelectTrigger className="bg-gray-800 border-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                    <SelectItem value="1y">Last year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-300 mb-3 block">
                  Sentiment
                </Label>
                <Select value={filters.sentiment} onValueChange={(value: string) => updateFilter('sentiment', value)}>
                  <SelectTrigger className="bg-gray-800 border-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sentiments</SelectItem>
                    <SelectItem value="positive">Positive</SelectItem>
                    <SelectItem value="neutral">Neutral</SelectItem>
                    <SelectItem value="negative">Negative</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-300 flex items-center gap-2 mb-3">
                  <Brain className="w-4 h-4" />
                  AI Models
                </Label>
                <div className="space-y-2">
                  {aiModels.map((model) => (
                    <div key={model} className="flex items-center justify-between">
                      <Label htmlFor={`model-${model}`} className="text-sm text-gray-300">
                        {model}
                      </Label>
                      <Switch
                        id={`model-${model}`}
                        checked={filters.aiModels.includes(model)}
                        onCheckedChange={() => toggleAIModel(model)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="show-trends" className="text-sm text-gray-300">
                  Show Trend Lines
                </Label>
                <Switch
                  id="show-trends"
                  checked={filters.showTrends}
                  onCheckedChange={(checked: boolean) => updateFilter('showTrends', checked)}
                />
              </div>

              <div className="pt-4 border-t border-gray-800">
                <Button
                  onClick={() => {
                    onFiltersChange({
                      timeRange: '30d',
                      sentiment: 'all',
                      aiModels: [],
                      showTrends: true
                    })
                  }}
                  variant="outline"
                  className="w-full border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
