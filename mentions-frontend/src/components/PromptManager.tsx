import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Plus, Edit, Trash2, Play, Copy, Lightbulb, Search, BarChart3, TrendingUp } from 'lucide-react'
import QueryPerformanceTracking from './QueryPerformanceTracking'
import { API_BASE_URL } from '../config/constants'

interface Prompt {
  id: string
  title: string
  content: string
  category: string
  status: string
  brand_id?: string
  workspace_id: string
  tags: string[]
  expected_mentions: string[]
  target_competitors: string[]
  created_at: string
  updated_at: string
  effectiveness_score?: number
  execution_count: number
  last_executed_at?: string
}

interface PromptExecution {
  id: string
  prompt_id: string
  ai_model: string
  status: string
  started_at: string
  completed_at?: string
  execution_time_ms?: number
  response_text: string
  mentions_found: string[]
  citations_found: string[]
  sentiment_score?: number
  quality_score?: number
  error_message?: string
}

interface ExecutionResult {
  status: 'running' | 'completed' | 'error'
  timestamp: string
  startTime?: number
  executionTime?: number
  error?: string
  progress?: string
  result?: {
    total_executions: number
    successful_executions: number
    executions: Array<{
      ai_model: string
      status: string
      quality_score?: number
      sentiment_score?: number
      mentions_found?: string[]
      citations_found?: string[]
      response_text?: string
    }>
  }
}

const CATEGORIES = [
  'brand_awareness',
  'competitor_analysis',
  'product_comparison',
  'industry_insights',
  'customer_sentiment',
  'market_research'
]

export const PromptManager: React.FC = () => {
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [executions, setExecutions] = useState<PromptExecution[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [isCreating, setIsCreating] = useState(false)
  const [newPrompt, setNewPrompt] = useState({
    title: '',
    content: '',
    category: 'brand_awareness',
    tags: '',
    expected_mentions: '',
    target_competitors: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [executingPrompts, setExecutingPrompts] = useState<Set<string>>(new Set())
  const [executionResults, setExecutionResults] = useState<Map<string, ExecutionResult>>(new Map())

  const createPrompt = async (promptData: {
    title: string;
    content: string;
    category: string;
    tags: string;
    expected_mentions: string;
    target_competitors: string;
  }) => {
    try {
      setIsLoading(true)
      const response = await fetch(`${API_BASE_URL}/api/prompts/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...promptData,
          workspace_id: 'default',
          tags: promptData.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
          expected_mentions: promptData.expected_mentions.split(',').map((m: string) => m.trim()).filter(Boolean),
          target_competitors: promptData.target_competitors.split(',').map((c: string) => c.trim()).filter(Boolean)
        })
      })
      if (response.ok) {
        await loadPrompts()
        setNewPrompt({
          title: '',
          content: '',
          category: 'brand_awareness',
          tags: '',
          expected_mentions: '',
          target_competitors: ''
        })
        setIsCreating(false)
      }
    } catch (error) {
      console.error('Error creating prompt:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const deletePrompt = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/prompts/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        await loadPrompts()
      }
    } catch (error) {
      console.error('Error deleting prompt:', error)
    }
  }

  const runPrompt = async (id: string, models: string[], brandName: string) => {
    try {
      setExecutingPrompts(prev => new Set(prev).add(id))
      
      setExecutionResults(prev => new Map(prev).set(id, { 
        status: 'running', 
        startTime: Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        progress: '🚀 Initializing prompt execution...'
      }))
      
      setTimeout(() => {
        setExecutionResults(prev => new Map(prev).set(id, {
          ...prev.get(id)!,
          progress: `🤖 Connecting to AI models (${models.join(', ')})...`
        }))
      }, 300)
      
      setTimeout(() => {
        setExecutionResults(prev => new Map(prev).set(id, {
          ...prev.get(id)!,
          progress: '📝 Sending prompt to AI services...'
        }))
      }, 600)
      
      const response = await fetch(`${API_BASE_URL}/api/prompts/${id}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ models, brand_name: brandName })
      })
      
      // Update progress: Processing responses
      setExecutionResults(prev => new Map(prev).set(id, {
        ...prev.get(id)!,
        progress: '⚡ Processing AI responses and analyzing mentions...'
      }))
      
      if (response.ok) {
        const result = await response.json()
        const executionTime = Date.now() - (executionResults.get(id)?.startTime || Date.now())
        
        setExecutionResults(prev => new Map(prev).set(id, {
          status: 'completed',
          result,
          executionTime,
          timestamp: new Date().toLocaleTimeString(),
          progress: `✅ Analysis complete! Found ${result.total_executions || 0} responses across ${result.successful_executions || 0} models in ${executionTime}ms`
        }))
        
        await loadPrompts()
        await loadExecutions()
      } else {
        setExecutionResults(prev => new Map(prev).set(id, {
          status: 'error',
          error: 'Execution failed',
          timestamp: new Date().toLocaleTimeString(),
          progress: '❌ Execution failed - please check your API keys and try again'
        }))
      }
    } catch (error) {
      console.error('Error running prompt:', error)
      setExecutionResults(prev => new Map(prev).set(id, {
        status: 'error',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toLocaleTimeString(),
        progress: `❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`
      }))
    } finally {
      setExecutingPrompts(prev => {
        const newSet = new Set(prev)
        newSet.delete(id)
        return newSet
      })
    }
  }

  const loadPrompts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/prompts/`)
      if (response.ok) {
        const data = await response.json()
        setPrompts(data.prompts || [])
      }
    } catch (error) {
      console.error('Error loading prompts:', error)
    }
  }

  const loadExecutions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/prompts/executions`)
      if (response.ok) {
        const data = await response.json()
        setExecutions(data.executions || [])
      }
    } catch (error) {
      console.error('Error loading executions:', error)
    }
  }

  useEffect(() => {
    loadPrompts()
    loadExecutions()
  }, [])

  const handleCreatePrompt = () => {
    if (newPrompt.title && newPrompt.content) {
      createPrompt(newPrompt)
    }
  }

  const copyPrompt = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const filteredPrompts = prompts.filter(prompt => {
    const matchesSearch = prompt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prompt.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || prompt.category === selectedCategory
    const matchesStatus = selectedStatus === 'all' || prompt.status === selectedStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  return (
    <div className="space-y-6 text-white">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Prompt Management</h2>
          <p className="text-gray-400">Create and manage custom prompts for AI monitoring</p>
        </div>
        <Button
          onClick={() => setIsCreating(true)}
          disabled={isCreating || isLoading}
          className="bg-violet-600 hover:bg-violet-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Prompt
        </Button>
      </div>

      <Tabs defaultValue="prompts" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-gray-800/50 border border-gray-800">
          <TabsTrigger 
            value="prompts"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            <Lightbulb className="w-4 h-4 mr-2" />
            Prompts
          </TabsTrigger>
          <TabsTrigger 
            value="performance"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            Performance Tracking
          </TabsTrigger>
        </TabsList>

        <TabsContent value="prompts" className="space-y-6 mt-6">

      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search prompts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-gray-800 border-gray-700 text-white"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48 bg-gray-800 border-gray-700 text-white">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map(category => (
              <SelectItem key={category} value={category}>
                {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-32 bg-gray-800 border-gray-700 text-white">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="testing">Testing</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {!isCreating && filteredPrompts.length === 0 && prompts.length === 0 && (
        <Card className="border-dashed bg-gray-800/50 border-gray-700">
          <CardContent className="pt-6 text-center space-y-4">
            <Lightbulb className="w-12 h-12 text-gray-400 mx-auto" />
            <div>
              <h3 className="font-medium mb-2 text-white">No prompts yet</h3>
              <p className="text-gray-400 mb-4">
                Create custom prompts to monitor specific aspects of your brand
              </p>
              <div className="space-y-2">
                <p className="text-sm font-medium text-white">Create your first custom prompt to get started</p>
                <p className="text-xs text-gray-500">Custom prompts help you monitor specific aspects of your brand mentions across AI models</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isCreating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Create New Prompt</CardTitle>
              <CardDescription className="text-gray-400">
                Design a custom prompt to monitor specific brand mentions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="promptTitle" className="text-white">Prompt Title</Label>
                  <Input
                    id="promptTitle"
                    value={newPrompt.title}
                    onChange={(e) => setNewPrompt(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter prompt title"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white">Category</Label>
                  <Select
                    value={newPrompt.category}
                    onValueChange={(value) => setNewPrompt(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(category => (
                        <SelectItem key={category} value={category}>
                          {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="promptContent" className="text-white">Prompt Content</Label>
                <Textarea
                  id="promptContent"
                  value={newPrompt.content}
                  onChange={(e) => setNewPrompt(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Enter your prompt here. Use {brand} as a placeholder for your brand name."
                  rows={4}
                  className="bg-gray-700 border-gray-600 text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="tags" className="text-white">Tags (comma-separated)</Label>
                  <Input
                    id="tags"
                    value={newPrompt.tags}
                    onChange={(e) => setNewPrompt(prev => ({ ...prev, tags: e.target.value }))}
                    placeholder="tag1, tag2, tag3"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="mentions" className="text-white">Expected Mentions</Label>
                  <Input
                    id="mentions"
                    value={newPrompt.expected_mentions}
                    onChange={(e) => setNewPrompt(prev => ({ ...prev, expected_mentions: e.target.value }))}
                    placeholder="Tesla, Model S, Elon Musk"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="competitors" className="text-white">Target Competitors</Label>
                  <Input
                    id="competitors"
                    value={newPrompt.target_competitors}
                    onChange={(e) => setNewPrompt(prev => ({ ...prev, target_competitors: e.target.value }))}
                    placeholder="BMW, Mercedes, Audi"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreating(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreatePrompt} disabled={isLoading} className="bg-violet-600 hover:bg-violet-700">
                  {isLoading ? 'Creating...' : 'Create Prompt'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div className="grid gap-4">
        {filteredPrompts.map((prompt) => (
          <Card key={prompt.id} className="bg-gray-800/50 border-gray-700">
            <CardContent className="pt-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-medium text-white">{prompt.title}</h3>
                  <div className="flex gap-2 mt-1">
                    <Badge variant="outline" className="text-gray-300 border-gray-600">
                      {prompt.category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Badge>
                    <Badge
                      variant={prompt.status === 'active' ? 'default' : 'secondary'}
                      className={prompt.status === 'active' ? 'bg-green-600' : 'bg-gray-600'}
                    >
                      {prompt.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyPrompt(prompt.content)}
                    title="Copy prompt"
                    className="text-gray-400 hover:text-white"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => runPrompt(prompt.id, ['chatgpt'], 'Tesla')}
                    disabled={executingPrompts.has(prompt.id)}
                    title="Run prompt"
                    className="text-gray-400 hover:text-white disabled:opacity-50"
                  >
                    {executingPrompts.has(prompt.id) ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => console.log('Edit prompt:', prompt.id)}
                    title="Edit prompt"
                    className="text-gray-400 hover:text-white"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deletePrompt(prompt.id)}
                    title="Delete prompt"
                    className="text-gray-400 hover:text-white"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <p className="text-sm text-gray-400 mb-3">{prompt.content}</p>

              <div className="flex justify-between items-center">
                <div className="flex flex-wrap gap-1">
                  {prompt.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs bg-gray-700 text-gray-300">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div className="text-xs text-gray-500 flex items-center gap-2">
                  {prompt.last_executed_at && `Last used: ${new Date(prompt.last_executed_at).toLocaleDateString()}`}
                  {prompt.effectiveness_score && ` • Score: ${Math.round(prompt.effectiveness_score * 100)}%`}
                  {` • Runs: ${prompt.execution_count}`}
                  {executionResults.has(prompt.id) && (
                    <div className="flex flex-col gap-1">
                      <span className={`px-2 py-1 rounded text-xs ${
                        executionResults.get(prompt.id)?.status === 'completed' ? 'bg-green-900 text-green-300' :
                        executionResults.get(prompt.id)?.status === 'error' ? 'bg-red-900 text-red-300' :
                        'bg-blue-900 text-blue-300'
                      }`}>
                        {executionResults.get(prompt.id)?.status === 'completed' && 
                          `✓ ${executionResults.get(prompt.id)?.executionTime}ms`}
                        {executionResults.get(prompt.id)?.status === 'error' && '✗ Failed'}
                        {executionResults.get(prompt.id)?.status === 'running' && (
                          <span className="flex items-center gap-1">
                            <div className="animate-spin rounded-full h-2 w-2 border border-blue-300 border-t-transparent"></div>
                            Running
                          </span>
                        )}
                      </span>
                      {executionResults.get(prompt.id)?.progress && executionResults.get(prompt.id)?.status === 'running' && (
                        <div className="text-xs text-blue-300 font-mono bg-blue-900/20 px-2 py-1 rounded">
                          {executionResults.get(prompt.id)?.progress}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Real-time Execution Results Panel */}
      {(executionResults.size > 0 || executions.length > 0) && (
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Execution Results
              {executingPrompts.size > 0 && (
                <Badge className="bg-blue-600 text-white">
                  {executingPrompts.size} running
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="text-gray-400">
              Real-time execution progress and AI responses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {/* Real-time execution results */}
              {Array.from(executionResults.entries()).reverse().map(([promptId, result]) => {
                const prompt = prompts.find(p => p.id === promptId)
                return (
                  <div key={promptId} className="border rounded-lg p-4 bg-gray-700/30">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-white">{prompt?.title || 'Unknown Prompt'}</div>
                      <div className="text-sm text-gray-400">{result.timestamp}</div>
                    </div>
                    
                    {result.status === 'running' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-blue-400">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
                          <span className="font-medium">AI Assistant is working...</span>
                        </div>
                        {result.progress && (
                          <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-500/30 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                              </div>
                              <div className="flex-1">
                                <div className="text-sm text-blue-300 font-medium mb-1">AI Assistant</div>
                                <div className="text-sm text-gray-300 leading-relaxed">
                                  {result.progress}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {result.status === 'completed' && result.result && (
                      <div className="space-y-4">
                        {/* Completion message in chat style */}
                        <div className="bg-gradient-to-r from-green-900/30 to-emerald-900/30 border border-green-500/30 rounded-lg p-4">
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                              <span className="text-green-400 text-sm">✓</span>
                            </div>
                            <div className="flex-1">
                              <div className="text-sm text-green-300 font-medium mb-1">AI Assistant</div>
                              <div className="text-sm text-gray-300 leading-relaxed mb-2">
                                {result.progress || `Analysis complete! I've processed your prompt across ${result.result.total_executions} AI models in ${result.executionTime}ms.`}
                              </div>
                              <div className="flex gap-4 text-xs text-gray-400">
                                <span>⏱️ {result.executionTime}ms</span>
                                <span>🤖 {result.result.total_executions} models</span>
                                <span>✅ {result.result.successful_executions} successful</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* AI Response Details in chat bubbles */}
                        {result.result.executions && result.result.executions.length > 0 && (
                          <div className="space-y-3">
                            <div className="text-sm font-medium text-gray-400 px-2">AI Model Responses:</div>
                            {result.result.executions.map((exec: {ai_model: string; status: string; quality_score?: number; sentiment_score?: number; mentions_found?: string[]; citations_found?: string[]; response_text?: string}, idx: number) => (
                              <div key={idx} className="bg-gray-800/40 border border-gray-600/50 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                                    <span className="text-purple-400 text-xs font-bold">
                                      {exec.ai_model.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <Badge variant="outline" className="text-purple-300 border-purple-500">
                                        {exec.ai_model}
                                      </Badge>
                                      <span className="text-xs text-gray-400">
                                        Quality: {((exec.quality_score || 0) * 100).toFixed(0)}%
                                      </span>
                                      <span className="text-xs text-gray-400">
                                        Sentiment: {((exec.sentiment_score || 0) * 100).toFixed(0)}%
                                      </span>
                                    </div>
                                    
                                    {exec.mentions_found && exec.mentions_found.length > 0 && (
                                      <div className="mb-2">
                                        <span className="text-sm font-medium text-white">🎯 Mentions Found:</span>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                          {exec.mentions_found.map((mention, i) => (
                                            <Badge key={i} variant="secondary" className="text-xs bg-blue-900/50 text-blue-300">
                                              {mention}
                                            </Badge>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                    
                                    {exec.citations_found && exec.citations_found.length > 0 && (
                                      <div className="mb-2">
                                        <span className="text-sm font-medium text-white">🔗 Citations:</span>
                                        <span className="text-sm text-gray-300 ml-2">{exec.citations_found.length} sources found</span>
                                      </div>
                                    )}
                                    
                                    {exec.response_text && (
                                      <div className="bg-gray-900/50 rounded p-3 mt-2">
                                        <div className="text-sm text-gray-300 leading-relaxed">
                                          <span className="font-medium text-white">💬 Response:</span>
                                          <div className="mt-1 text-gray-300">
                                            {exec.response_text.length > 300 
                                              ? `${exec.response_text.substring(0, 300)}...` 
                                              : exec.response_text}
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    
                    {result.status === 'error' && (
                      <div className="text-red-400 flex items-center gap-2">
                        <span>✗ Error:</span>
                        <span>{result.error}</span>
                      </div>
                    )}
                  </div>
                )
              })}
              
              {/* Historical executions */}
              {executions.slice(0, 3).map((execution) => (
                <div key={execution.id} className="flex items-center justify-between p-3 bg-gray-700/20 rounded-lg border border-gray-600">
                  <div>
                    <p className="text-sm text-white">{execution.ai_model}</p>
                    <p className="text-xs text-gray-400">
                      {execution.mentions_found.length} mentions found
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={execution.status === 'completed' ? 'default' : execution.status === 'failed' ? 'destructive' : 'secondary'}
                      className={
                        execution.status === 'completed' ? 'bg-green-600' :
                        execution.status === 'failed' ? 'bg-red-600' : 'bg-yellow-600'
                      }
                    >
                      {execution.status}
                    </Badge>
                    {execution.execution_time_ms && (
                      <p className="text-xs text-gray-400 mt-1">
                        {execution.execution_time_ms}ms
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
        </TabsContent>

        <TabsContent value="performance" className="mt-6">
          <QueryPerformanceTracking />
        </TabsContent>
      </Tabs>
    </div>
  )
}
