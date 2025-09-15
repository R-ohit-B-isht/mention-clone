import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { TrendingUp, TrendingDown, BarChart3, PieChart, Target, Award } from 'lucide-react';
import { API_BASE_URL } from '../config/constants';

interface SourceDiversity {
  total_citations: number;
  unique_sources: number;
  diversity_score: number;
  source_distribution: Record<string, { count: number; percentage: number } | number>;
  domain_breakdown: Record<string, number>;
  source_types: Record<string, number>;
}

interface AuthorityAnalysis {
  total_sources: number;
  authority_scores: Record<string, number>;
  high_authority_count: number;
  medium_authority_count: number;
  low_authority_count: number;
  average_authority: number;
}

interface CTRPotential {
  total_citations: number;
  high_ctr_potential: number;
  medium_ctr_potential: number;
  low_ctr_potential: number;
  average_ctr_score: number;
  ctr_distribution?: {
    high_percentage: number;
    medium_percentage: number;
    low_percentage: number;
  };
}

interface ContextSentiment {
  total_citations: number;
  positive_sentiment: number;
  neutral_sentiment: number;
  negative_sentiment: number;
  sentiment_percentages?: {
    positive: number;
    neutral: number;
    negative: number;
  };
  context_categories: Record<string, number>;
}

interface CitationAnalyticsData {
  brand_id: string;
  workspace_id: string;
  timeframe: string;
  source_diversity: SourceDiversity;
  authority_analysis: AuthorityAnalysis;
  ctr_potential: CTRPotential;
  context_sentiment: ContextSentiment;
  summary: {
    total_citations: number;
    unique_sources: number;
    diversity_score: number;
    average_authority: number;
    average_ctr_score: number;
    positive_sentiment_percentage: number;
  };
}

interface CitationAnalyticsProps {
  brandId: string;
  workspaceId: string;
}

const CitationAnalytics: React.FC<CitationAnalyticsProps> = ({ brandId, workspaceId }) => {
  const [analyticsData, setAnalyticsData] = useState<CitationAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCitationAnalytics();
  }, [brandId, workspaceId]);

  const fetchCitationAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('CitationAnalytics: Fetching data for brandId:', brandId, 'workspaceId:', workspaceId);

      const response = await fetch(
        `${API_BASE_URL}/api/citations/analytics/${brandId}?workspace_id=${workspaceId}`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch citation analytics: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('CitationAnalytics: API response:', result);
      
      const transformedData: CitationAnalyticsData = {
        brand_id: brandId,
        workspace_id: workspaceId,
        timeframe: '30d',
        source_diversity: {
          total_citations: result.total_citations || 0,
          unique_sources: result.unique_sources || 0,
          diversity_score: result.diversity_score || 0,
          source_distribution: result.source_distribution || {},
          domain_breakdown: result.domain_breakdown || {},
          source_types: result.source_types || {}
        },
        authority_analysis: {
          total_sources: result.unique_sources || 0,
          authority_scores: result.authority_scores || {},
          high_authority_count: result.high_authority_count || 0,
          medium_authority_count: result.medium_authority_count || 0,
          low_authority_count: result.low_authority_count || 0,
          average_authority: result.average_authority_score || 0
        },
        ctr_potential: {
          total_citations: result.total_citations || 0,
          high_ctr_potential: result.high_ctr_potential || 0,
          medium_ctr_potential: result.medium_ctr_potential || 0,
          low_ctr_potential: result.low_ctr_potential || 0,
          average_ctr_score: result.average_ctr_score || 0
        },
        context_sentiment: {
          total_citations: result.total_citations || 0,
          positive_sentiment: result.positive_sentiment || 0,
          neutral_sentiment: result.neutral_sentiment || 0,
          negative_sentiment: result.negative_sentiment || 0,
          context_categories: result.context_categories || {}
        },
        summary: {
          total_citations: result.total_citations || 0,
          unique_sources: result.unique_sources || 0,
          diversity_score: result.diversity_score || 0,
          average_authority: result.average_authority_score || 0,
          average_ctr_score: result.average_ctr_score || 0,
          positive_sentiment_percentage: result.positive_sentiment_percentage || 0
        }
      };
      
      console.log('CitationAnalytics: Transformed data:', transformedData);
      setAnalyticsData(transformedData);
    } catch (err) {
      console.error('Error fetching citation analytics:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getAuthorityColor = (score: number) => {
    if (score >= 0.7) return 'bg-green-500';
    if (score >= 0.4) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getAuthorityLabel = (score: number) => {
    if (score >= 0.7) return 'High';
    if (score >= 0.4) return 'Medium';
    return 'Low';
  };

  const getCTRColor = (score: number) => {
    if (score >= 0.7) return 'text-green-600';
    if (score >= 0.4) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-800 rounded"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 dark:bg-gray-800 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="text-center py-12">
          <div className="text-red-500 text-lg font-medium mb-2">Error Loading Citation Analytics</div>
          <div className="text-gray-600 dark:text-gray-400 mb-4">{error}</div>
          <button
            onClick={fetchCitationAnalytics}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">No citation analytics data available</div>
        </div>
      </div>
    );
  }

  const { summary, source_diversity, authority_analysis, ctr_potential, context_sentiment } = analyticsData;

  return (
    <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
          Citation Analytics
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Comprehensive analysis of citation patterns, source diversity, and performance metrics
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Citations
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {summary.total_citations.toLocaleString()}
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              From {summary.unique_sources} unique sources
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Diversity Score
            </CardTitle>
            <PieChart className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {summary.diversity_score.toFixed(2)}
            </div>
            <Progress value={summary.diversity_score * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Authority Score
            </CardTitle>
            <Award className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {(summary.average_authority * 100).toFixed(0)}%
            </div>
            <Progress value={summary.average_authority * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              CTR Potential
            </CardTitle>
            <Target className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {(summary.average_ctr_score * 100).toFixed(0)}%
            </div>
            <Progress value={summary.average_ctr_score * 100} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="sources" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-800">
          <TabsTrigger 
            value="sources"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Source Analysis
          </TabsTrigger>
          <TabsTrigger 
            value="authority"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Authority Scores
          </TabsTrigger>
          <TabsTrigger 
            value="ctr"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            CTR Potential
          </TabsTrigger>
          <TabsTrigger 
            value="sentiment"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Sentiment Analysis
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sources" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Source Distribution</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Top citation sources by volume
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No source data available
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Source Types</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Distribution by source category
                </CardDescription>
              </CardHeader>
              <CardContent>
                {Object.keys(source_diversity.source_types).length > 0 ? (
                  <div className="space-y-3">
                    {Object.entries(source_diversity.source_types).map(([type, count]) => (
                      <div key={type} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="capitalize">
                            {type}
                          </Badge>
                        </div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {count} citations
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No source type data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="authority" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Authority Distribution</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Sources categorized by authority level
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">High Authority</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {authority_analysis.high_authority_count} sources
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">Medium Authority</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {authority_analysis.medium_authority_count} sources
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">Low Authority</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {authority_analysis.low_authority_count} sources
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Top Authority Sources</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Highest scoring citation sources
                </CardDescription>
              </CardHeader>
              <CardContent>
                {Object.keys(authority_analysis.authority_scores).length > 0 ? (
                  <div className="space-y-3">
                    {Object.entries(authority_analysis.authority_scores)
                      .sort(([,a], [,b]) => b - a)
                      .slice(0, 8)
                      .map(([domain, score]) => (
                        <div key={domain} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700 dark:text-gray-300 truncate flex-1">
                            {domain}
                          </span>
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant="outline" 
                              className={`${getAuthorityColor(score)} text-white border-none`}
                            >
                              {getAuthorityLabel(score)}
                            </Badge>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {(score * 100).toFixed(0)}%
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No authority data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ctr" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">CTR Potential Distribution</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Citations categorized by click-through potential
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">High CTR Potential</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {ctr_potential.high_ctr_potential} citations
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Medium CTR Potential</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {ctr_potential.medium_ctr_potential} citations
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <TrendingDown className="w-4 h-4 text-red-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Low CTR Potential</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {ctr_potential.low_ctr_potential} citations
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Performance Insights</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Key metrics and recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <div className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                      Average CTR Score
                    </div>
                    <div className={`text-2xl font-bold ${getCTRColor(ctr_potential.average_ctr_score)}`}>
                      {(ctr_potential.average_ctr_score * 100).toFixed(1)}%
                    </div>
                  </div>
                  
                  {ctr_potential.total_citations > 0 && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        Recommendations
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {ctr_potential.high_ctr_potential / ctr_potential.total_citations > 0.3 
                          ? "Strong CTR potential across citations. Focus on maintaining high-quality placements."
                          : "Consider optimizing citation context and positioning to improve click-through rates."
                        }
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sentiment" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Sentiment Distribution</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Citation sentiment breakdown
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">Positive</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {context_sentiment.positive_sentiment} citations
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">Neutral</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {context_sentiment.neutral_sentiment} citations
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">Negative</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {context_sentiment.negative_sentiment} citations
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Context Categories</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Citation context breakdown
                </CardDescription>
              </CardHeader>
              <CardContent>
                {Object.keys(context_sentiment.context_categories).length > 0 ? (
                  <div className="space-y-3">
                    {Object.entries(context_sentiment.context_categories)
                      .sort(([,a], [,b]) => b - a)
                      .map(([category, count]) => (
                        <div key={category} className="flex items-center justify-between">
                          <Badge variant="outline" className="capitalize">
                            {category}
                          </Badge>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {count} citations
                          </span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No context category data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CitationAnalytics;
