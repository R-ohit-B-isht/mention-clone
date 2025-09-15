import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Users, Target, Award, AlertTriangle } from 'lucide-react';
import { API_BASE_URL } from '../config/constants';

interface ShareOfVoiceMetrics {
  brand_id: string;
  workspace_id: string;
  timeframe: string;
  total_mentions: number;
  brand_mentions: number;
  competitor_mentions: number;
  share_percentage: number;
  market_position: string;
  visibility_score: number;
  context_breakdown: Record<string, number>;
  trending_topics: string[];
  ai_model_breakdown: Record<string, number>;
  calculated_at: string;
  confidence_score: number;
}

interface CompetitorData {
  competitor_name: string;
  competitor_id: string;
  mention_count: number;
  share_percentage: number;
  growth_rate: number;
  key_topics: string[];
  sentiment_score: number;
}

interface ShareOfVoiceAnalysis {
  id: string;
  brand_id: string;
  workspace_id: string;
  timeframe: string;
  analysis_date: string;
  total_market_mentions: number;
  brand_share_percentage: number;
  market_position: string;
  competitor_data: CompetitorData[];
  key_insights: string[];
  growth_opportunities: string[];
  threat_analysis: string[];
  recommended_actions: string[];
  confidence_score: number;
}

interface TrendData {
  date: string;
  share_percentage: number;
  mentions: number;
  visibility_score: number;
}

const ShareOfVoiceTracker: React.FC = () => {
  const [metrics, setMetrics] = useState<ShareOfVoiceMetrics | null>(null);
  const [analysis, setAnalysis] = useState<ShareOfVoiceAnalysis | null>(null);
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('weekly');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentBrandId = '84c8a436-48a3-4d98-8227-10f7e824a555';
  const currentWorkspaceId = 'a030f330-875c-4461-8e90-ffc1307e599e';

  const fetchShareOfVoiceData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [metricsResponse, analysisResponse, trendsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/share-of-voice/metrics/${currentBrandId}?workspace_id=${currentWorkspaceId}&timeframe=${selectedTimeframe}`),
        fetch(`${API_BASE_URL}/api/share-of-voice/analysis/${currentBrandId}?workspace_id=${currentWorkspaceId}&timeframe=${selectedTimeframe}`),
        fetch(`${API_BASE_URL}/api/share-of-voice/trends/${currentBrandId}?workspace_id=${currentWorkspaceId}&days=30`)
      ]);

      if (metricsResponse.ok) {
        const metricsData = await metricsResponse.json();
        setMetrics(metricsData.data);
      }

      if (analysisResponse.ok) {
        const analysisData = await analysisResponse.json();
        setAnalysis(analysisData.data);
      }

      if (trendsResponse.ok) {
        const trendsData = await trendsResponse.json();
        setTrends(trendsData.data.trends);
      }

    } catch (err) {
      setError('Failed to fetch share of voice data');
      console.error('Share of voice fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShareOfVoiceData();
  }, [selectedTimeframe]);

  const getMarketPositionColor = (position: string | null | undefined) => {
    if (!position || typeof position !== 'string') return 'bg-gray-600';
    switch (position.toLowerCase()) {
      case 'leader': return 'bg-green-600';
      case 'challenger': return 'bg-blue-600';
      case 'follower': return 'bg-yellow-600';
      case 'niche': return 'bg-purple-600';
      default: return 'bg-gray-600';
    }
  };

  const getMarketPositionIcon = (position: string | null | undefined) => {
    if (!position || typeof position !== 'string') return <AlertTriangle className="h-4 w-4" />;
    switch (position.toLowerCase()) {
      case 'leader': return <Award className="h-4 w-4" />;
      case 'challenger': return <TrendingUp className="h-4 w-4" />;
      case 'follower': return <Users className="h-4 w-4" />;
      case 'niche': return <Target className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00'];

  if (loading) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-800 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Share of Voice Tracker
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Monitor your brand's market presence and competitive positioning
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-32 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            onClick={fetchShareOfVoiceData}
            disabled={loading}
            className="bg-violet-600 hover:bg-violet-700 text-white"
          >
            Refresh Data
          </Button>
        </div>
      </div>

      {error && (
        <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
          <CardContent className="pt-6">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </CardContent>
        </Card>
      )}

      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Share of Voice
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {metrics.share_percentage.toFixed(1)}%
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {metrics.brand_mentions} of {metrics.total_mentions} mentions
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Market Position
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Badge className={`${getMarketPositionColor(metrics.market_position)} text-white`}>
                  {getMarketPositionIcon(metrics.market_position)}
                  {metrics.market_position || 'Unknown'}
                </Badge>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Confidence: {metrics.confidence_score.toFixed(1)}%
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Visibility Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {metrics.visibility_score.toFixed(1)}
              </div>
              <Progress 
                value={metrics.visibility_score} 
                className="mt-2 h-2"
              />
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Mentions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {metrics.total_mentions}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {selectedTimeframe} period
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
          <TabsTrigger 
            value="overview"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger 
            value="trends"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            Trends
          </TabsTrigger>
          <TabsTrigger 
            value="competitors"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            Competitors
          </TabsTrigger>
          <TabsTrigger 
            value="insights"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {metrics && (
              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">Context Breakdown</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Where your brand is mentioned
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(metrics.context_breakdown).map(([context, count]) => (
                      <div key={context} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                          {context.replace('_', ' ')}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="bg-violet-600 h-2 rounded-full" 
                              style={{ width: `${(count / metrics.total_mentions) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-900 dark:text-white w-8">
                            {count}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {metrics && (
              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">AI Model Distribution</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Mentions across AI platforms
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={Object.entries(metrics.ai_model_breakdown).map(([model, count]) => ({
                          name: model,
                          value: count
                        }))}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {Object.entries(metrics.ai_model_breakdown).map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>

          {metrics && metrics.trending_topics.length > 0 && (
            <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Trending Topics</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Key topics driving brand mentions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {metrics.trending_topics.map((topic, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary"
                      className="bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800"
                    >
                      {topic}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          {trends.length > 0 && (
            <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Share of Voice Trends</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  30-day trend analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#9CA3AF"
                      tickFormatter={(value) => new Date(value).toLocaleDateString()}
                    />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                      labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="share_percentage" 
                      stroke="#8B5CF6" 
                      strokeWidth={2}
                      name="Share %"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="visibility_score" 
                      stroke="#10B981" 
                      strokeWidth={2}
                      name="Visibility Score"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="competitors" className="space-y-4">
          {analysis && analysis.competitor_data.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">Competitor Share</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Market share distribution
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={analysis.competitor_data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="competitor_name" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="share_percentage" fill="#8B5CF6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">Competitor Details</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Detailed competitor analysis
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.competitor_data.map((competitor, index) => (
                      <div key={index} className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {competitor.competitor_name}
                          </h4>
                          <Badge 
                            variant={competitor.growth_rate > 0 ? "default" : "destructive"}
                            className={competitor.growth_rate > 0 ? "bg-green-600" : "bg-red-600"}
                          >
                            {competitor.growth_rate > 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                            {competitor.growth_rate.toFixed(1)}%
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          <p>Share: {competitor.share_percentage.toFixed(1)}% ({competitor.mention_count} mentions)</p>
                          <p>Sentiment: {competitor.sentiment_score.toFixed(2)}</p>
                        </div>
                        {competitor.key_topics.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {competitor.key_topics.slice(0, 3).map((topic, topicIndex) => (
                              <Badge 
                                key={topicIndex} 
                                variant="outline"
                                className="text-xs border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400"
                              >
                                {topic}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          {analysis && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Growth Opportunities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analysis.growth_opportunities.map((opportunity, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                        <div className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{opportunity}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    Threat Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analysis.threat_analysis.map((threat, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                        <div className="flex-shrink-0 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{threat}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800 lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-600" />
                    Recommended Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.recommended_actions.map((action, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{action}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {analysis.key_insights.length > 0 && (
                <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800 lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                      <Award className="h-5 w-5 text-purple-600" />
                      Key Insights
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {analysis.key_insights.map((insight, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                          <div className="flex-shrink-0 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                            {index + 1}
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{insight}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ShareOfVoiceTracker;
