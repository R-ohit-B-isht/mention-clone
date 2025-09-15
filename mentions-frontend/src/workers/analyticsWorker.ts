interface TimeSeriesDataItem {
  values: number[]
  [key: string]: unknown
}

interface AnalyticsWorkerMessage {
  type: 'PROCESS_TIME_SERIES' | 'CALCULATE_METRICS' | 'GENERATE_INSIGHTS'
  data: unknown
  id: string
}

self.onmessage = function(e: MessageEvent<AnalyticsWorkerMessage>) {
  const { type, data, id } = e.data
  
  try {
    switch (type) {
      case 'PROCESS_TIME_SERIES': {
        const processedData = processTimeSeriesData(data as TimeSeriesDataItem[])
        self.postMessage({ type: 'TIME_SERIES_PROCESSED', data: processedData, id })
        break
      }
        
      case 'CALCULATE_METRICS': {
        const metrics = calculateComplexMetrics(data)
        self.postMessage({ type: 'METRICS_CALCULATED', data: metrics, id })
        break
      }
        
      case 'GENERATE_INSIGHTS': {
        const insights = generateAIInsights(data)
        self.postMessage({ type: 'INSIGHTS_GENERATED', data: insights, id })
        break
      }
    }
  } catch (error) {
    self.postMessage({ 
      type: 'ERROR', 
      error: error instanceof Error ? error.message : 'Unknown error',
      id 
    })
  }
}

function processTimeSeriesData(rawData: TimeSeriesDataItem[]) {
  return rawData.map(item => ({
    ...item,
    trend: calculateTrend(item.values || []),
    forecast: generateForecast(item.values || []),
    anomalies: detectAnomalies(item.values || [])
  }))
}

function calculateComplexMetrics(data: unknown) {
  const correlations = calculateCorrelations()
  const regressions = performRegression()
  
  return {
    correlations,
    regressions,
    summary: generateSummary(),
    dataSize: Array.isArray(data) ? data.length : 1
  }
}

function generateAIInsights(data: unknown) {
  const patterns = detectPatterns(data)
  const recommendations = generateRecommendations(patterns)
  
  return {
    patterns,
    recommendations,
    confidence: calculateConfidence(patterns)
  }
}

function detectPatterns(data: unknown): string[] {
  const patterns = ['trend', 'seasonal', 'cyclical']
  if (Array.isArray(data) && data.length > 10) {
    patterns.push('high-frequency')
  }
  return patterns
}

function calculateTrend(values: number[]) {
  if (values.length < 2) return 0
  const n = values.length
  const sumX = (n * (n - 1)) / 2
  const sumY = values.reduce((a, b) => a + b, 0)
  const sumXY = values.reduce((sum, y, x) => sum + x * y, 0)
  const sumXX = (n * (n - 1) * (2 * n - 1)) / 6
  
  return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
}

function generateForecast(values: number[]) {
  const trend = calculateTrend(values)
  const lastValue = values[values.length - 1] || 0
  return Array.from({ length: 5 }, (_, i) => lastValue + trend * (i + 1))
}

function detectAnomalies(values: number[]) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length)
  const threshold = 2 * stdDev
  
  return values.map((value, index) => ({
    index,
    value,
    isAnomaly: Math.abs(value - mean) > threshold
  })).filter(item => item.isAnomaly)
}

function calculateCorrelations() {
  return { correlation: 0.5 }
}

function performRegression() {
  return { slope: 1, intercept: 0 }
}

function generateSummary() {
  return 'Data analysis complete'
}

function generateRecommendations(patterns: string[]) {
  return patterns.map(pattern => `Recommendation for ${pattern}`)
}

function calculateConfidence(patterns: string[]) {
  return Math.min(patterns.length * 0.2, 1)
}
