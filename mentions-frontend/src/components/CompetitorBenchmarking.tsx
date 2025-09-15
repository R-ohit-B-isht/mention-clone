import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Target, Users, Lightbulb, FileText } from 'lucide-react';
import { API_BASE_URL } from '../config/constants';

interface CompetitorTrend {
  date: string;
  competitor_name: string;
  competitor_id: string;
  mention_count: number;
  share_percentage: number;
  sentiment_score: number;
  visibility_score: number;
}

interface CompetitorTrends {
  competitor_id: string;
  competitor_name: string;
  trends: CompetitorTrend[];
}

interface Gap {
  gap_type: string;
  description: string;
  opportunity_score: number;
  recommended_action: string;
  confidence: number;
}

interface CompetitorGaps {
  competitor_id: string;
  competitor_name: string;
  total_gaps: number;
  gaps: Gap[];
  overall_opportunity_score: number;
}

interface SentimentData {
  date: string;
  sentiment_score: number;
  mention_count: number;
  positive_mentions: number;
  neutral_mentions: number;
  negative_mentions: number;
}

interface CompetitorSentiment {
  competitor_id: string;
  competitor_name: string;
  current_sentiment: number;
  sentiment_change: number;
  sentiment_trend: string;
  daily_data: SentimentData[];
  summary: {
    average_sentiment: number;
    highest_sentiment: number;
    lowest_sentiment: number;
    volatility: number;
  };
}

interface Recommendation {
  priority: string;
  category: string;
  recommendation: string;
  expected_outcome: string;
  timeline: string;
  resources_needed: string[];
}

interface CompetitiveReport {
  report_id: string;
  brand_id: string;
  workspace_id: string;
  report_type: string;
  generated_at: string;
  executive_summary: {
    total_competitors: number;
    total_market_mentions: number;
    average_competitor_sentiment: number;
    market_position: string;
    key_insights: string[];
  };
  actionable_recommendations: Recommendation[];
}

const CompetitorBenchmarking: React.FC = () => {
  const [trends, setTrends] = useState<CompetitorTrends[]>([]);
  const [gaps, setGaps] = useState<CompetitorGaps[]>([]);
  const [sentiment, setSentiment] = useState<CompetitorSentiment[]>([]);
  const [report, setReport] = useState<CompetitiveReport | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('90');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('trends');

  const currentBrandId = '84c8a436-48a3-4d98-8227-10f7e824a555';
  const currentWorkspaceId = 'a030f330-875c-4461-8e90-ffc1307e599e';

  const fetchCompetitiveData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('CompetitorBenchmarking: Starting API calls...');
      console.log('CompetitorBenchmarking: Brand ID:', currentBrandId);
      console.log('CompetitorBenchmarking: Workspace ID:', currentWorkspaceId);
      
      const [trendsResponse, gapsResponse, sentimentResponse, reportResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/competitive/trends/${currentBrandId}?workspace_id=${currentWorkspaceId}&days=${selectedTimeframe}`),
        fetch(`${API_BASE_URL}/api/competitive/gaps/${currentBrandId}?workspace_id=${currentWorkspaceId}&accuracy_threshold=0.8`),
        fetch(`${API_BASE_URL}/api/competitive/sentiment/${currentBrandId}?workspace_id=${currentWorkspaceId}&days=30`),
        fetch(`${API_BASE_URL}/api/competitive/reports/${currentBrandId}?workspace_id=${currentWorkspaceId}&report_type=comprehensive`)
      ]);

      console.log('CompetitorBenchmarking: API responses:', {
        trends: trendsResponse.status,
        gaps: gapsResponse.status,
        sentiment: sentimentResponse.status,
        reports: reportResponse.status
      });

      if (trendsResponse.ok) {
        const trendsData = await trendsResponse.json();
        console.log('CompetitorBenchmarking: Trends data:', trendsData);
        setTrends(trendsData.data.competitor_trends || []);
      }

      if (gapsResponse.ok) {
        const gapsData = await gapsResponse.json();
        console.log('CompetitorBenchmarking: Gaps data:', gapsData);
        setGaps(gapsData.data.gap_analysis?.gaps || []);
      }

      if (sentimentResponse.ok) {
        const sentimentData = await sentimentResponse.json();
        console.log('CompetitorBenchmarking: Sentiment data:', sentimentData);
        setSentiment(sentimentData.data.sentiment_analysis?.competitors || []);
      }

      if (reportResponse.ok) {
        const reportData = await reportResponse.json();
        console.log('CompetitorBenchmarking: Report data:', reportData);
        setReport(reportData.data);
      }

    } catch (err) {
      setError('Failed to fetch competitive benchmarking data');
      console.error('Competitive benchmarking fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompetitiveData();
  }, [selectedTimeframe]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'declining': return <TrendingDown className="h-4 w-4 text-red-500" />;
      default: return <Target className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high': return 'bg-red-600';
      case 'medium': return 'bg-yellow-600';
      case 'low': return 'bg-green-600';
      default: return 'bg-gray-600';
    }
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00'];

  if (loading) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[...Array(3)].map((_, i) => (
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
            Competitor Benchmarking
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Advanced competitive analysis with trend tracking and gap identification
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-32 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <SelectItem value="30">30 Days</SelectItem>
              <SelectItem value="90">90 Days</SelectItem>
              <SelectItem value="180">180 Days</SelectItem>
              <SelectItem value="365">1 Year</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            onClick={fetchCompetitiveData}
            disabled={loading}
            className="bg-violet-600 hover:bg-violet-700 text-white"
          >
            Refresh Analysis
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

      {report && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Competitors
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {report.executive_summary.total_competitors}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Active in market
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Market Mentions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {report.executive_summary.total_market_mentions}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Total competitor mentions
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
                <Badge className="bg-blue-600 text-white">
                  <Users className="h-4 w-4 mr-1" />
                  {report.executive_summary.market_position}
                </Badge>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Avg sentiment: {(report.executive_summary.average_competitor_sentiment || 0).toFixed(1)}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
          <TabsTrigger 
            value="trends"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            Trends
          </TabsTrigger>
          <TabsTrigger 
            value="gaps"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            Gaps
          </TabsTrigger>
          <TabsTrigger 
            value="sentiment"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            Sentiment
          </TabsTrigger>
          <TabsTrigger 
            value="reports"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30"
          >
            Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          {trends.length > 0 && (
            <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Competitor Trend Analysis</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Historical performance tracking over {selectedTimeframe} days
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={trends[0]?.trends || []}>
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
                    {trends.map((competitor, index) => (
                      <Line 
                        key={competitor.competitor_id}
                        type="monotone" 
                        dataKey="mention_count" 
                        stroke={COLORS[index % COLORS.length]} 
                        strokeWidth={2}
                        name={competitor.competitor_name}
                        data={competitor.trends}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="gaps" className="space-y-4">
          {gaps.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {gaps.map((competitor) => (
                <Card key={competitor.competitor_id} className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      {competitor.competitor_name}
                    </CardTitle>
                    <CardDescription className="text-gray-600 dark:text-gray-400">
                      {competitor.total_gaps} opportunities identified
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Opportunity Score</span>
                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                          {(competitor.overall_opportunity_score || 0).toFixed(1)}
                        </span>
                      </div>
                      <Progress value={competitor.overall_opportunity_score} className="h-2" />
                      
                      <div className="space-y-2">
                        {(competitor.gaps || []).slice(0, 3).map((gap, index) => (
                          <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <Badge variant="secondary" className="text-xs">
                                {gap.gap_type.replace('_', ' ')}
                              </Badge>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {(gap.confidence * 100).toFixed(0)}% confidence
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                              {gap.description}
                            </p>
                            <p className="text-xs text-violet-600 dark:text-violet-400">
                              {gap.recommended_action}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="sentiment" className="space-y-4">
          {sentiment.length > 0 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {sentiment.map((competitor) => (
                  <Card key={competitor.competitor_id} className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {competitor.competitor_name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2 mb-2">
                        {getTrendIcon(competitor.sentiment_trend)}
                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                          {(competitor.current_sentiment || 0).toFixed(1)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {(competitor.sentiment_change || 0) > 0 ? '+' : ''}{(competitor.sentiment_change || 0).toFixed(1)} change
                      </div>
                      <Progress value={competitor.current_sentiment} className="mt-2 h-2" />
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">Sentiment Trends</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    30-day sentiment tracking across competitors
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={sentiment[0]?.daily_data || []}>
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
                      {sentiment.map((competitor, index) => (
                        <Line 
                          key={competitor.competitor_id}
                          type="monotone" 
                          dataKey="sentiment_score" 
                          stroke={COLORS[index % COLORS.length]} 
                          strokeWidth={2}
                          name={competitor.competitor_name}
                          data={competitor.daily_data}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          {report && (
            <div className="space-y-6">
              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Executive Summary
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Generated on {new Date(report.generated_at).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(report.executive_summary.key_insights || []).map((insight, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <Lightbulb className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                        <p className="text-sm text-blue-800 dark:text-blue-200">{insight}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">Actionable Recommendations</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Strategic actions to improve competitive position
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(report.actionable_recommendations || []).map((rec, index) => (
                      <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <Badge className={`${getPriorityColor(rec.priority)} text-white`}>
                            {rec.priority} priority
                          </Badge>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {rec.timeline}
                          </span>
                        </div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                          {rec.recommendation}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          Expected outcome: {rec.expected_outcome}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {(rec.resources_needed || []).map((resource, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {resource}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CompetitorBenchmarking;
