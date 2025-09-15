import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Loader2, Zap, TrendingUp, Target, CheckCircle } from 'lucide-react';

interface OptimizationAnalysisProps {
  workspace_id: string;
  brand_name: string;
}

interface Recommendation {
  id: string;
  optimization_type: string;
  title: string;
  description: string;
  priority: string;
  impact_score: number;
  implementation_effort: number;
  current_performance: number;
  expected_improvement: number;
  specific_actions: string[];
  content_examples: string[];
  success_metrics: string[];
  confidence_score: number;
  status: string;
}

interface Analysis {
  id: string;
  analysis_date: string;
  total_recommendations: number;
  high_priority_count: number;
  medium_priority_count: number;
  low_priority_count: number;
  recommendations: Recommendation[];
  overall_optimization_score: number;
  estimated_visibility_increase: number;
  next_analysis_date: string;
}

const OptimizationAnalysis: React.FC<OptimizationAnalysisProps> = ({ workspace_id, brand_name }) => {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchAnalyses = async () => {
    setLoading(true);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const params = new URLSearchParams({
        workspace_id: workspace_id,
        brand_name: brand_name
      });
      const response = await fetch(`${API_BASE_URL}/api/optimization/analyses?${params}`);
      if (response.ok) {
        const data = await response.json();
        setAnalyses(data.analyses || []);
      }
    } catch (error) {
      console.error('Error fetching optimization analyses:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAnalysis = async () => {
    setGenerating(true);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const response = await fetch(`${API_BASE_URL}/api/optimization/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          brand_id: `${brand_name.toLowerCase().replace(/\s+/g, '_')}_brand`,
          workspace_id: workspace_id
        }),
      });
      
      if (response.ok) {
        await fetchAnalyses();
      }
    } catch (error) {
      console.error('Error generating optimization analysis:', error);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    fetchAnalyses();
  }, [workspace_id]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getOptimizationTypeIcon = (type: string) => {
    switch (type) {
      case 'content_suggestion': return <Target className="h-4 w-4" />;
      case 'source_quality': return <TrendingUp className="h-4 w-4" />;
      case 'faq_optimization': return <CheckCircle className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading optimization analyses...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Optimization Analysis</h2>
          <p className="text-muted-foreground">AI-powered recommendations to improve brand visibility</p>
        </div>
        <Button onClick={generateAnalysis} disabled={generating}>
          {generating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Zap className="mr-2 h-4 w-4" />
              Run Analysis
            </>
          )}
        </Button>
      </div>

      {analyses.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Zap className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No Optimization Analyses Yet</h3>
            <p className="text-muted-foreground mb-4">
              Run your first optimization analysis to get AI-powered recommendations for improving brand visibility.
            </p>
            <Button onClick={generateAnalysis} disabled={generating}>
              {generating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Run First Analysis'
              )}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {analyses.map((analysis) => (
            <Card key={analysis.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      Optimization Analysis
                    </CardTitle>
                    <CardDescription>
                      Generated on {new Date(analysis.analysis_date).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      {analysis.overall_optimization_score}
                    </div>
                    <div className="text-sm text-muted-foreground">Optimization Score</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{analysis.high_priority_count}</div>
                    <div className="text-sm text-muted-foreground">High Priority</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">{analysis.medium_priority_count}</div>
                    <div className="text-sm text-muted-foreground">Medium Priority</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{analysis.low_priority_count}</div>
                    <div className="text-sm text-muted-foreground">Low Priority</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">+{analysis.estimated_visibility_increase}%</div>
                    <div className="text-sm text-muted-foreground">Est. Visibility</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Optimization Recommendations</h4>
                  <div className="space-y-3">
                    {analysis.recommendations.map((rec) => (
                      <Card key={rec.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                              {getOptimizationTypeIcon(rec.optimization_type)}
                              <h5 className="font-medium">{rec.title}</h5>
                            </div>
                            <Badge className={getPriorityColor(rec.priority)}>
                              {rec.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                            <div>
                              <span className="font-medium">Impact Score:</span>
                              <div className="text-lg font-bold text-green-600">{rec.impact_score}</div>
                            </div>
                            <div>
                              <span className="font-medium">Current:</span>
                              <div className="text-lg font-bold">{rec.current_performance}%</div>
                            </div>
                            <div>
                              <span className="font-medium">Expected:</span>
                              <div className="text-lg font-bold text-blue-600">+{rec.expected_improvement}%</div>
                            </div>
                            <div>
                              <span className="font-medium">Confidence:</span>
                              <div className="text-lg font-bold">{Math.round(rec.confidence_score * 100)}%</div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div>
                              <span className="font-medium text-sm">Key Actions:</span>
                              <ul className="list-disc list-inside text-sm text-muted-foreground mt-1">
                                {rec.specific_actions.slice(0, 3).map((action, idx) => (
                                  <li key={idx}>{action}</li>
                                ))}
                              </ul>
                            </div>
                            
                            <div>
                              <span className="font-medium text-sm">Success Metrics:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {rec.success_metrics.map((metric, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {metric}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="text-sm text-muted-foreground">
                  Next analysis scheduled for: {new Date(analysis.next_analysis_date).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default OptimizationAnalysis;
