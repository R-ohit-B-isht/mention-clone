import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  FileText, 
  Plus,
  X
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Checkbox } from './ui/checkbox'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'

interface ActionItem {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'in-progress' | 'completed'
  category: 'content' | 'technical' | 'monitoring' | 'optimization'
  dueDate?: string
  estimatedImpact: number
}

interface ActionItemsProps {
  items: ActionItem[]
  onUpdateItem: (id: string, updates: Partial<ActionItem>) => void
  onAddItem: (item: Omit<ActionItem, 'id'>) => void
  onDeleteItem: (id: string) => void
}

export function ActionItems({ 
  items, 
  onUpdateItem, 
  onAddItem, 
  onDeleteItem 
}: ActionItemsProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [newItem, setNewItem] = useState<{
    title: string
    description: string
    priority: 'high' | 'medium' | 'low'
    category: 'content' | 'technical' | 'monitoring' | 'optimization'
    estimatedImpact: number
  }>({
    title: '',
    description: '',
    priority: 'medium',
    category: 'content',
    estimatedImpact: 50
  })

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-900/50 text-red-400 border-red-500/50'
      case 'medium': return 'bg-yellow-900/50 text-yellow-400 border-yellow-500/50'
      case 'low': return 'bg-green-900/50 text-green-400 border-green-500/50'
      default: return 'text-gray-400 border-gray-500/50'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-400" />
      case 'in-progress': return <Clock className="w-4 h-4 text-yellow-400" />
      default: return <AlertTriangle className="w-4 h-4 text-gray-400" />
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'content': return <FileText className="w-4 h-4" />
      case 'technical': return <TrendingUp className="w-4 h-4" />
      case 'monitoring': return <AlertTriangle className="w-4 h-4" />
      case 'optimization': return <TrendingUp className="w-4 h-4" />
      default: return <FileText className="w-4 h-4" />
    }
  }

  const handleAddItem = () => {
    if (newItem.title.trim()) {
      onAddItem({
        ...newItem,
        status: 'pending'
      })
      setNewItem({
        title: '',
        description: '',
        priority: 'medium',
        category: 'content',
        estimatedImpact: 50
      })
      setShowAddForm(false)
    }
  }

  const filteredItems = items.filter(item => item.status !== 'completed')
  const completedItems = items.filter(item => item.status === 'completed')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Action Items</h2>
          <p className="text-gray-400 mt-1">Recommended actions to improve your AI visibility</p>
        </div>
        <Button 
          onClick={() => setShowAddForm(true)}
          className="bg-violet-600 hover:bg-violet-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Action
        </Button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Add New Action Item</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAddForm(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-2 block">
                    Title
                  </label>
                  <Input
                    value={newItem.title}
                    onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                    placeholder="Enter action item title"
                    className="border-gray-600 text-white" style={{ backgroundColor: '#000000' }}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-2 block">
                    Description
                  </label>
                  <Textarea
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                    placeholder="Describe the action and expected outcome"
                    className="border-gray-600 text-white" style={{ backgroundColor: '#000000' }}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-300 mb-2 block">
                      Priority
                    </label>
                    <select
                      value={newItem.priority}
                      onChange={(e) => setNewItem({ ...newItem, priority: e.target.value as typeof newItem.priority })}
                      className="w-full p-2 border border-gray-600 rounded-md text-white" style={{ backgroundColor: '#000000' }}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-300 mb-2 block">
                      Category
                    </label>
                    <select
                      value={newItem.category}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value as typeof newItem.category })}
                      className="w-full p-2 border border-gray-600 rounded-md text-white" style={{ backgroundColor: '#000000' }}
                    >
                      <option value="content">Content</option>
                      <option value="technical">Technical</option>
                      <option value="monitoring">Monitoring</option>
                      <option value="optimization">Optimization</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowAddForm(false)}
                    className="border-gray-600 hover:bg-gray-700"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddItem}
                    className="bg-violet-600 hover:bg-violet-700"
                  >
                    Add Action
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-4">
        {filteredItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-gray-800/50 border-gray-700 hover:bg-gray-800/70 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <Checkbox
                      checked={item.status === 'completed'}
                      onCheckedChange={(checked) => 
                        onUpdateItem(item.id, { 
                          status: checked ? 'completed' : 'pending' 
                        })
                      }
                      className="mt-1"
                    />
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                        <Badge className={getPriorityColor(item.priority)}>
                          {item.priority}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {getCategoryIcon(item.category)}
                          <span className="ml-1">{item.category}</span>
                        </Badge>
                      </div>
                      
                      <p className="text-gray-400 mb-3">{item.description}</p>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(item.status)}
                          <span className="capitalize">{item.status.replace('-', ' ')}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <TrendingUp className="w-4 h-4" />
                          <span>Impact: {item.estimatedImpact}%</span>
                        </div>
                        {item.dueDate && (
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>Due: {item.dueDate}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onUpdateItem(item.id, { 
                        status: item.status === 'in-progress' ? 'pending' : 'in-progress' 
                      })}
                      className="border-gray-600 hover:bg-gray-700"
                    >
                      {item.status === 'in-progress' ? 'Pause' : 'Start'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteItem(item.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {completedItems.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-white mb-4">
            Completed Actions ({completedItems.length})
          </h3>
          <div className="space-y-2">
            {completedItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center space-x-3 p-3 rounded-lg opacity-60" style={{ backgroundColor: '#000000' }}
              >
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="text-gray-400 line-through">{item.title}</span>
                <Badge variant="outline" className="text-xs">
                  {item.category}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
