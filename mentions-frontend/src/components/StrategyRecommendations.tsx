import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { 
  Lightbulb, 
  TrendingUp, 
  Target, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Star,
  Users,
  BookOpen,
  Zap
} from 'lucide-react';

interface StrategyRecommendation {
  id: string;
  title: string;
  description: string;
  category: 'content' | 'competitor' | 'authority' | 'optimization';
  priority: number;
  confidence_score: number;
  expected_impact: 'high' | 'medium' | 'low';
  implementation_effort: 'high' | 'medium' | 'low';
  brand_id: string;
  workspace_id: string;
  status: 'pending' | 'in_progress' | 'completed' | 'dismissed';
  action_items: string[];
  success_metrics: string[];
  timeline_weeks?: number;
  created_at: string;
  effectiveness_score?: number;
}

interface StrategyPlaybook {
  id: string;
  title: string;
  description: string;
  industry: string;
  brand_id: string;
  workspace_id: string;
  recommendations: StrategyRecommendation[];
  success_patterns: Array<{
    pattern: string;
    description: string;
    success_rate: string;
  }>;
  competitive_landscape: {
    total_competitors: number;
    analysis_points: number;
    last_updated: string;
    key_insights: string;
  };
  created_at: string;
}

const StrategyRecommendations: React.FC = () => {
  const [recommendations, setRecommendations] = useState<StrategyRecommendation[]>([]);
  const [playbooks, setPlaybooks] = useState<StrategyPlaybook[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [brandName, setBrandName] = useState('Tesla');
  const [industry, setIndustry] = useState('automotive');
  const [workspaceId, setWorkspaceId] = useState('test-workspace');

  const categoryIcons = {
    content: <Lightbulb className="h-4 w-4" />,
    competitor: <Users className="h-4 w-4" />,
    authority: <Star className="h-4 w-4" />,
    optimization: <Zap className="h-4 w-4" />
  };

  const priorityColors = {
    1: 'bg-red-100 text-red-800',
    2: 'bg-orange-100 text-orange-800',
    3: 'bg-yellow-100 text-yellow-800',
    4: 'bg-blue-100 text-blue-800',
    5: 'bg-gray-100 text-gray-800'
  };

  const impactColors = {
    high: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-gray-100 text-gray-800'
  };

  const statusIcons = {
    pending: <Clock className="h-4 w-4" />,
    in_progress: <TrendingUp className="h-4 w-4" />,
    completed: <CheckCircle className="h-4 w-4" />,
    dismissed: <AlertCircle className="h-4 w-4" />
  };

  useEffect(() => {
    fetchRecommendations();
    fetchPlaybooks();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${API_BASE_URL}/api/strategy/recommendations?workspace_id=${workspaceId}`);
      const data = await response.json();
      
      if (data.status === 'success') {
        setRecommendations(data.recommendations || []);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlaybooks = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${API_BASE_URL}/api/strategy/playbooks?workspace_id=${workspaceId}`);
      const data = await response.json();
      
      if (data.status === 'success') {
        setPlaybooks(data.playbooks || []);
      }
    } catch (error) {
      console.error('Error fetching playbooks:', error);
    }
  };

  const generateContentSuggestions = async () => {
    try {
      setLoading(true);
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(
        `${API_BASE_URL}/api/strategy/content-suggestions?brand_name=${brandName}&industry=${industry}&workspace_id=${workspaceId}`,
        { method: 'POST' }
      );
      const data = await response.json();
      
      if (data.status === 'success') {
        await fetchRecommendations();
      }
    } catch (error) {
      console.error('Error generating content suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeCompetitors = async () => {
    try {
      setLoading(true);
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(
        `${API_BASE_URL}/api/strategy/competitor-analysis?brand_name=${brandName}&workspace_id=${workspaceId}`,
        { method: 'POST' }
      );
      const data = await response.json();
      
      if (data.status === 'success') {
        await fetchRecommendations();
      }
    } catch (error) {
      console.error('Error analyzing competitors:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAuthorityImprovements = async () => {
    try {
      setLoading(true);
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(
        `${API_BASE_URL}/api/strategy/authority-improvements?brand_name=${brandName}&workspace_id=${workspaceId}`,
        { method: 'POST' }
      );
      const data = await response.json();
      
      if (data.status === 'success') {
        await fetchRecommendations();
      }
    } catch (error) {
      console.error('Error generating authority improvements:', error);
    } finally {
      setLoading(false);
    }
  };

  const createStrategyPlaybook = async () => {
    try {
      setLoading(true);
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(
        `${API_BASE_URL}/api/strategy/playbook?brand_name=${brandName}&industry=${industry}&workspace_id=${workspaceId}`,
        { method: 'POST' }
      );
      const data = await response.json();
      
      if (data.status === 'success') {
        await fetchRecommendations();
        await fetchPlaybooks();
      }
    } catch (error) {
      console.error('Error creating strategy playbook:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateRecommendationStatus = async (recommendationId: string, status: string) => {
    try {
      const response = await fetch(
        `/api/strategy/recommendations/${recommendationId}/status`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        }
      );
      
      if (response.ok) {
        await fetchRecommendations();
      }
    } catch (error) {
      console.error('Error updating recommendation status:', error);
    }
  };

  const filteredRecommendations = recommendations.filter(rec => {
    const categoryMatch = selectedCategory === 'all' || rec.category === selectedCategory;
    const statusMatch = selectedStatus === 'all' || rec.status === selectedStatus;
    return categoryMatch && statusMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Strategy Recommendations</h2>
          <p className="text-muted-foreground">
            AI-powered recommendations to improve brand visibility and competitive positioning
          </p>
        </div>
      </div>

      <Tabs defaultValue="recommendations" className="space-y-4">
        <TabsList>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="playbooks">Strategy Playbooks</TabsTrigger>
          <TabsTrigger value="generate">Generate New</TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations" className="space-y-4">
          <div className="flex gap-4 items-center">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="content">Content</SelectItem>
                <SelectItem value="competitor">Competitor</SelectItem>
                <SelectItem value="authority">Authority</SelectItem>
                <SelectItem value="optimization">Optimization</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="dismissed">Dismissed</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={fetchRecommendations} disabled={loading}>
              Refresh
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-muted-foreground">Loading recommendations...</p>
            </div>
          ) : filteredRecommendations.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Recommendations Found</h3>
                <p className="text-muted-foreground mb-4">
                  Generate AI-powered strategy recommendations to improve your brand visibility.
                </p>
                <Button onClick={() => (document.querySelector('[value="generate"]') as HTMLButtonElement)?.click()}>
                  Generate Recommendations
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredRecommendations.map((recommendation) => (
                <Card key={recommendation.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {categoryIcons[recommendation.category]}
                        <CardTitle className="text-lg">{recommendation.title}</CardTitle>
                      </div>
                      <div className="flex gap-2">
                        <Badge className={priorityColors[recommendation.priority as keyof typeof priorityColors]}>
                          Priority {recommendation.priority}
                        </Badge>
                        <Badge className={impactColors[recommendation.expected_impact]}>
                          {recommendation.expected_impact} impact
                        </Badge>
                      </div>
                    </div>
                    <CardDescription>{recommendation.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {statusIcons[recommendation.status]}
                          <span className="text-sm font-medium capitalize">
                            {recommendation.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Confidence: {Math.round(recommendation.confidence_score * 100)}%
                        </div>
                      </div>

                      {recommendation.action_items.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold mb-2">Action Items:</h4>
                          <ul className="text-sm space-y-1">
                            {recommendation.action_items.map((item, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <span className="text-muted-foreground">•</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {recommendation.success_metrics.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold mb-2">Success Metrics:</h4>
                          <ul className="text-sm space-y-1">
                            {recommendation.success_metrics.map((metric, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <span className="text-muted-foreground">•</span>
                                {metric}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex gap-2">
                        {recommendation.status === 'pending' && (
                          <Button
                            size="sm"
                            onClick={() => updateRecommendationStatus(recommendation.id, 'in_progress')}
                          >
                            Start Implementation
                          </Button>
                        )}
                        {recommendation.status === 'in_progress' && (
                          <Button
                            size="sm"
                            onClick={() => updateRecommendationStatus(recommendation.id, 'completed')}
                          >
                            Mark Complete
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateRecommendationStatus(recommendation.id, 'dismissed')}
                        >
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="playbooks" className="space-y-4">
          {playbooks.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Strategy Playbooks</h3>
                <p className="text-muted-foreground mb-4">
                  Create comprehensive strategy playbooks combining all recommendation types.
                </p>
                <Button onClick={() => (document.querySelector('[value="generate"]') as HTMLButtonElement)?.click()}>
                  Create Playbook
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {playbooks.map((playbook) => (
                <Card key={playbook.id}>
                  <CardHeader>
                    <CardTitle>{playbook.title}</CardTitle>
                    <CardDescription>{playbook.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-primary">
                            {playbook.recommendations.length}
                          </div>
                          <div className="text-sm text-muted-foreground">Recommendations</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-primary">
                            {playbook.success_patterns.length}
                          </div>
                          <div className="text-sm text-muted-foreground">Success Patterns</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-primary">
                            {playbook.competitive_landscape.total_competitors}
                          </div>
                          <div className="text-sm text-muted-foreground">Competitors</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-primary">{playbook.industry}</div>
                          <div className="text-sm text-muted-foreground">Industry</div>
                        </div>
                      </div>

                      {playbook.success_patterns.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold mb-2">Success Patterns:</h4>
                          <div className="space-y-2">
                            {playbook.success_patterns.map((pattern, index) => (
                              <div key={index} className="bg-muted p-3 rounded-lg">
                                <div className="font-medium">{pattern.pattern}</div>
                                <div className="text-sm text-muted-foreground">
                                  {pattern.description}
                                </div>
                                <div className="text-sm font-medium text-green-600">
                                  Success Rate: {pattern.success_rate}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="generate" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generate Strategy Recommendations</CardTitle>
              <CardDescription>
                Create AI-powered recommendations to improve brand visibility and competitive positioning
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="brand-name">Brand Name</Label>
                  <Input
                    id="brand-name"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Enter brand name"
                  />
                </div>
                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="Enter industry"
                  />
                </div>
                <div>
                  <Label htmlFor="workspace-id">Workspace ID</Label>
                  <Input
                    id="workspace-id"
                    value={workspaceId}
                    onChange={(e) => setWorkspaceId(e.target.value)}
                    placeholder="Enter workspace ID"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5" />
                      Content Suggestions
                    </CardTitle>
                    <CardDescription>
                      Generate AI-powered content recommendations for better brand visibility
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={generateContentSuggestions} disabled={loading} className="w-full">
                      Generate Content Suggestions
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Competitor Analysis
                    </CardTitle>
                    <CardDescription>
                      Analyze competitor success patterns and identify opportunities
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={analyzeCompetitors} disabled={loading} className="w-full">
                      Analyze Competitors
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Star className="h-5 w-5" />
                      Authority Improvements
                    </CardTitle>
                    <CardDescription>
                      Generate recommendations for improving source authority and citations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={generateAuthorityImprovements} disabled={loading} className="w-full">
                      Generate Authority Improvements
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Complete Playbook
                    </CardTitle>
                    <CardDescription>
                      Create comprehensive strategy playbook combining all recommendation types
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={createStrategyPlaybook} disabled={loading} className="w-full">
                      Create Strategy Playbook
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StrategyRecommendations;
