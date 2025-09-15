import { TimeSeriesData, CompetitorData, CitationData, AnalyticsMetrics } from '../types/analytics.types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const analyticsApi = {
  getTimeSeriesData: async (workspaceId: string, dateRange: string): Promise<TimeSeriesData[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/time-series/${workspaceId}?range=${dateRange}`)
    if (!response.ok) throw new Error('Failed to fetch time series data')
    return response.json()
  },

  getCompetitorData: async (workspaceId: string): Promise<CompetitorData[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/competitive/${workspaceId}`)
    if (!response.ok) throw new Error('Failed to fetch competitor data')
    return response.json()
  },

  getCitationData: async (workspaceId: string): Promise<CitationData[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/citations/${workspaceId}`)
    if (!response.ok) throw new Error('Failed to fetch citation data')
    return response.json()
  },

  getAnalyticsMetrics: async (workspaceId: string): Promise<AnalyticsMetrics> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/dashboard/${workspaceId}`)
    if (!response.ok) throw new Error('Failed to fetch analytics metrics')
    return response.json()
  }
}
