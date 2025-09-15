import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Loader2, Target, Clock } from 'lucide-react';

interface GeoStrategyProps {
  workspace_id: string;
  brand_name: string;
}

interface Recommendation {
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

interface Strategy {
  id: string;
  strategy_name: string;
  created_at: string;
  recommendations: Recommendation[];
  keyword_opportunities: Array<{
    keyword: string;
    opportunity_score: number;
    recommended_content_type: string;
  }>;
  overall_strategy_score: number;
  expected_visibility_increase: number;
  estimated_timeline_weeks: number;
}

const GeoStrategy: React.FC<GeoStrategyProps> = ({ workspace_id, brand_name }) => {
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchStrategies = async () => {
    setLoading(true);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const params = new URLSearchParams({
        workspace_id: workspace_id,
        brand_name: brand_name
      });
      const response = await fetch(`${API_BASE_URL}/api/geo-strategy/strategies?${params}`);
      if (response.ok) {
        const data = await response.json();
        setStrategies(data.strategies || []);
      }
    } catch (error) {
      console.error('Error fetching GEO strategies:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateStrategy = async () => {
    setGenerating(true);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const response = await fetch(`${API_BASE_URL}/api/geo-strategy/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          brand_id: `${brand_name.toLowerCase().replace(/\s+/g, '_')}_brand`,
          workspace_id: workspace_id,
          brand_name: brand_name
        }),
      });
      
      if (response.ok) {
        await fetchStrategies();
      }
    } catch (error) {
      console.error('Error generating GEO strategy:', error);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    fetchStrategies();
  }, [workspace_id]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading GEO strategies...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">GEO Strategy Engine</h2>
          <p className="text-muted-foreground">AI-powered optimization strategies for brand visibility</p>
        </div>
        <Button onClick={generateStrategy} disabled={generating}>
          {generating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Target className="mr-2 h-4 w-4" />
              Generate Strategy
            </>
          )}
        </Button>
      </div>

      {strategies.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No GEO Strategies Yet</h3>
            <p className="text-muted-foreground mb-4">
              Generate your first AI optimization strategy to improve brand visibility across AI models.
            </p>
            <Button onClick={generateStrategy} disabled={generating}>
              {generating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate First Strategy'
              )}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {strategies.map((strategy) => (
            <Card key={strategy.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      {strategy.strategy_name}
                    </CardTitle>
                    <CardDescription>
                      Generated on {new Date(strategy.created_at).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600">
                      +{strategy.expected_visibility_increase}%
                    </div>
                    <div className="text-sm text-muted-foreground">Expected visibility increase</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{strategy.overall_strategy_score}</div>
                    <div className="text-sm text-muted-foreground">Strategy Score</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold flex items-center justify-center">
                      <Clock className="h-5 w-5 mr-1" />
                      {strategy.estimated_timeline_weeks}w
                    </div>
                    <div className="text-sm text-muted-foreground">Timeline</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{strategy.recommendations.length}</div>
                    <div className="text-sm text-muted-foreground">Recommendations</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Strategic Recommendations</h4>
                  <div className="space-y-3">
                    {strategy.recommendations.map((rec) => (
                      <Card key={rec.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h5 className="font-medium">{rec.title}</h5>
                            <Badge className={getPriorityColor(rec.priority)}>
                              {rec.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="font-medium">Impact Score:</span>
                              <div className="text-lg font-bold text-green-600">{rec.impact_score}</div>
                            </div>
                            <div>
                              <span className="font-medium">ROI:</span>
                              <div className="text-lg font-bold text-blue-600">{rec.expected_roi}%</div>
                            </div>
                            <div>
                              <span className="font-medium">Timeline:</span>
                              <div className="text-lg font-bold">{rec.timeline_weeks}w</div>
                            </div>
                            <div>
                              <span className="font-medium">Confidence:</span>
                              <div className="text-lg font-bold">{Math.round(rec.confidence_score * 100)}%</div>
                            </div>
                          </div>

                          <div className="mt-3">
                            <span className="font-medium text-sm">Target AI Models:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {rec.target_ai_models.map((model, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {model}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {strategy.keyword_opportunities.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-3">Top Keyword Opportunities</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {strategy.keyword_opportunities.slice(0, 6).map((keyword, idx) => (
                        <Card key={idx} className="p-3">
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-sm">{keyword.keyword.replace(/_/g, ' ')}</span>
                            <Badge variant="outline">{keyword.opportunity_score.toFixed(1)}</Badge>
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {keyword.recommended_content_type}
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default GeoStrategy;
