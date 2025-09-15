export interface TimeSeriesData {
  timestamp: string
  mentions: number
  sentiment: number
  visibility: number
  model: string
}

export interface CompetitorData {
  name: string
  mentions: number
  sentiment: number
  marketShare: number
  trend: 'up' | 'down' | 'stable'
}

export interface CitationData {
  id: string
  source: string
  content: string
  sentiment: 'positive' | 'negative' | 'neutral'
  timestamp: string
  aiModel: string
}

export interface AnalyticsMetrics {
  totalMentions: number
  sentimentScore: number
  visibilityScore: number
  averagePosition: number
  competitorComparison: CompetitorData[]
  timeSeriesData: TimeSeriesData[]
}
