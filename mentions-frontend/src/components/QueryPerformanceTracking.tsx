import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, Target, Zap, BarChart3, PieChart as PieChartIcon, Activity, AlertCircle, CheckCircle, Clock, Users } from 'lucide-react';
import { API_BASE_URL } from '../config/constants';

interface PerformanceMetrics {
  prompt_id: string;
  timeframe_days: number;
  total_executions: number;
  successful_executions: number;
  failed_executions: number;
  success_rate_percentage: number;
  average_execution_time_ms: number;
  average_mentions_found: number;
  average_citations_found: number;
  average_quality_score: number;
  performance_score: number;
  mention_frequency_trend: number[];
  last_calculated_at: string;
}

interface CompetitiveData {
  prompt_id: string;
  brand_mentions: number;
  competitor_mentions: { [key: string]: number };
  market_share_percentage: number;
  competitive_advantage_score: number;
  trending_topics: string[];
  opportunity_keywords: string[];
}

interface PerformanceTrend {
  date: string;
  executions_count: number;
  mentions_found: number;
  quality_score: number;
  execution_time_ms: number;
  success_rate: number;
}

interface TopPrompt {
  prompt_id: string;
  title: string;
  performance_score: number;
  total_executions: number;
  success_rate: number;
  average_mentions: number;
}

const QueryPerformanceTracking: React.FC = () => {
  const [selectedPrompt, setSelectedPrompt] = useState<string>('');
  const [timeframeDays, setTimeframeDays] = useState<number>(30);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
  const [competitiveData, setCompetitiveData] = useState<CompetitiveData | null>(null);
  const [performanceTrends, setPerformanceTrends] = useState<PerformanceTrend[]>([]);
  const [topPrompts, setTopPrompts] = useState<TopPrompt[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const fetchPerformanceMetrics = async (promptId: string) => {
    if (!promptId) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/prompt-performance/metrics/${promptId}?timeframe_days=${timeframeDays}`);
      const data = await response.json();
      
      if (data.success) {
        setPerformanceMetrics(data.data);
      } else {
        setError('Failed to fetch performance metrics');
      }
    } catch (err) {
      setError('Error fetching performance metrics');
      console.error('Performance metrics error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompetitiveData = async (promptId: string) => {
    if (!promptId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/prompt-performance/competitive-benchmarking/${promptId}?brand_name=Tesla&competitors=Ford&competitors=GM&competitors=BMW`);
      const data = await response.json();
      
      if (data.success) {
        setCompetitiveData(data.data);
      }
    } catch (err) {
      console.error('Competitive data error:', err);
    }
  };

  const fetchPerformanceTrends = async (promptId: string) => {
    if (!promptId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/prompt-performance/trends/${promptId}?timeframe_days=${timeframeDays}`);
      const data = await response.json();
      
      if (data.success) {
        setPerformanceTrends(data.data.trends);
      }
    } catch (err) {
      console.error('Performance trends error:', err);
    }
  };

  const fetchTopPrompts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/prompt-performance/top-performers/workspace_123?limit=10`);
      const data = await response.json();
      
      if (data.success) {
        setTopPrompts(data.data.top_prompts);
      }
    } catch (err) {
      console.error('Top prompts error:', err);
    }
  };

  const fetchInsights = async (promptId: string) => {
    if (!promptId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/prompt-performance/insights/${promptId}?timeframe_days=${timeframeDays}`);
      const data = await response.json();
      
      if (data.success) {
        setInsights(data.data.insights);
      }
    } catch (err) {
      console.error('Insights error:', err);
    }
  };

  const fetchRecommendations = async (promptId: string) => {
    if (!promptId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/prompt-performance/recommendations/${promptId}?brand_name=Tesla&competitors=Ford&competitors=GM&competitors=BMW&timeframe_days=${timeframeDays}`);
      const data = await response.json();
      
      if (data.success) {
        setRecommendations(data.data.recommendations);
      }
    } catch (err) {
      console.error('Recommendations error:', err);
    }
  };

  useEffect(() => {
    fetchTopPrompts();
  }, []);

  useEffect(() => {
    if (selectedPrompt) {
      fetchPerformanceMetrics(selectedPrompt);
      fetchCompetitiveData(selectedPrompt);
      fetchPerformanceTrends(selectedPrompt);
      fetchInsights(selectedPrompt);
      fetchRecommendations(selectedPrompt);
    }
  }, [selectedPrompt, timeframeDays]);


  const getPerformanceBadge = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800 dark:bg-green-800/20 dark:text-green-400';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800/20 dark:text-yellow-400';
    return 'bg-red-100 text-red-800 dark:bg-red-800/20 dark:text-red-400';
  };

  const competitorChartData = competitiveData ? 
    Object.entries(competitiveData.competitor_mentions).map(([name, mentions]) => ({
      name,
      mentions,
      share: ((mentions / (competitiveData.brand_mentions + Object.values(competitiveData.competitor_mentions).reduce((a, b) => a + b, 0))) * 100).toFixed(1)
    })) : [];


  return (
    <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
      <div className="flex flex-col space-y-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Query Performance Tracking
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Monitor and optimize prompt performance with real-time analytics
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Select value={selectedPrompt} onValueChange={setSelectedPrompt}>
            <SelectTrigger className="w-full sm:w-64 bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
              <SelectValue placeholder="Select a prompt to analyze" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              {topPrompts.map((prompt) => (
                <SelectItem key={prompt.prompt_id} value={prompt.prompt_id}>
                  {prompt.title} (Score: {prompt.performance_score.toFixed(1)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={timeframeDays.toString()} onValueChange={(value) => setTimeframeDays(parseInt(value))}>
            <SelectTrigger className="w-full sm:w-32 bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <SelectItem value="7">7 days</SelectItem>
              <SelectItem value="30">30 days</SelectItem>
              <SelectItem value="90">90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && (
        <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {loading && (
        <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900 dark:border-white"></div>
              <p className="text-gray-600 dark:text-gray-400">Loading performance data...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {performanceMetrics && !loading && (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-800">
            <TabsTrigger 
              value="overview"
              className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="trends"
              className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
            >
              Trends
            </TabsTrigger>
            <TabsTrigger 
              value="competitive"
              className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
            >
              Competitive
            </TabsTrigger>
            <TabsTrigger 
              value="insights"
              className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
            >
              Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Performance Score</CardTitle>
                  <Target className="h-4 w-4 text-gray-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {performanceMetrics.performance_score.toFixed(1)}
                  </div>
                  <Badge className={`mt-1 ${getPerformanceBadge(performanceMetrics.performance_score)}`}>
                    {performanceMetrics.performance_score >= 80 ? 'Excellent' : 
                     performanceMetrics.performance_score >= 60 ? 'Good' : 'Needs Improvement'}
                  </Badge>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Success Rate</CardTitle>
                  <CheckCircle className="h-4 w-4 text-gray-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {performanceMetrics.success_rate_percentage.toFixed(1)}%
                  </div>
                  <Progress 
                    value={performanceMetrics.success_rate_percentage} 
                    className="mt-2 h-2 bg-gray-200 dark:bg-gray-700"
                  />
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Execution Time</CardTitle>
                  <Clock className="h-4 w-4 text-gray-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {(performanceMetrics.average_execution_time_ms / 1000).toFixed(1)}s
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {performanceMetrics.total_executions} executions
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Mentions Found</CardTitle>
                  <Activity className="h-4 w-4 text-gray-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {performanceMetrics.average_mentions_found.toFixed(1)}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {performanceMetrics.average_citations_found.toFixed(1)} citations avg
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Mention Frequency Trend</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Daily mention detection over the last {timeframeDays} days
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceMetrics.mention_frequency_trend.map((value, index) => ({
                    day: index + 1,
                    mentions: value
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="day" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '6px',
                        color: '#F9FAFB'
                      }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="mentions" 
                      stroke="#3B82F6" 
                      strokeWidth={2}
                      dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            {performanceTrends.length > 0 && (
              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">Performance Trends</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Historical performance metrics over time
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={performanceTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '6px',
                          color: '#F9FAFB'
                        }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="mentions_found" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        name="Mentions Found"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="quality_score" 
                        stroke="#F59E0B" 
                        strokeWidth={2}
                        name="Quality Score"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="success_rate" 
                        stroke="#3B82F6" 
                        strokeWidth={2}
                        name="Success Rate"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="competitive" className="space-y-6">
            {competitiveData && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Market Share</CardTitle>
                      <PieChartIcon className="h-4 w-4 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {competitiveData.market_share_percentage.toFixed(1)}%
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {competitiveData.brand_mentions} brand mentions
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Competitive Advantage</CardTitle>
                      <TrendingUp className="h-4 w-4 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {competitiveData.competitive_advantage_score.toFixed(1)}%
                      </div>
                      <Badge className={`mt-1 ${competitiveData.competitive_advantage_score > 0 ? 'bg-green-100 text-green-800 dark:bg-green-800/20 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-800/20 dark:text-red-400'}`}>
                        {competitiveData.competitive_advantage_score > 0 ? 'Leading' : 'Behind'}
                      </Badge>
                    </CardContent>
                  </Card>

                  <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Competitors</CardTitle>
                      <Users className="h-4 w-4 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {Object.keys(competitiveData.competitor_mentions).length}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Active competitors
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-gray-900 dark:text-white">Competitor Mentions</CardTitle>
                      <CardDescription className="text-gray-600 dark:text-gray-400">
                        Mention distribution across competitors
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={competitorChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                          <XAxis dataKey="name" stroke="#9CA3AF" />
                          <YAxis stroke="#9CA3AF" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#1F2937', 
                              border: '1px solid #374151',
                              borderRadius: '6px',
                              color: '#F9FAFB'
                            }} 
                          />
                          <Bar dataKey="mentions" fill="#3B82F6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-gray-900 dark:text-white">Trending Topics</CardTitle>
                      <CardDescription className="text-gray-600 dark:text-gray-400">
                        Key topics driving brand mentions
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {competitiveData.trending_topics.map((topic, index) => (
                          <Badge key={index} variant="outline" className="mr-2 mb-2 bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-4">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Opportunity Keywords</h4>
                        <div className="space-y-2">
                          {competitiveData.opportunity_keywords.map((keyword, index) => (
                            <Badge key={index} variant="outline" className="mr-2 mb-2 bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white flex items-center">
                    <Zap className="h-5 w-5 mr-2 text-blue-500" />
                    Performance Insights
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    AI-powered analysis of prompt performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {insights.map((insight, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{index + 1}</span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{insight}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white flex items-center">
                    <Target className="h-5 w-5 mr-2 text-green-500" />
                    Optimization Recommendations
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Actionable suggestions to improve performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recommendations.map((recommendation, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex-shrink-0 w-6 h-6 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-green-600 dark:text-green-400">{index + 1}</span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{recommendation}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}

      {!selectedPrompt && !loading && (
        <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
          <CardContent className="p-12 text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Select a Prompt to Analyze
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Choose a prompt from the dropdown above to view detailed performance metrics, competitive analysis, and optimization insights.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default QueryPerformanceTracking;
