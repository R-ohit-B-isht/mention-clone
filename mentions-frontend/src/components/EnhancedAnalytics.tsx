import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  TrendingUp, 
  BarChart3, 
  Activity,
  Award,
  AlertTriangle,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Filter
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { API_BASE_URL } from '../config/constants';

interface EnhancedAnalyticsProps {
  brandId: string;
  brandName: string;
}

interface CompetitorMetric {
  name: string;
  mention_volume: number;
  market_share_estimate: string;
  growth_rate: string;
  sentiment_score: number;
  threat_level: string;
  competitive_index: number;
  statistical_significance: string;
}

interface TrendDataPoint {
  date: string;
  mentions: number;
  sentiment_score: number;
  visibility_index: number;
}

interface InsightData {
  title: string;
  insight: string;
  category: string;
  confidence: number;
  priority: string;
  impact_score: number;
  markdown_formatted: boolean;
  numerical_data?: {
    total_mentions: number;
    visibility_score: number;
    awareness_index: number;
  };
}

export const EnhancedAnalytics: React.FC<EnhancedAnalyticsProps> = ({ brandId, brandName }) => {
  const [comparativeData, setComparativeData] = useState<{
    brand_name: string;
    performance_indicators: Record<string, number>;
    competitor_metrics: CompetitorMetric[];
    trend_data: TrendDataPoint[];
    statistical_summary: Record<string, number>;
  } | null>(null);
  const [insightsData, setInsightsData] = useState<{
    insights: InsightData[];
    numerical_metrics: Record<string, number>;
    markdown_content: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');

  const loadAnalyticsData = async () => {
    setLoading(true);
    try {
      const [comparativeRes, insightsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/analytics/comparative-analysis/${brandId}`),
        fetch(`${API_BASE_URL}/api/analytics/insights/${brandId}`)
      ]);

      if (comparativeRes.ok) {
        const comparative = await comparativeRes.json();
        setComparativeData(comparative);
      }

      if (insightsRes.ok) {
        const insights = await insightsRes.json();
        setInsightsData(insights);
      }
    } catch (error) {
      console.error('Error loading enhanced analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (brandId) {
      loadAnalyticsData();
    }
  }, [brandId, selectedPeriod]);

  const renderMarkdownInsight = (insight: InsightData) => {
    const lines = insight.insight.split('\n');
    return (
      <div className="space-y-2">
        {lines.map((line, index) => {
          if (line.startsWith('**') && line.endsWith('**')) {
            return <strong key={index} className="text-white">{line.slice(2, -2)}</strong>;
          }
          if (line.startsWith('- ')) {
            return <li key={index} className="text-gray-300 ml-4">{line.slice(2)}</li>;
          }
          return <p key={index} className="text-gray-300">{line}</p>;
        })}
      </div>
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-600';
      case 'Medium': return 'bg-yellow-600';
      case 'Low': return 'bg-green-600';
      default: return 'bg-gray-600';
    }
  };

  const getThreatLevelIcon = (level: string) => {
    switch (level) {
      case 'High': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'Medium': return <Activity className="w-4 h-4 text-yellow-400" />;
      case 'Low': return <CheckCircle className="w-4 h-4 text-green-400" />;
      default: return <Activity className="w-4 h-4 text-gray-400" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map(i => (
          <Card key={i} className="bg-gray-900 border-gray-700">
            <CardContent className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-700 rounded w-1/4"></div>
                <div className="h-32 bg-gray-700 rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Period Selection */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Enhanced Analytics for {brandName}</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <select 
              value={selectedPeriod} 
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="bg-gray-800 border-gray-600 text-white rounded px-3 py-1"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
          <Button variant="outline" size="sm" className="border-violet-600 text-violet-400">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-gray-800">
          <TabsTrigger value="overview" className="data-[state=active]:bg-violet-600">Overview</TabsTrigger>
          <TabsTrigger value="competitors" className="data-[state=active]:bg-violet-600">Competitors</TabsTrigger>
          <TabsTrigger value="insights" className="data-[state=active]:bg-violet-600">Insights</TabsTrigger>
          <TabsTrigger value="trends" className="data-[state=active]:bg-violet-600">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Performance Indicators */}
          {comparativeData?.performance_indicators && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Mention Velocity</p>
                      <p className="text-2xl font-bold text-white">{comparativeData.performance_indicators.mention_velocity}</p>
                      <p className="text-xs text-gray-500">per day</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Sentiment Stability</p>
                      <p className="text-2xl font-bold text-white">{Math.round(comparativeData.performance_indicators.sentiment_stability * 100)}%</p>
                      <p className="text-xs text-gray-500">consistency</p>
                    </div>
                    <Activity className="w-8 h-8 text-blue-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Market Position</p>
                      <p className="text-lg font-bold text-white capitalize">{comparativeData.performance_indicators.market_position_trend}</p>
                      <p className="text-xs text-gray-500">trend</p>
                    </div>
                    {typeof comparativeData.performance_indicators.market_position_trend === 'number' && comparativeData.performance_indicators.market_position_trend > 0 ? 
                      <ArrowUpRight className="w-8 h-8 text-green-400" /> : 
                      <ArrowDownRight className="w-8 h-8 text-yellow-400" />
                    }
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Competitive Score</p>
                      <p className="text-2xl font-bold text-white">{comparativeData.performance_indicators.competitive_advantage_score}</p>
                      <p className="text-xs text-gray-500">out of 10</p>
                    </div>
                    <Award className="w-8 h-8 text-violet-400" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Statistical Summary */}
          {comparativeData?.statistical_summary && (
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Statistical Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-gray-400">Sample Size</p>
                    <p className="text-lg font-semibold text-white">{comparativeData.statistical_summary.sample_size}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Confidence Level</p>
                    <p className="text-lg font-semibold text-white">{comparativeData.statistical_summary.confidence_level}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Margin of Error</p>
                    <p className="text-lg font-semibold text-white">{comparativeData.statistical_summary.margin_of_error}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Data Quality</p>
                    <p className="text-lg font-semibold text-white">{comparativeData.statistical_summary.data_quality_score}/10</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="competitors" className="space-y-6">
          {/* Competitor Metrics Table */}
          {comparativeData?.competitor_metrics && (
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Competitive Landscape</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-700">
                        <th className="text-left py-3 text-gray-400">Competitor</th>
                        <th className="text-left py-3 text-gray-400">Mentions</th>
                        <th className="text-left py-3 text-gray-400">Market Share</th>
                        <th className="text-left py-3 text-gray-400">Growth</th>
                        <th className="text-left py-3 text-gray-400">Sentiment</th>
                        <th className="text-left py-3 text-gray-400">Threat Level</th>
                        <th className="text-left py-3 text-gray-400">Significance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparativeData.competitor_metrics.map((competitor: CompetitorMetric, index: number) => (
                        <tr key={index} className="border-b border-gray-800">
                          <td className="py-3 text-white font-medium">{competitor.name}</td>
                          <td className="py-3 text-gray-300">{competitor.mention_volume}</td>
                          <td className="py-3 text-gray-300">{competitor.market_share_estimate}</td>
                          <td className="py-3">
                            <span className={`${competitor.growth_rate.startsWith('-') ? 'text-red-400' : 'text-green-400'}`}>
                              {competitor.growth_rate}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center space-x-2">
                              <div className="w-12 bg-gray-700 rounded-full h-2">
                                <div 
                                  className="bg-blue-400 h-2 rounded-full" 
                                  style={{ width: `${competitor.sentiment_score * 100}%` }}
                                ></div>
                              </div>
                              <span className="text-gray-300 text-xs">{Math.round(competitor.sentiment_score * 100)}%</span>
                            </div>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center space-x-2">
                              {getThreatLevelIcon(competitor.threat_level)}
                              <span className="text-gray-300">{competitor.threat_level}</span>
                            </div>
                          </td>
                          <td className="py-3">
                            <Badge variant={competitor.statistical_significance.includes('< 0.05') ? 'default' : 'secondary'}>
                              {competitor.statistical_significance}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          {/* Enhanced Insights */}
          {insightsData?.insights && (
            <div className="space-y-4">
              {insightsData.insights.map((insight: InsightData, index: number) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-gray-900 border-gray-700">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-white text-lg">{insight.title}</CardTitle>
                        <div className="flex items-center space-x-2">
                          <Badge className={getPriorityColor(insight.priority)}>
                            {insight.priority}
                          </Badge>
                          <Badge variant="outline" className="text-gray-300">
                            {Math.round(insight.confidence * 100)}% confidence
                          </Badge>
                          <Badge variant="outline" className="text-gray-300">
                            Impact: {insight.impact_score}/10
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {insight.markdown_formatted ? 
                        renderMarkdownInsight(insight) : 
                        <p className="text-gray-300">{insight.insight}</p>
                      }
                      
                      {insight.numerical_data && (
                        <div className="mt-4 p-4 bg-gray-800 rounded-lg">
                          <h4 className="text-white font-semibold mb-2">Key Metrics</h4>
                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <p className="text-sm text-gray-400">Total Mentions</p>
                              <p className="text-lg font-bold text-white">{insight.numerical_data.total_mentions}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-400">Visibility Score</p>
                              <p className="text-lg font-bold text-white">{insight.numerical_data.visibility_score}%</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-400">Awareness Index</p>
                              <p className="text-lg font-bold text-white">{insight.numerical_data.awareness_index}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {/* Summary Statistics */}
          {insightsData?.numerical_metrics && (
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Insights Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">{insightsData.insights.filter(i => i.priority === 'high').length}</p>
                    <p className="text-sm text-gray-400">High Priority Insights</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">{Math.round((insightsData.insights.reduce((sum, i) => sum + i.confidence, 0) / insightsData.insights.length) * 100)}%</p>
                    <p className="text-sm text-gray-400">Average Confidence</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">{Math.round(insightsData.insights.reduce((sum, i) => sum + i.impact_score, 0))}</p>
                    <p className="text-sm text-gray-400">Total Impact Score</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          {/* Trend Analysis */}
          {comparativeData?.trend_data && (
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Mention Trends Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={comparativeData.trend_data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px'
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="mentions" 
                        stroke="#8B5CF6" 
                        strokeWidth={2}
                        dot={{ fill: '#8B5CF6', strokeWidth: 2 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="visibility_index" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        dot={{ fill: '#10B981', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
