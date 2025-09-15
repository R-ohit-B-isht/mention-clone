import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { AlertCircle, TrendingUp, Target, Lightbulb, BarChart3, Clock, DollarSign } from 'lucide-react';
import { API_BASE_URL } from '../config/constants';

interface ContentGap {
  id: string;
  gap_type: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  impact_score: number;
  effort_estimate: number;
  potential_roi: number;
  confidence_score: number;
  recommended_actions: string[];
  missing_topics: string[];
  competitor_advantage?: string;
  status: string;
}

interface ContentGapAnalysis {
  id: string;
  brand_id: string;
  workspace_id: string;
  analysis_date: string;
  total_gaps_identified: number;
  high_priority_gaps: number;
  medium_priority_gaps: number;
  low_priority_gaps: number;
  gaps: ContentGap[];
  market_coverage_score: number;
  competitor_comparison: Record<string, number>;
  recommended_content_themes: string[];
  quick_wins: ContentGap[];
  long_term_opportunities: ContentGap[];
  overall_content_health: number;
  next_analysis_date: string;
}

interface ContentGapAnalysisProps {
  selectedBrand?: string;
  selectedWorkspace?: string;
}

const ContentGapAnalysis: React.FC<ContentGapAnalysisProps> = ({ 
  selectedBrand: propSelectedBrand, 
  selectedWorkspace: propSelectedWorkspace 
}) => {
  const [analysis, setAnalysis] = useState<ContentGapAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState(propSelectedBrand || '');
  const [selectedWorkspace, setSelectedWorkspace] = useState(propSelectedWorkspace || '');

  useEffect(() => {
    const fetchBrandData = async () => {
      try {
        console.log('ContentGapAnalysis: Starting data fetch...');
        const brandsResponse = await fetch(`${API_BASE_URL}/api/brands/`);
        const workspacesResponse = await fetch(`${API_BASE_URL}/api/workspaces/`);
        
        console.log('ContentGapAnalysis: API responses - brands:', brandsResponse.ok, 'workspaces:', workspacesResponse.ok);
        
        if (brandsResponse.ok && workspacesResponse.ok) {
          const brandsData = await brandsResponse.json();
          const workspacesData = await workspacesResponse.json();
          
          console.log('ContentGapAnalysis: Brands data:', brandsData);
          console.log('ContentGapAnalysis: Workspaces data:', workspacesData);
          
          if (Array.isArray(brandsData) && brandsData.length > 0 && 
              Array.isArray(workspacesData) && workspacesData.length > 0) {
            const firstBrand = brandsData[0];
            const firstWorkspace = workspacesData[0];
            
            console.log('ContentGapAnalysis: Selected brand:', firstBrand.id, 'workspace:', firstWorkspace.id);
            
            setSelectedBrand(firstBrand.id);
            setSelectedWorkspace(firstWorkspace.id);
            
            const analysisUrl = `${API_BASE_URL}/api/content-gap-analysis/analyze/${firstBrand.id}?workspace_id=${firstWorkspace.id}`;
            console.log('ContentGapAnalysis: Fetching analysis from:', analysisUrl);
            
            const response = await fetch(analysisUrl);
            
            console.log('ContentGapAnalysis: Analysis response status:', response.status, response.ok);
            
            if (response.ok) {
              const data = await response.json();
              console.log('ContentGapAnalysis: Analysis data received:', data);
              if (data.success && data.data) {
                console.log('ContentGapAnalysis: Setting analysis data with', data.data.total_gaps_identified, 'gaps');
                setAnalysis(data.data);
              } else {
                console.log('ContentGapAnalysis: No analysis data found, success:', data.success);
              }
            } else {
              console.error('ContentGapAnalysis: Analysis request failed with status:', response.status);
            }
          } else {
            console.log('ContentGapAnalysis: Invalid brand/workspace data');
          }
        }
      } catch (err) {
        console.error('ContentGapAnalysis: Error fetching brand data:', err);
        setError('Failed to load brand data');
      } finally {
        console.log('ContentGapAnalysis: Setting loading to false');
        setLoading(false);
      }
    };
    
    fetchBrandData();
  }, []);

  const fetchContentGapAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const getResponse = await fetch(
        `${API_BASE_URL}/api/content-gap-analysis/analyze/${selectedBrand}?workspace_id=${selectedWorkspace}`
      );
      
      if (getResponse.ok) {
        const getData = await getResponse.json();
        if (getData.success && getData.data) {
          setAnalysis(getData.data);
          return;
        }
      }
      
      const postResponse = await fetch(
        `${API_BASE_URL}/api/content-gap-analysis/analyze/${selectedBrand}?workspace_id=${selectedWorkspace}`,
        { method: 'POST' }
      );
      
      if (!postResponse.ok) {
        throw new Error(`HTTP error! status: ${postResponse.status}`);
      }
      
      const postData = await postResponse.json();
      
      if (postData.success) {
        const finalResponse = await fetch(
          `${API_BASE_URL}/api/content-gap-analysis/analyze/${selectedBrand}?workspace_id=${selectedWorkspace}`
        );
        
        if (finalResponse.ok) {
          const finalData = await finalResponse.json();
          if (finalData.success && finalData.data) {
            setAnalysis(finalData.data);
          }
        }
      } else {
        throw new Error('Failed to trigger content gap analysis');
      }
    } catch (err) {
      console.error('Error fetching content gap analysis:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch content gap analysis');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800';
      case 'medium': return 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800';
      case 'low': return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800';
      default: return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800/50 dark:text-gray-300 dark:border-gray-700';
    }
  };

  const getGapTypeIcon = (gapType: string) => {
    switch (gapType) {
      case 'topic_coverage': return <Target className="h-4 w-4" />;
      case 'competitor_advantage': return <TrendingUp className="h-4 w-4" />;
      case 'market_opportunity': return <BarChart3 className="h-4 w-4" />;
      case 'content_quality': return <Lightbulb className="h-4 w-4" />;
      case 'sentiment_gap': return <AlertCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const formatGapType = (gapType: string) => {
    return gapType.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  if (loading) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
          <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded animate-pulse w-2/3" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
          ))}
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
            Content Gap Analysis Error
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {error}
          </p>
          <Button onClick={fetchContentGapAnalysis} variant="outline">
            Retry Analysis
          </Button>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Content Gap Analysis Available
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Start an analysis to identify content opportunities and gaps.
          </p>
          <Button onClick={fetchContentGapAnalysis}>
            Run Analysis
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
          Content Gap Analysis
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Identify content opportunities and competitive gaps for strategic content planning
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Gaps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {analysis.total_gaps_identified}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Opportunities identified
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Market Coverage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {analysis.market_coverage_score}%
            </div>
            <Progress value={analysis.market_coverage_score} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Content Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {analysis.overall_content_health}%
            </div>
            <Progress value={analysis.overall_content_health} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Quick Wins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {analysis.quick_wins.length}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Low-effort opportunities
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="gaps" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
          <TabsTrigger 
            value="gaps"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            All Gaps
          </TabsTrigger>
          <TabsTrigger 
            value="quick-wins"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Quick Wins
          </TabsTrigger>
          <TabsTrigger 
            value="opportunities"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Long-term
          </TabsTrigger>
          <TabsTrigger 
            value="themes"
            className="data-[state=active]:bg-gray-700 data-[state=active]:text-white"
          >
            Content Themes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="gaps" className="space-y-4">
          <div className="flex gap-2 mb-4">
            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800">
              High Priority: {analysis.high_priority_gaps}
            </Badge>
            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800">
              Medium Priority: {analysis.medium_priority_gaps}
            </Badge>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800">
              Low Priority: {analysis.low_priority_gaps}
            </Badge>
          </div>

          <div className="grid gap-4">
            {analysis.gaps.map((gap) => (
              <Card key={gap.id} className="bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getGapTypeIcon(gap.gap_type)}
                      <CardTitle className="text-lg text-gray-900 dark:text-white">
                        {gap.title}
                      </CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(gap.priority)}>
                        {gap.priority.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-gray-600 dark:text-gray-400">
                        {formatGapType(gap.gap_type)}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    {gap.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-blue-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          Impact: {gap.impact_score}/10
                        </p>
                        <Progress value={gap.impact_score * 10} className="mt-1" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-orange-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          Effort: {gap.effort_estimate}h
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          ROI: {gap.potential_roi}x
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-purple-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          Confidence: {gap.confidence_score}%
                        </p>
                      </div>
                    </div>
                  </div>

                  {gap.missing_topics.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Missing Topics:
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {gap.missing_topics.map((topic, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {gap.recommended_actions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Recommended Actions:
                      </h4>
                      <ul className="list-disc list-inside space-y-1">
                        {gap.recommended_actions.map((action, index) => (
                          <li key={index} className="text-sm text-gray-600 dark:text-gray-400">
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="quick-wins" className="space-y-4">
          <div className="grid gap-4">
            {analysis.quick_wins.map((gap) => (
              <Card key={gap.id} className="bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      {gap.title}
                    </CardTitle>
                    <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800">
                      Quick Win
                    </Badge>
                  </div>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    {gap.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {gap.impact_score}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Impact Score</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                        {gap.effort_estimate}h
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Effort</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {gap.potential_roi}x
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">ROI</p>
                    </div>
                  </div>
                  {gap.recommended_actions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Action Items:
                      </h4>
                      <ul className="list-disc list-inside space-y-1">
                        {gap.recommended_actions.map((action, index) => (
                          <li key={index} className="text-sm text-gray-600 dark:text-gray-400">
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-4">
          <div className="grid gap-4">
            {analysis.long_term_opportunities.map((gap) => (
              <Card key={gap.id} className="bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      {gap.title}
                    </CardTitle>
                    <Badge className="bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800">
                      Long-term
                    </Badge>
                  </div>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    {gap.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {gap.impact_score}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Impact Score</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                        {gap.effort_estimate}h
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Effort</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {gap.potential_roi}x
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">ROI</p>
                    </div>
                  </div>
                  {gap.recommended_actions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Strategic Actions:
                      </h4>
                      <ul className="list-disc list-inside space-y-1">
                        {gap.recommended_actions.map((action, index) => (
                          <li key={index} className="text-sm text-gray-600 dark:text-gray-400">
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="themes" className="space-y-4">
          <Card className="bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg text-gray-900 dark:text-white">
                Recommended Content Themes
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Strategic content themes based on gap analysis and market opportunities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {analysis.recommended_content_themes.map((theme, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <Lightbulb className="h-5 w-5 text-yellow-500" />
                    <span className="text-gray-900 dark:text-white font-medium">
                      {theme}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg text-gray-900 dark:text-white">
                Competitor Comparison
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Content coverage comparison with key competitors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(analysis.competitor_comparison).map(([competitor, score]) => (
                  <div key={competitor} className="flex items-center justify-between">
                    <span className="text-gray-900 dark:text-white font-medium">
                      {competitor}
                    </span>
                    <div className="flex items-center gap-2">
                      <Progress value={score} className="w-24" />
                      <span className="text-sm text-gray-600 dark:text-gray-400 w-12">
                        {score}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ContentGapAnalysis;
