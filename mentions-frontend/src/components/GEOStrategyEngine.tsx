import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { API_BASE_URL } from '../config/constants';
import { 
  Target, 
  TrendingUp, 
  Users, 
  Lightbulb, 
  Clock, 
  DollarSign,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Search,
  Zap
} from 'lucide-react';

interface GEORecommendation {
  id: string;
  strategy_type: string;
  title: string;
  description: string;
  priority: string;
  impact_score: number;
  effort_estimate: number;
  expected_roi: number;
  target_keywords: string[];
  target_ai_models: string[];
  implementation_steps: string[];
  success_metrics: string[];
  timeline_weeks: number;
  confidence_score: number;
  status: string;
}

interface CompetitorGap {
  competitor_name: string;
  gap_description: string;
  opportunity_score: number;
  recommended_actions: string[];
  target_queries: string[];
}

interface KeywordOpportunity {
  keyword: string;
  search_volume: number;
  competition_level: string;
  current_ranking: number | null;
  opportunity_score: number;
  recommended_content_type: string;
}

interface GEOStrategy {
  id: string;
  brand_id: string;
  workspace_id: string;
  strategy_name: string;
  created_at: string;
  updated_at: string;
  recommendations: GEORecommendation[];
  competitor_gaps: CompetitorGap[];
  keyword_opportunities: KeywordOpportunity[];
  overall_strategy_score: number;
  implementation_priority: string;
  estimated_timeline_weeks: number;
  expected_visibility_increase: number;
  analysis_date: string;
  next_review_date: string;
  strategy_version: string;
}

interface GEOStrategyEngineProps {
  selectedBrand: string;
  selectedWorkspace: string;
}

const GEOStrategyEngine: React.FC<GEOStrategyEngineProps> = ({ 
  selectedBrand, 
  selectedWorkspace 
}) => {
  const [strategy, setStrategy] = useState<GEOStrategy | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (selectedBrand && selectedWorkspace) {
      fetchStrategy();
    }
  }, [selectedBrand, selectedWorkspace]);

  const fetchStrategy = async () => {
    console.log('GEOStrategyEngine: fetchStrategy called with', { selectedBrand, selectedWorkspace });
    if (!selectedBrand || !selectedWorkspace) {
      console.log('GEOStrategyEngine: Missing brand or workspace, skipping fetch');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const url = `${API_BASE_URL}/api/geo-strategy/strategy/${selectedBrand}?workspace_id=${selectedWorkspace}`;
      console.log('GEOStrategyEngine: Fetching from URL:', url);
      
      const response = await fetch(url);
      console.log('GEOStrategyEngine: Response status:', response.status, response.ok);
      
      if (!response.ok) {
        throw new Error('Failed to fetch GEO strategy');
      }
      
      const data = await response.json();
      console.log('GEOStrategyEngine: Response data:', data);
      
      if (data.success && data.data) {
        console.log('GEOStrategyEngine: Setting strategy data with', data.data.recommendations?.length || 0, 'recommendations');
        setStrategy(data.data);
      } else {
        console.log('GEOStrategyEngine: No strategy data found, setting to null');
        setStrategy(null);
      }
    } catch (err) {
      console.error('GEOStrategyEngine: Error fetching strategy:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch strategy');
    } finally {
      setLoading(false);
    }
  };

  const generateStrategy = async () => {
    if (!selectedBrand || !selectedWorkspace) return;
    
    setGenerating(true);
    setError(null);
    
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/geo-strategy/generate/${selectedBrand}?workspace_id=${selectedWorkspace}`,
        { method: 'POST' }
      );
      
      if (!response.ok) {
        throw new Error('Failed to generate GEO strategy');
      }
      
      const data = await response.json();
      if (data.success) {
        setStrategy(data.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate strategy');
    } finally {
      setGenerating(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high': return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800';
      case 'medium': return 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800';
      case 'low': return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800';
      default: return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800/50 dark:text-gray-300 dark:border-gray-700';
    }
  };

  const getStrategyTypeIcon = (type: string) => {
    switch (type) {
      case 'content_optimization': return <Target className="h-4 w-4" />;
      case 'keyword_targeting': return <Search className="h-4 w-4" />;
      case 'competitive_positioning': return <Users className="h-4 w-4" />;
      case 'brand_awareness': return <TrendingUp className="h-4 w-4" />;
      case 'thought_leadership': return <Lightbulb className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400">Loading GEO strategy...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            GEO Strategy Engine Error
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <Button onClick={fetchStrategy} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!strategy) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No GEO Strategy Available
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Generate a comprehensive GEO strategy to optimize your brand's visibility in AI search results.
          </p>
          <Button 
            onClick={generateStrategy} 
            disabled={generating}
            className="bg-violet-600 hover:bg-violet-700 text-white"
          >
            {generating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generating Strategy...
              </>
            ) : (
              <>
                <Target className="h-4 w-4 mr-2" />
                Generate GEO Strategy
              </>
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            GEO Strategy Engine
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Optimize your brand's visibility in AI-powered search results
          </p>
        </div>
        <Button 
          onClick={generateStrategy} 
          disabled={generating}
          variant="outline"
        >
          {generating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-violet-600 mr-2"></div>
              Regenerating...
            </>
          ) : (
            <>
              <Target className="h-4 w-4 mr-2" />
              Regenerate Strategy
            </>
          )}
        </Button>
      </div>

      {/* Strategy Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Strategy Score</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.round(strategy.overall_strategy_score)}
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-violet-600" />
            </div>
            <Progress value={strategy.overall_strategy_score} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Recommendations</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {strategy.recommendations.length}
                </p>
              </div>
              <Lightbulb className="h-8 w-8 text-violet-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Timeline</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {strategy.estimated_timeline_weeks}w
                </p>
              </div>
              <Clock className="h-8 w-8 text-violet-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Expected Increase</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  +{Math.round(strategy.expected_visibility_increase)}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-violet-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Strategy Details */}
      <Tabs defaultValue="recommendations" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
          <TabsTrigger 
            value="recommendations"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Recommendations
          </TabsTrigger>
          <TabsTrigger 
            value="competitors"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Competitor Gaps
          </TabsTrigger>
          <TabsTrigger 
            value="keywords"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Keywords
          </TabsTrigger>
          <TabsTrigger 
            value="implementation"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Implementation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations" className="space-y-4">
          <div className="grid gap-4">
            {strategy.recommendations.map((rec) => (
              <Card key={rec.id} className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      {getStrategyTypeIcon(rec.strategy_type)}
                      <div>
                        <CardTitle className="text-lg text-gray-900 dark:text-white">
                          {rec.title}
                        </CardTitle>
                        <CardDescription className="text-gray-600 dark:text-gray-400">
                          {rec.description}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className={getPriorityColor(rec.priority)}>
                      {rec.priority}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Impact: {rec.impact_score}/100
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {rec.effort_estimate}h effort
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {rec.expected_roi}% ROI
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Target Keywords
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {rec.target_keywords.map((keyword, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Implementation Steps
                      </h4>
                      <ul className="space-y-1">
                        {rec.implementation_steps.map((step, idx) => (
                          <li key={idx} className="flex items-start space-x-2 text-sm text-gray-600 dark:text-gray-400">
                            <ArrowRight className="h-3 w-3 mt-0.5 text-violet-600 flex-shrink-0" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="competitors" className="space-y-4">
          <div className="grid gap-4">
            {strategy.competitor_gaps.map((gap, idx) => (
              <Card key={idx} className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900 dark:text-white">
                    {gap.competitor_name}
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    {gap.gap_description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <Target className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Opportunity: {gap.opportunity_score}/100
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Recommended Actions
                      </h4>
                      <ul className="space-y-1">
                        {gap.recommended_actions.map((action, actionIdx) => (
                          <li key={actionIdx} className="flex items-start space-x-2 text-sm text-gray-600 dark:text-gray-400">
                            <CheckCircle className="h-3 w-3 mt-0.5 text-green-600 flex-shrink-0" />
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Target Queries
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {gap.target_queries.map((query, queryIdx) => (
                          <Badge key={queryIdx} variant="outline" className="text-xs">
                            {query}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="keywords" className="space-y-4">
          <div className="grid gap-4">
            {strategy.keyword_opportunities.map((opp, idx) => (
              <Card key={idx} className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {opp.keyword}
                    </h3>
                    <Badge className={getPriorityColor(opp.competition_level)}>
                      {opp.competition_level} competition
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Search Volume</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {opp.search_volume.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Opportunity Score</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {opp.opportunity_score}/100
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Current Ranking</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {opp.current_ranking || 'Not ranked'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Content Type</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {opp.recommended_content_type.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="implementation" className="space-y-4">
          <Card className="bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="text-xl text-gray-900 dark:text-white">
                Implementation Roadmap
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Phased approach to implementing your GEO strategy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Phase 1: High Priority */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Phase 1: High Priority (Weeks 1-4)
                  </h3>
                  <div className="space-y-2">
                    {strategy.recommendations
                      .filter(rec => rec.priority === 'high')
                      .map((rec) => (
                        <div key={rec.id} className="flex items-center space-x-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-red-600" />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{rec.title}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {rec.effort_estimate}h effort • {rec.timeline_weeks} weeks
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Phase 2: Medium Priority */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Phase 2: Medium Priority (Weeks 5-8)
                  </h3>
                  <div className="space-y-2">
                    {strategy.recommendations
                      .filter(rec => rec.priority === 'medium')
                      .map((rec) => (
                        <div key={rec.id} className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-yellow-600" />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{rec.title}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {rec.effort_estimate}h effort • {rec.timeline_weeks} weeks
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Phase 3: Low Priority */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Phase 3: Low Priority (Weeks 9-12)
                  </h3>
                  <div className="space-y-2">
                    {strategy.recommendations
                      .filter(rec => rec.priority === 'low')
                      .map((rec) => (
                        <div key={rec.id} className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{rec.title}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {rec.effort_estimate}h effort • {rec.timeline_weeks} weeks
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GEOStrategyEngine;
