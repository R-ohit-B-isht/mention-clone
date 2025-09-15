import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Badge } from './ui/badge'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { TrendingUp, TrendingDown, Calendar, BarChart3, Activity, Zap, Target, AlertCircle } from 'lucide-react'

interface TimeSeriesData {
  date: string
  mentions: number
  visibility_score: number
  sentiment_score: number
  position_average: number
}

interface SeasonalPattern {
  period: string
  pattern_type: 'weekly' | 'monthly' | 'quarterly'
  strength: number
  description: string
}

interface ForecastData {
  date: string
  predicted_mentions: number
  confidence_lower: number
  confidence_upper: number
  actual_mentions?: number
}

interface TrendAnalysis {
  trend_direction: 'increasing' | 'decreasing' | 'stable'
  trend_strength: number
  change_percentage: number
  significance: 'high' | 'medium' | 'low'
}

interface TimeSeriesAnalyticsProps {
  currentBrand?: {
    id: string
    name: string
    workspace_id: string
  }
}

export function TimeSeriesAnalytics({ currentBrand }: TimeSeriesAnalyticsProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d')
  const [selectedMetric, setSelectedMetric] = useState<'mentions' | 'visibility' | 'sentiment' | 'position'>('mentions')
  const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesData[]>([])
  const [seasonalPatterns, setSeasonalPatterns] = useState<SeasonalPattern[]>([])
  const [forecastData, setForecastData] = useState<ForecastData[]>([])
  const [trendAnalysis, setTrendAnalysis] = useState<TrendAnalysis | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTimeSeriesData()
  }, [timeRange, selectedMetric])

  const fetchTimeSeriesData = async () => {
    if (!currentBrand?.workspace_id || !currentBrand?.name) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const params = new URLSearchParams({
        workspace_id: currentBrand.workspace_id,
        brand_name: currentBrand.name,
        range: timeRange,
        metric: selectedMetric
      })
      
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const response = await fetch(`${API_BASE_URL}/api/analytics/time-series/time-series?${params}`)
      if (response.ok) {
        const data = await response.json()
        setTimeSeriesData(data.time_series || [])
        setSeasonalPatterns(data.seasonal_patterns || [])
        setForecastData(data.forecast || [])
        setTrendAnalysis(data.trend_analysis || null)
      }
    } catch (error) {
      console.error('Failed to fetch time series data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMetricColor = (metric: string) => {
    const colors = {
      mentions: '#8b5cf6',
      visibility: '#06b6d4',
      sentiment: '#10b981',
      position: '#f59e0b'
    }
    return colors[metric as keyof typeof colors] || '#8b5cf6'
  }

  const getMetricLabel = (metric: string) => {
    const labels = {
      mentions: 'Mentions',
      visibility: 'Visibility Score',
      sentiment: 'Sentiment Score',
      position: 'Average Position'
    }
    return labels[metric as keyof typeof labels] || 'Mentions'
  }

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'increasing':
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case 'decreasing':
        return <TrendingDown className="w-4 h-4 text-red-500" />
      default:
        return <Activity className="w-4 h-4 text-gray-500" />
    }
  }

  const getSignificanceBadge = (significance: string): "destructive" | "default" | "secondary" => {
    const variants: Record<string, "destructive" | "default" | "secondary"> = {
      high: 'destructive',
      medium: 'default',
      low: 'secondary'
    }
    return variants[significance] || 'secondary'
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Time Series Analytics</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-64 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-violet-600" />
            Time Series Analytics
          </h2>
          <p className="text-gray-600 mt-1">
            Analyze trends, patterns, and forecasts for your brand mentions
          </p>
        </div>
        <div className="flex gap-3">
          <Select value={selectedMetric} onValueChange={(value: 'mentions' | 'visibility' | 'sentiment' | 'position') => setSelectedMetric(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mentions">Mentions</SelectItem>
              <SelectItem value="visibility">Visibility Score</SelectItem>
              <SelectItem value="sentiment">Sentiment Score</SelectItem>
              <SelectItem value="position">Average Position</SelectItem>
            </SelectContent>
          </Select>
          <Select value={timeRange} onValueChange={(value: '7d' | '30d' | '90d' | '1y') => setTimeRange(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 Days</SelectItem>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="90d">90 Days</SelectItem>
              <SelectItem value="1y">1 Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {trendAnalysis && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getTrendIcon(trendAnalysis.trend_direction)}
                <div>
                  <h3 className="font-semibold">Trend Analysis</h3>
                  <p className="text-sm text-gray-600">
                    {getMetricLabel(selectedMetric)} is {trendAnalysis.trend_direction} by {Math.abs(trendAnalysis.change_percentage).toFixed(1)}%
                  </p>
                </div>
              </div>
              <Badge variant={getSignificanceBadge(trendAnalysis.significance)}>
                {trendAnalysis.significance} significance
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Historical Trends
            </CardTitle>
            <CardDescription>
              {getMetricLabel(selectedMetric)} over the last {timeRange}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value: number) => [value, getMetricLabel(selectedMetric)]}
                />
                <Line 
                  type="monotone" 
                  dataKey={selectedMetric === 'mentions' ? 'mentions' : 
                           selectedMetric === 'visibility' ? 'visibility_score' :
                           selectedMetric === 'sentiment' ? 'sentiment_score' : 'position_average'}
                  stroke={getMetricColor(selectedMetric)}
                  strokeWidth={2}
                  dot={{ fill: getMetricColor(selectedMetric), strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Forecasting
            </CardTitle>
            <CardDescription>
              Predicted {getMetricLabel(selectedMetric).toLowerCase()} with confidence bands
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <Area
                  type="monotone"
                  dataKey="confidence_upper"
                  stackId="1"
                  stroke="none"
                  fill={getMetricColor(selectedMetric)}
                  fillOpacity={0.1}
                />
                <Area
                  type="monotone"
                  dataKey="confidence_lower"
                  stackId="1"
                  stroke="none"
                  fill="white"
                  fillOpacity={1}
                />
                <Line 
                  type="monotone" 
                  dataKey="predicted_mentions"
                  stroke={getMetricColor(selectedMetric)}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
                {forecastData.some(d => d.actual_mentions) && (
                  <Line 
                    type="monotone" 
                    dataKey="actual_mentions"
                    stroke="#374151"
                    strokeWidth={2}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Seasonal Patterns
            </CardTitle>
            <CardDescription>
              Detected cyclical patterns in your data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {seasonalPatterns.length > 0 ? (
                seasonalPatterns.map((pattern, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium capitalize">{pattern.pattern_type} Pattern</h4>
                      <p className="text-sm text-gray-600">{pattern.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">Strength: {(pattern.strength * 100).toFixed(0)}%</div>
                      <div className="text-xs text-gray-500">{pattern.period}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                  <p>No significant seasonal patterns detected</p>
                  <p className="text-sm">Try analyzing a longer time period</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Key Insights
            </CardTitle>
            <CardDescription>
              AI-powered insights from your time series data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {trendAnalysis && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm">
                        Your {getMetricLabel(selectedMetric).toLowerCase()} shows a{' '}
                        <strong>{trendAnalysis.trend_direction}</strong> trend with{' '}
                        <strong>{trendAnalysis.significance}</strong> statistical significance.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {seasonalPatterns.length > 0 && (
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm">
                        Strong {seasonalPatterns[0].pattern_type} patterns detected. 
                        Consider timing your campaigns around these cycles.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {forecastData.length > 0 && (
                <div className="p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm">
                        Forecast suggests {forecastData[forecastData.length - 1]?.predicted_mentions || 0} mentions 
                        in the next period based on current trends.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}
