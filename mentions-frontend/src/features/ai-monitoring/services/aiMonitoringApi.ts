import { AIModel, AIResponse, MonitoringMetrics } from '../types/ai-monitoring.types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const aiMonitoringApi = {
  getAIModels: async (workspaceId: string): Promise<AIModel[]> => {
    const response = await fetch(`${API_BASE_URL}/api/ai-monitoring/models/${workspaceId}`)
    if (!response.ok) throw new Error('Failed to fetch AI models')
    return response.json()
  },

  getAIResponses: async (workspaceId: string, modelId?: string): Promise<AIResponse[]> => {
    const url = modelId 
      ? `${API_BASE_URL}/api/ai-monitoring/responses/${workspaceId}?model_id=${modelId}`
      : `${API_BASE_URL}/api/ai-monitoring/responses/${workspaceId}`
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch AI responses')
    return response.json()
  },

  getMonitoringMetrics: async (workspaceId: string): Promise<MonitoringMetrics> => {
    const response = await fetch(`${API_BASE_URL}/api/ai-monitoring/metrics/${workspaceId}`)
    if (!response.ok) throw new Error('Failed to fetch monitoring metrics')
    return response.json()
  },

  executePrompt: async (promptId: string, models: string[]): Promise<AIResponse[]> => {
    const response = await fetch(`${API_BASE_URL}/api/prompts/${promptId}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ models })
    })
    if (!response.ok) throw new Error('Failed to execute prompt')
    return response.json()
  }
}
