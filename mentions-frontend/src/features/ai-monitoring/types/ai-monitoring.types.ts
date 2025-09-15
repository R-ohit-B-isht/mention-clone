export interface AIModel {
  id: string
  name: string
  provider: string
  status: 'active' | 'inactive' | 'error'
  lastQuery: string
  responseTime: number
  mentions: number
  visibility: number
  trend: 'up' | 'down' | 'stable'
}

export interface AIResponse {
  id: string
  modelId: string
  prompt: string
  response: string
  mentions: string[]
  sentiment: 'positive' | 'negative' | 'neutral'
  timestamp: string
  executionTime: number
}

export interface MonitoringMetrics {
  totalQueries: number
  averageResponseTime: number
  successRate: number
  mentionRate: number
  models: AIModel[]
}
