import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ExternalLink, Search, Filter, TrendingUp, Award, Globe, ChevronDown, ChevronUp } from 'lucide-react';
import { API_BASE_URL } from '../config/constants';

interface Citation {
  id: string;
  text: string;
  url?: string;
  source_name: string;
  citation_type: string;
  quality_score: number;
  authority_score: number;
  relevance_score: number;
  citation_quality: string;
  domain?: string;
  domain_authority?: number;
  is_clickable: boolean;
  is_direct_mention: boolean;
  context_before: string;
  context_after: string;
  position_in_response: number;
}

interface CitationData {
  execution_id: string;
  citations: Citation[];
  total_citations: number;
  citation_types: string[];
  average_quality: number;
  clickable_citations: number;
}

interface CitationAnalytics {
  total_citations: number;
  unique_sources: number;
  average_quality_score: number;
  citation_type_distribution: Record<string, number>;
  top_sources: Array<{ source: string; count: number; quality: number }>;
  source_diversity_score: number;
}

const CitationTracker: React.FC = () => {
  const [citationData, setCitationData] = useState<CitationData | null>(null);
  const [, setAnalytics] = useState<CitationAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedQuality, setSelectedQuality] = useState('all');
  const [expandedCitations, setExpandedCitations] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchCitationData = async () => {
      setLoading(true);
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const brandId = urlParams.get('brand_id') || '84c8a436-48a3-4d98-8227-10f7e824a555';
        const workspaceId = urlParams.get('workspace_id') || 'a030f330-875c-4461-8e90-ffc1307e599e';
        
        const response = await fetch(`${API_BASE_URL}/api/citations/${brandId}?workspace_id=${workspaceId}`);
        if (response.ok) {
          const data = await response.json();
          setCitationData({
            execution_id: 'brand_citations',
            citations: data.citations || [],
            total_citations: data.total_citations || 0,
            citation_types: data.citation_types || [],
            average_quality: data.average_quality || 0,
            clickable_citations: data.clickable_citations || 0
          });
          console.log('Citation data loaded:', data);
          
          if (data.citations && data.citations.length > 0) {
            await fetchAnalytics(brandId);
          }
        } else {
          console.error('Citation API error:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Failed to fetch citation data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCitationData();
  }, []);

  const fetchAnalytics = async (brandId: string) => {
    try {
      const workspaceId = 'a030f330-875c-4461-8e90-ffc1307e599e';
      const response = await fetch(`${API_BASE_URL}/api/citation-analytics/analytics/${brandId}?workspace_id=${workspaceId}`);
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
        console.log('Citation analytics loaded:', data);
      } else {
        console.error('Citation analytics API error:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Failed to fetch citation analytics:', error);
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'high': return 'bg-green-900/50 text-green-400 border-gray-800';
      case 'medium': return 'bg-yellow-900/50 text-yellow-400 border-gray-800';
      case 'low': return 'bg-red-900/50 text-red-400 border-gray-800';
      default: return 'bg-gray-800/50 text-gray-300 border-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'url': return <ExternalLink className="w-4 h-4" />;
      case 'source_attribution': return <Award className="w-4 h-4" />;
      case 'academic_reference': return <Globe className="w-4 h-4" />;
      default: return <Globe className="w-4 h-4" />;
    }
  };

  const toggleCitationExpansion = (citationId: string) => {
    const newExpanded = new Set(expandedCitations);
    if (newExpanded.has(citationId)) {
      newExpanded.delete(citationId);
    } else {
      newExpanded.add(citationId);
    }
    setExpandedCitations(newExpanded);
  };

  const filteredCitations = citationData?.citations.filter(citation => {
    const matchesSearch = citation.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         citation.source_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || citation.citation_type === selectedType;
    const matchesQuality = selectedQuality === 'all' || citation.citation_quality === selectedQuality;
    
    return matchesSearch && matchesType && matchesQuality;
  }) || [];

  return (
    <div className="space-y-6 p-6 bg-white dark:bg-black min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Citation Tracker
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track and analyze citations from AI responses
          </p>
        </div>
      </div>

      <Tabs defaultValue="citations" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-white dark:bg-gray-800/50 shadow-sm border border-gray-200 dark:border-gray-800">
          <TabsTrigger 
            value="citations"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30 text-gray-400 hover:text-white hover:bg-gray-800/50"
          >
            Citations
          </TabsTrigger>
          <TabsTrigger 
            value="analytics"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30 text-gray-400 hover:text-white hover:bg-gray-800/50"
          >
            Analytics
          </TabsTrigger>
          <TabsTrigger 
            value="sources"
            className="data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400 data-[state=active]:border data-[state=active]:border-violet-500/30 text-gray-400 hover:text-white hover:bg-gray-800/50"
          >
            Source Analysis
          </TabsTrigger>
        </TabsList>

        <TabsContent value="citations" className="space-y-6">
          <Card className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-64">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search citations or sources..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-800 focus:border-violet-500 dark:focus:border-violet-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    />
                  </div>
                </div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white"
                >
                  <option value="all">All Types</option>
                  <option value="url">URLs</option>
                  <option value="source_attribution">Source Attribution</option>
                  <option value="academic_reference">Academic Reference</option>
                </select>
                <select
                  value={selectedQuality}
                  onChange={(e) => setSelectedQuality(e.target.value)}
                  className="px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white"
                >
                  <option value="all">All Quality</option>
                  <option value="high">High Quality</option>
                  <option value="medium">Medium Quality</option>
                  <option value="low">Low Quality</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <Card className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400 mx-auto mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-400">Loading citation data...</p>
                </div>
              </CardContent>
            </Card>
          ) : citationData ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        {citationData.total_citations}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total Citations</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        {citationData.clickable_citations}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Clickable Links</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        {citationData.average_quality.toFixed(2)}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Avg Quality</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        {citationData.citation_types.length}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Citation Types</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                {filteredCitations.map((citation) => (
                  <Card key={citation.id} className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <Badge className={getQualityColor(citation.citation_quality)}>
                            {getTypeIcon(citation.citation_type)}
                            <span className="ml-1 capitalize">{citation.citation_quality}</span>
                          </Badge>
                          {citation.is_clickable && (
                            <Badge className="bg-gray-100 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800">
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Clickable
                            </Badge>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleCitationExpansion(citation.id)}
                          className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800/50"
                        >
                          {expandedCitations.has(citation.id) ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </Button>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">Citation Text</p>
                          <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-800">
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                              "{citation.text}"
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">Source: </span>
                            <span className="text-gray-900 dark:text-white">{citation.source_name}</span>
                            {citation.url && (
                              <a 
                                href={citation.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="ml-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white"
                              >
                                <ExternalLink className="w-3 h-3 inline" />
                              </a>
                            )}
                          </div>
                        </div>

                        {expandedCitations.has(citation.id) && (
                          <div className="mt-4 space-y-4 border-t border-gray-200 dark:border-gray-800 pt-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Quality Score</p>
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-gray-200 dark:bg-gray-800 rounded-full h-3">
                                    <div
                                      className="bg-gray-600 dark:bg-gray-400 h-3 rounded-full transition-all duration-300"
                                      style={{ width: `${citation.quality_score * 100}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">{(citation.quality_score * 100).toFixed(0)}%</span>
                                </div>
                              </div>
                              <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Authority</p>
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-gray-200 dark:bg-gray-800 rounded-full h-3">
                                    <div
                                      className="bg-gray-600 dark:bg-gray-400 h-3 rounded-full transition-all duration-300"
                                      style={{ width: `${citation.authority_score * 100}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">{(citation.authority_score * 100).toFixed(0)}%</span>
                                </div>
                              </div>
                              <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Relevance</p>
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-gray-200 dark:bg-gray-800 rounded-full h-3">
                                    <div
                                      className="bg-gray-600 dark:bg-gray-400 h-3 rounded-full transition-all duration-300"
                                      style={{ width: `${citation.relevance_score * 100}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">{(citation.relevance_score * 100).toFixed(0)}%</span>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-800">
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-medium">Context</p>
                              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                {citation.context_before}
                                <span className="bg-gray-200 dark:bg-gray-800/50 px-2 py-1 rounded font-medium text-gray-900 dark:text-white">{citation.text}</span>
                                {citation.context_after}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <Card className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">No citations found. Citations are generated automatically when you create brands and run AI analysis during onboarding.</p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedType('all');
                      setSelectedQuality('all');
                    }}
                    className="mt-2 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800/50"
                  >
                    Clear Filters
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
            <CardHeader className="bg-gray-800/50 border-b border-gray-800">
              <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
                <TrendingUp className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                Citation Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="text-center py-12">
                <div className="bg-gray-800/50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                  <TrendingUp className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  Advanced Analytics Coming Soon
                </h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto leading-relaxed mb-6">
                  Detailed citation analytics, trend analysis, and performance insights will be available here.
                </p>
                <Button
                  variant="outline"
                  disabled
                  className="border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800/50"
                >
                  View Analytics
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sources" className="space-y-6">
          <Card className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
            <CardHeader className="bg-gray-800/50 border-b border-gray-800">
              <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
                <Globe className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                Source Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="text-center py-12">
                <div className="bg-gray-800/50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                  <Globe className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  Source Analysis Dashboard
                </h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto leading-relaxed mb-6">
                  Comprehensive source analysis including domain authority, citation networks, and source diversity metrics.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                  <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-800">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Source Diversity</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Track variety of citation sources</p>
                  </div>
                  <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-800">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Authority Metrics</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Analyze domain authority scores</p>
                  </div>
                  <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-800">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Citation Networks</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Map citation relationships</p>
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

export default CitationTracker;
