import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Target, AlertTriangle, CheckCircle, Activity, BarChart3 } from 'lucide-react';

interface ContentImpact {
  impact_id: string;
  change_description: string;
  impact_score: number;
  confidence_level: number;
  correlation_strength: number;
  statistical_significance: number;
  before_metrics: Record<string, number>;
  after_metrics: Record<string, number>;
  created_at: string;
}

interface TacticEffectiveness {
  effectiveness_id: string;
  tactic_name: string;
  tactic_type: string;
  success_rate: number;
  effectiveness_level: string;
  impact_metrics: Record<string, number>;
  cost_benefit_ratio: number;
  recommendation_score: number;
  implementation_date: string;
}

interface ROITracking {
  roi_id: string;
  investment_amount: number;
  investment_type: string;
  current_return: number;
  projected_return: number;
  roi_percentage: number;
  payback_period_days: number;
  risk_assessment: string;
  confidence_interval: Record<string, number>;
  investment_date: string;
}

interface ImpactPrediction {
  prediction_id: string;
  optimization_type: string;
  time_horizon_days: number;
  predicted_impact: Record<string, number>;
  confidence_score: number;
  prediction_accuracy: number;
  success_probability: number;
  risk_factors: string[];
  created_at: string;
}

interface PerformanceCorrelationProps {
  brandId: string;
  workspaceId: string;
}

const PerformanceCorrelation: React.FC<PerformanceCorrelationProps> = ({ brandId, workspaceId }) => {
  const [contentImpacts, setContentImpacts] = useState<ContentImpact[]>([]);
  const [tacticEffectiveness, setTacticEffectiveness] = useState<TacticEffectiveness[]>([]);
  const [roiTracking, setROITracking] = useState<ROITracking[]>([]);
  const [impactPredictions, setImpactPredictions] = useState<ImpactPrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('content-impact');

  useEffect(() => {
    if (brandId && workspaceId) {
      loadPerformanceData();
    }
  }, [brandId, workspaceId]);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const [contentResponse, tacticResponse, roiResponse, predictionResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/performance/content-impact?brand_id=${brandId}&workspace_id=${workspaceId}`),
        fetch(`${API_BASE_URL}/api/performance/tactic-effectiveness?brand_id=${brandId}&workspace_id=${workspaceId}`),
        fetch(`${API_BASE_URL}/api/performance/roi-tracking?brand_id=${brandId}&workspace_id=${workspaceId}`),
        fetch(`${API_BASE_URL}/api/performance/impact-prediction?brand_id=${brandId}&workspace_id=${workspaceId}`)
      ]);

      if (contentResponse.ok) {
        const contentData = await contentResponse.json();
        setContentImpacts(contentData.data?.impacts || []);
      }

      if (tacticResponse.ok) {
        const tacticData = await tacticResponse.json();
        setTacticEffectiveness(tacticData.data?.tactics || []);
      }

      if (roiResponse.ok) {
        const roiData = await roiResponse.json();
        setROITracking(roiData.data?.investments || []);
      }

      if (predictionResponse.ok) {
        const predictionData = await predictionResponse.json();
        setImpactPredictions(predictionData.data?.predictions || []);
      }

    } catch (err) {
      console.error('Error loading performance data:', err);
      setError('Failed to load performance correlation data');
    } finally {
      setLoading(false);
    }
  };

  const analyzeContentImpact = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${API_BASE_URL}/api/performance/content-impact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand_id: brandId,
          workspace_id: workspaceId,
          change_description: 'Content optimization analysis',
          before_data: { mentions: 32, visibility_score: 58, sentiment_score: 0.52, citations: 8 },
          after_data: { mentions: 45, visibility_score: 72, sentiment_score: 0.65, citations: 12 }
        })
      });

      if (response.ok) {
        await loadPerformanceData();
      }
    } catch (err) {
      console.error('Error analyzing content impact:', err);
    }
  };

  const measureTacticEffectiveness = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${API_BASE_URL}/api/performance/tactic-effectiveness`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand_id: brandId,
          workspace_id: workspaceId,
          tactic_name: 'Citation Building Campaign',
          tactic_type: 'citation_building'
        })
      });

      if (response.ok) {
        await loadPerformanceData();
      }
    } catch (err) {
      console.error('Error measuring tactic effectiveness:', err);
    }
  };

  const trackROI = async () => {
    try {
      const response = await fetch('/api/performance/roi-tracking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand_id: brandId,
          workspace_id: workspaceId,
          investment_amount: 5000,
          investment_type: 'content_optimization'
        })
      });

      if (response.ok) {
        await loadPerformanceData();
      }
    } catch (err) {
      console.error('Error tracking ROI:', err);
    }
  };

  const predictImpact = async () => {
    try {
      const response = await fetch('/api/performance/impact-prediction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand_id: brandId,
          workspace_id: workspaceId,
          optimization_type: 'geo_strategy',
          time_horizon_days: 30
        })
      });

      if (response.ok) {
        await loadPerformanceData();
      }
    } catch (err) {
      console.error('Error predicting impact:', err);
    }
  };

  const getEffectivenessColor = (level: string) => {
    switch (level) {
      case 'very_high': return 'bg-green-500';
      case 'high': return 'bg-blue-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-orange-600';
      case 'very_high': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        <span className="ml-2 text-gray-600">Loading performance correlation data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={loadPerformanceData} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Performance Correlation Analysis</h2>
          <p className="text-gray-600">Track optimization impact and measure strategy effectiveness</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={analyzeContentImpact} size="sm" variant="outline">
            <Activity className="h-4 w-4 mr-2" />
            Analyze Impact
          </Button>
          <Button onClick={measureTacticEffectiveness} size="sm" variant="outline">
            <Target className="h-4 w-4 mr-2" />
            Measure Tactics
          </Button>
          <Button onClick={trackROI} size="sm" variant="outline">
            <DollarSign className="h-4 w-4 mr-2" />
            Track ROI
          </Button>
          <Button onClick={predictImpact} size="sm" variant="outline">
            <TrendingUp className="h-4 w-4 mr-2" />
            Predict Impact
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="content-impact">Content Impact</TabsTrigger>
          <TabsTrigger value="tactic-effectiveness">Tactic Effectiveness</TabsTrigger>
          <TabsTrigger value="roi-tracking">ROI Tracking</TabsTrigger>
          <TabsTrigger value="impact-prediction">Impact Prediction</TabsTrigger>
        </TabsList>

        <TabsContent value="content-impact" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Analyses</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{contentImpacts.length}</div>
                <p className="text-xs text-muted-foreground">Content change analyses</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Impact Score</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contentImpacts.length > 0 
                    ? (contentImpacts.reduce((sum, impact) => sum + impact.impact_score, 0) / contentImpacts.length).toFixed(1)
                    : '0.0'
                  }%
                </div>
                <p className="text-xs text-muted-foreground">Average improvement</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Impact Changes</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contentImpacts.filter(impact => impact.impact_score > 20).length}
                </div>
                <p className="text-xs text-muted-foreground">Significant improvements</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Impact Analysis</CardTitle>
                <CardDescription>Track how content changes affect brand visibility</CardDescription>
              </CardHeader>
              <CardContent>
                {contentImpacts.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={contentImpacts.slice(0, 5)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="change_description" angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="impact_score" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No content impact data available. Click "Analyze Impact" to generate analysis.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Content Changes</CardTitle>
                <CardDescription>Latest content optimization impacts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contentImpacts.slice(0, 3).map((impact) => (
                    <div key={impact.impact_id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{impact.change_description}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <Badge variant={impact.impact_score > 0 ? "default" : "destructive"}>
                            {impact.impact_score > 0 ? '+' : ''}{impact.impact_score.toFixed(1)}%
                          </Badge>
                          <span className="text-xs text-gray-500">
                            Confidence: {(impact.confidence_level * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {impact.impact_score > 0 ? (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {contentImpacts.length === 0 && (
                    <p className="text-center text-gray-500 py-4">No content impact analyses yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="tactic-effectiveness" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tactics Analyzed</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{tacticEffectiveness.length}</div>
                <p className="text-xs text-muted-foreground">Optimization tactics</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Success Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {tacticEffectiveness.length > 0 
                    ? (tacticEffectiveness.reduce((sum, tactic) => sum + tactic.success_rate, 0) / tacticEffectiveness.length * 100).toFixed(0)
                    : '0'
                  }%
                </div>
                <p className="text-xs text-muted-foreground">Overall success rate</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Performers</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {tacticEffectiveness.filter(tactic => tactic.success_rate > 0.7).length}
                </div>
                <p className="text-xs text-muted-foreground">Tactics with &gt;70% success</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Tactic Effectiveness Overview</CardTitle>
              <CardDescription>Performance analysis of optimization tactics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tacticEffectiveness.map((tactic) => (
                  <div key={tactic.effectiveness_id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{tactic.tactic_name}</h4>
                      <Badge className={getEffectivenessColor(tactic.effectiveness_level)}>
                        {tactic.effectiveness_level.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Success Rate:</span>
                        <div className="font-medium">{(tactic.success_rate * 100).toFixed(0)}%</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Cost-Benefit:</span>
                        <div className="font-medium">{tactic.cost_benefit_ratio.toFixed(1)}x</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Recommendation:</span>
                        <div className="font-medium">{tactic.recommendation_score.toFixed(0)}/100</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Type:</span>
                        <div className="font-medium">{tactic.tactic_type.replace('_', ' ')}</div>
                      </div>
                    </div>
                    <Progress value={tactic.success_rate * 100} className="mt-2" />
                  </div>
                ))}
                {tacticEffectiveness.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No tactic effectiveness data yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roi-tracking" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${roiTracking.reduce((sum, roi) => sum + roi.investment_amount, 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Across all investments</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Return</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${roiTracking.reduce((sum, roi) => sum + roi.current_return, 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Total current value</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall ROI</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {roiTracking.length > 0 
                    ? (roiTracking.reduce((sum, roi) => sum + roi.roi_percentage, 0) / roiTracking.length).toFixed(1)
                    : '0.0'
                  }%
                </div>
                <p className="text-xs text-muted-foreground">Average return</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Profitable</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {roiTracking.filter(roi => roi.roi_percentage > 0).length}
                </div>
                <p className="text-xs text-muted-foreground">Positive ROI investments</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>ROI Investment Tracking</CardTitle>
              <CardDescription>Monitor return on optimization investments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {roiTracking.map((roi) => (
                  <div key={roi.roi_id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{roi.investment_type.replace('_', ' ')}</h4>
                      <Badge variant={roi.roi_percentage > 0 ? "default" : "destructive"}>
                        {roi.roi_percentage > 0 ? '+' : ''}{roi.roi_percentage.toFixed(1)}% ROI
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Investment:</span>
                        <div className="font-medium">${roi.investment_amount.toLocaleString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Current Return:</span>
                        <div className="font-medium">${roi.current_return.toLocaleString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Payback Period:</span>
                        <div className="font-medium">{roi.payback_period_days} days</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Risk Level:</span>
                        <div className={`font-medium ${getRiskColor(roi.risk_assessment)}`}>
                          {roi.risk_assessment}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {roiTracking.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No ROI tracking data yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="impact-prediction" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Predictions Made</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{impactPredictions.length}</div>
                <p className="text-xs text-muted-foreground">Impact forecasts</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {impactPredictions.length > 0 
                    ? (impactPredictions.reduce((sum, pred) => sum + pred.confidence_score, 0) / impactPredictions.length * 100).toFixed(0)
                    : '0'
                  }%
                </div>
                <p className="text-xs text-muted-foreground">Prediction confidence</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Success Probability</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {impactPredictions.length > 0 
                    ? (impactPredictions.reduce((sum, pred) => sum + pred.success_probability, 0) / impactPredictions.length * 100).toFixed(0)
                    : '0'
                  }%
                </div>
                <p className="text-xs text-muted-foreground">Average success rate</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Impact Predictions</CardTitle>
              <CardDescription>AI-powered optimization outcome forecasts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {impactPredictions.map((prediction) => (
                  <div key={prediction.prediction_id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{prediction.optimization_type.replace('_', ' ')}</h4>
                      <Badge variant="outline">
                        {(prediction.success_probability * 100).toFixed(0)}% success
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Confidence:</span>
                        <div className="font-medium">{(prediction.confidence_score * 100).toFixed(0)}%</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Accuracy:</span>
                        <div className="font-medium">{(prediction.prediction_accuracy * 100).toFixed(0)}%</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Time Horizon:</span>
                        <div className="font-medium">{prediction.time_horizon_days} days</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Risk Factors:</span>
                        <div className="font-medium">{prediction.risk_factors.length}</div>
                      </div>
                    </div>
                    {prediction.risk_factors.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {prediction.risk_factors.map((risk, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {risk}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {impactPredictions.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No impact predictions yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PerformanceCorrelation;
