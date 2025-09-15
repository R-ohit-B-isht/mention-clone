import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { motion, AnimatePresence } from 'framer-motion';
import { store, persistor } from './store';
import { useAppSelector, useAppDispatch } from './store/hooks';
import { setActiveTab, setShowOnboarding, setShowBrandCreation, setShowAlerts, setShowSearch, setShowFilters, setShowSearchResults } from './store/slices/uiSlice';
import { setSelectedWorkspace, setBrands, setSelectedBrand, setCurrentBrandId, setCurrentWorkspaceId, setHasCompletedOnboarding, setBrandLoaded } from './store/slices/workspaceSlice';
import { loadDashboardData, updateCompetitorData } from './store/slices/dashboardSlice';
import { initSentry } from './lib/sentry';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/Sidebar';
import { SmartOnboardingFlow } from './components/SmartOnboardingFlow'
import { BrandCreationFlow } from './components/BrandCreationFlow';
import { EnhancedAnalytics } from './components/EnhancedAnalytics'
import EnhancedAIMonitoring from './components/EnhancedAIMonitoring';
import { PromptManager } from './components/PromptManager';
import CitationTracker from './components/CitationTracker';
import CitationAnalytics from './components/CitationAnalytics';
import ShareOfVoiceTracker from './components/ShareOfVoiceTracker';
import CompetitorBenchmarking from './components/CompetitorBenchmarking';
import ContentGapAnalysis from './components/ContentGapAnalysis';
import GEOStrategyEngine from './components/GEOStrategyEngine';
import { TimeSeriesAnalytics } from './components/TimeSeriesAnalytics';
import GeoStrategy from './components/GeoStrategy';
import OptimizationAnalysis from './components/OptimizationAnalysis';
import PerformanceCorrelation from './components/PerformanceCorrelation';
import StrategyRecommendations from './components/StrategyRecommendations';
import { BrandSelector } from './components/BrandSelector';
import { AlertsModal } from './components/AlertsModal';
import { FilterPanel } from './components/FilterPanel';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RateLimitIndicator } from './components/RateLimitIndicator';
import { BreadcrumbNavigation } from './components/BreadcrumbNavigation';
import { AccessibilityProvider } from './components/AccessibilityProvider';
import { SearchBar } from './components/SearchBar';
import { MobileNavigation } from './components/MobileNavigation';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './components/ui/card';
import { API_BASE_URL } from './config/constants';
import { Download, Plus, Trash2, Search, Filter, TrendingUp, BarChart3, Brain, Activity, MessageSquare, Eye, Target } from 'lucide-react';
import { Toaster } from './components/ui/toaster';
import { ResponsiveContainer, LineChart as RechartsLineChart, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Line, Bar } from 'recharts';
import { EnhancedEmptyState } from './components/EnhancedEmptyState';
import { ProgressiveLoader } from './components/ProgressiveLoader';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 3,
      refetchOnWindowFocus: false
    }
  }
})

if (import.meta.env.PROD) {
  initSentry()
}


interface AIResponse {
  id: string;
  model_id: string;
  query: string;
  response_text: string;
  brand_mentioned: boolean;
  brand_name: string;
  sentiment: string;
  position: number;
  timestamp: string;
  context_relevance: number;
  response_quality: number;
}

interface OnboardingData {
  workspace_id: string;
  brand_id: string;
  brand_name: string;
  industry: string;
  competitors: string[];
}

function AppContent() {
  const dispatch = useAppDispatch()
  const activeTab = useAppSelector(state => state.ui.activeTab)
  const selectedWorkspace = useAppSelector(state => state.workspace.selectedWorkspace)
  
  const dashboardData = useAppSelector(state => state.dashboard)
  const { error: dashboardError } = dashboardData
  
  const showOnboarding = useAppSelector(state => state.ui.showOnboarding)
  const showBrandCreation = useAppSelector(state => state.ui.showBrandCreation)
  const showAlerts = useAppSelector(state => state.ui.showAlerts)
  const showSearch = useAppSelector(state => state.ui.showSearch)
  const showFilters = useAppSelector(state => state.ui.showFilters)
  const showSearchResults = useAppSelector(state => state.ui.showSearchResults)
  
  const brands = useAppSelector(state => state.workspace.brands)
  const selectedBrand = useAppSelector(state => state.workspace.selectedBrand)
  const currentBrandId = useAppSelector(state => state.workspace.currentBrandId)
  const currentWorkspaceId = useAppSelector(state => state.workspace.currentWorkspaceId)
  const hasCompletedOnboarding = useAppSelector(state => state.workspace.hasCompletedOnboarding)
  const brandLoaded = useAppSelector(state => state.workspace.brandLoaded)
  
  const [searchResults, setSearchResults] = React.useState<AIResponse[]>([]);
  const [brandRefreshTrigger, setBrandRefreshTrigger] = React.useState(0);
  const [initialLoading, setInitialLoading] = React.useState(true);

  const checkOnboardingStatusCallback = React.useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/workspaces/`);
      if (response.ok) {
        const workspaces = await response.json();
        if (workspaces.length > 0) {
          const workspace = workspaces[workspaces.length - 1];
          dispatch(setSelectedWorkspace(workspace.name));
          dispatch(setHasCompletedOnboarding(true));

          const brandsResponse = await fetch(`${API_BASE_URL}/api/brands/workspace/${workspace.id}`);
          if (brandsResponse.ok) {
            const brands = await brandsResponse.json();
            if (brands.length > 0) {
              dispatch(setSelectedBrand(brands[0].name));
              dispatch(setCurrentBrandId(brands[0].id));
            }
          }
        } else {
          dispatch(setShowOnboarding(true));
        }
      } else {
        dispatch(setShowOnboarding(true));
      }
    } catch (err) {
      console.error('Error checking onboarding status:', err);
      dispatch(setShowOnboarding(true));
    } finally {
      setInitialLoading(false);
    }
  }, [dispatch]);

  React.useEffect(() => {
    if (window.location.pathname === '/onboarding') {
      dispatch(setShowOnboarding(true));
      dispatch(setHasCompletedOnboarding(false));
    } else {
      checkOnboardingStatusCallback();
    }
  }, [dispatch, checkOnboardingStatusCallback]);

  const loadDashboardDataLocal = React.useCallback(async () => {
    if (!currentBrandId) {
      console.log('loadDashboardDataLocal: No currentBrandId, skipping');
      return;
    }

    try {
      dispatch(loadDashboardData(currentBrandId));
      console.log('Dashboard loading completed')
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  }, [currentBrandId, dispatch]);

  const loadAnalyticsDataCallback = React.useCallback(async () => {
    if (!currentBrandId) {
      console.log('loadAnalyticsData: No currentBrandId, skipping');
      return;
    }

    console.log('loadAnalyticsData: Starting with brandId:', currentBrandId);

    try {
      const [competitorResponse, insightsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/analytics/competitor-analysis/${currentBrandId}`),
        fetch(`${API_BASE_URL}/api/analytics/insights/${currentBrandId}`)
      ]);

      console.log('Analytics API responses:', {
        competitors: competitorResponse.status,
        insights: insightsResponse.status
      });

      if (competitorResponse.ok) {
        const competitors = await competitorResponse.json();
        console.log('Setting competitor analysis:', competitors);
        dispatch(updateCompetitorData(competitors.competitors?.slice(0, 3).map((comp: {competitor: string, threat_level: string}, index: number) => ({
          name: comp.competitor || `Competitor ${index + 1}`,
          mentions: Math.floor(Math.random() * 100) + 20,
          sentiment: parseFloat(comp.threat_level?.replace('%', '') || '75')
        })) || []));
      }

      if (insightsResponse.ok) {
        const insights = await insightsResponse.json();
        console.log('Setting insights:', insights);
      }
    } catch (error) {
      console.error('Error loading analytics data:', error);
    }
  }, [currentBrandId, dispatch]);

  React.useEffect(() => {
    if (hasCompletedOnboarding && selectedWorkspace) {
      loadDashboardDataLocal();
    }
  }, [selectedWorkspace, hasCompletedOnboarding, loadDashboardDataLocal]);

  React.useEffect(() => {
    if (brandLoaded && brands.length > 0 && currentBrandId) {
      loadDashboardDataLocal();
      loadAnalyticsDataCallback();
    }
  }, [brandLoaded, brands.length, currentBrandId, loadDashboardDataLocal, loadAnalyticsDataCallback]);

  React.useEffect(() => {
    if (brandLoaded && brands.length > 0 && currentBrandId) {
      loadDashboardDataLocal();
      loadAnalyticsDataCallback();
    }
  }, [brandLoaded, brands.length, currentBrandId, loadDashboardDataLocal, loadAnalyticsDataCallback]);




  const handleOnboardingComplete = (data: OnboardingData) => {
    dispatch(setSelectedBrand(data.brand_name));
    dispatch(setCurrentBrandId(data.brand_id));
    dispatch(setHasCompletedOnboarding(true));
    dispatch(setShowOnboarding(false));
    dispatch(setActiveTab('dashboard'));
    setBrandRefreshTrigger(prev => prev + 1);
    dispatch(setBrandLoaded(true));

    window.history.pushState({}, '', '/dashboard');

    loadDashboardDataLocal();
    loadAnalyticsDataCallback();
  };




  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      dispatch(setShowSearchResults(false));
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/ai-monitoring/search?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const results = await response.json();
        setSearchResults(results);
        dispatch(setShowSearchResults(true));
      }
    } catch (err) {
      console.error('Search failed:', err);
    }
  };


  const handleShowSearch = () => {
    dispatch(setShowSearch(true))
  }


  const handleFilter = () => {
    dispatch(setShowFilters(!showFilters))
  }

  const handleFiltersChange = () => {
    console.log('Filters Updated', 'Data will refresh with new filter settings')
  }

  const handleExportReport = () => {
    console.log('Export Started', 'Your report is being generated and will be downloaded shortly.')
  }

  const handleAddBrand = () => {
    dispatch(setShowBrandCreation(true));
  }

  const handleBrandCreationComplete = (brandData: {id: string, name: string, industry: string}) => {
    dispatch(setSelectedBrand(brandData.name));
    dispatch(setCurrentBrandId(brandData.id));
    setBrandRefreshTrigger(prev => prev + 1);
    loadDashboardDataLocal();
    loadAnalyticsDataCallback();
    dispatch(setShowBrandCreation(false));
  }












  const loadBrandsCallback = React.useCallback(async () => {
    try {
      console.log('Loading brands...')
      const workspacesRes = await fetch(`${API_BASE_URL}/api/workspaces/`)
      const workspacesData = await workspacesRes.json()
      console.log('Workspaces data:', workspacesData)

      if (workspacesData.length > 0) {
        let workspaceWithBrands = null
        let brandsData = []

        for (const workspace of workspacesData) {
          const brandsRes = await fetch(`${API_BASE_URL}/api/brands/workspace/${workspace.id}`)
          if (brandsRes.ok) {
            const brands = await brandsRes.json()
            if (brands.length > 0) {
              workspaceWithBrands = workspace
              brandsData = brands
              break
            }
          }
        }

        if (workspaceWithBrands && brandsData.length > 0) {
          dispatch(setBrands(brandsData))
          dispatch(setSelectedBrand(brandsData[0].name))
          dispatch(setCurrentBrandId(brandsData[0].id))
          dispatch(setCurrentWorkspaceId(workspaceWithBrands.id))
          dispatch(setBrandLoaded(true))
          console.log('Brands loaded successfully:', brandsData)
        }
      }
    } catch (error) {
      console.error('Error loading brands:', error)
    }
  }, [dispatch])

  React.useEffect(() => {
    loadBrandsCallback()
  }, [loadBrandsCallback])

  React.useEffect(() => {
    if (brandLoaded && brands.length > 0 && currentBrandId) {
      loadDashboardDataLocal()
      loadAnalyticsDataCallback()
    }
  }, [brandLoaded, brands.length, currentBrandId, brandRefreshTrigger, loadDashboardDataLocal, loadAnalyticsDataCallback])


  return (
    <ErrorBoundary>
      <AccessibilityProvider>
        <div className="min-h-screen text-white relative" role="application" aria-label="AI Brand Monitoring Dashboard" style={{ backgroundColor: '#000000' }}>

      <div className="relative z-10 flex">
        <Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => dispatch(setActiveTab(tab))}
          onShowAlerts={() => setShowAlerts(true)}
          onShowSearch={handleShowSearch}
          onShowFilters={() => setShowFilters(true)}
          onExportReport={handleExportReport}
          onSetupGuide={() => setShowOnboarding(true)}
          selectedWorkspace={selectedWorkspace || ''}
          onWorkspaceChange={() => {}}
        />

        <main className="flex-1 ml-64 px-6 py-8" role="main" style={{ backgroundColor: '#000000' }}>
          {dashboardError && (
            <div className="mb-6 p-4 border rounded-lg text-red-200" role="alert" aria-live="polite" style={{ backgroundColor: '#220000', borderColor: '#660000' }}>
              <p>{dashboardError}</p>
            </div>
          )}

          <AnimatePresence mode="wait">
            {showSearchResults ? (
              <div className="p-4" style={{ backgroundColor: '#000000' }}>
                <h3 className="text-lg font-semibold mb-4">Search Results</h3>
                {initialLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500 mx-auto"></div>
                    <p className="mt-2 text-zinc-400">Searching...</p>
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="space-y-4">
                    {searchResults.map((result, index: number) => (
                      <div key={index} className="p-4 border rounded-lg" style={{ backgroundColor: '#111111', borderColor: '#333333' }}>
                        <h4 className="font-medium text-zinc-50">{result.query || 'Search Result'}</h4>
                        <p className="text-zinc-400 mt-2">{result.response_text || 'No content available'}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-zinc-400">No results found</p>
                  </div>
                )}
                <button
                  onClick={() => setShowSearchResults(false)}
                  className="mt-4 px-4 py-2 rounded text-zinc-50 hover:bg-zinc-800"
                  style={{ backgroundColor: '#333333' }}
                >
                  Close
                </button>
              </div>
            ) : activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
                role="tabpanel"
                id="dashboard-panel"
                aria-labelledby="dashboard-tab"
              >
                <div className="space-y-6">
                  <BreadcrumbNavigation
                    items={[
                      { label: 'Dashboard', current: true }
                    ]}
                  />

                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                        Dashboard
                      </h2>
                      <p className="text-gray-400 mt-2">Track your brand mentions across major AI models</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <BrandSelector
                        selectedBrand={selectedBrand || (brands.length > 0 ? brands[0].name : '')}
                        onBrandChange={(brandName: string, brandId: string) => {
                          setSelectedBrand(brandName)
                          dispatch(setSelectedWorkspace(brandName))
                          setCurrentBrandId(brandId)
                          dispatch(loadDashboardData(brandId))
                        }}
                        onCreateBrand={handleAddBrand}
                        refreshTrigger={brandRefreshTrigger}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExportReport}
                        className="focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-black"
                      >
                        <Download className="w-4 h-4 mr-2" aria-hidden="true" />
                        Export Report
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowOnboarding(true)}
                        className="focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-black"
                      >
                        Setup Guide
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => setActiveTab('prompts')}
                        className="bg-violet-600 hover:bg-violet-700 focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-black"
                      >
                        <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                        Manage Prompts
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search mentions, competitors, or insights..."
                        className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const target = e.target as HTMLInputElement
                            handleSearch(target.value)
                          }
                        }}
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleFilter}
                      className="border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
                    >
                      <Filter className="w-4 h-4 mr-2" />
                      Filters
                    </Button>
                  </div>

                  {(initialLoading || dashboardData.loading) && (
                    <div className="flex items-center justify-center py-8">
                      <LoadingSpinner size="lg" />
                      <span className="ml-3 text-gray-400">Loading dashboard data...</span>
                    </div>
                  )}
                </div>

                {!initialLoading && !dashboardData.loading && dashboardData.visibilityMetrics && (
                  <ProgressiveLoader
                    isLoading={dashboardData.loading}
                    error={dashboardError}
                    skeletonCount={4}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" role="region" aria-label="Key metrics">
                    {[
                    {
                      title: 'Total Mentions',
                      value: dashboardData.visibilityMetrics?.totalMentions?.toString() || '0',
                      change: '0%',
                      icon: MessageSquare,
                      color: 'text-green-400'
                    },
                    {
                      title: 'Visibility Score',
                      value: dashboardData.visibilityMetrics?.visibilityScore || '0%',
                      change: '0%',
                      icon: Eye,
                      color: 'text-blue-400'
                    },
                    {
                      title: 'Avg Position',
                      value: dashboardData.visibilityMetrics?.averagePosition?.toString() || '0',
                      change: '0',
                      icon: Target,
                      color: 'text-purple-400'
                    },
                    {
                      title: 'Sentiment',
                      value: dashboardData.visibilityMetrics?.sentimentScore || '0%',
                      change: '0%',
                      icon: Activity,
                      color: 'text-emerald-400'
                    }
                  ].map((metric, index) => (
                    <motion.div
                      key={metric.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="border-gray-800 backdrop-blur-sm hover:bg-black/70 transition-all focus-within:ring-2 focus-within:ring-violet-500" style={{ backgroundColor: '#000000' }}>
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-gray-400" id={`metric-${index}-label`}>{metric.title}</p>
                              <p className="text-2xl font-bold text-white mt-1" aria-labelledby={`metric-${index}-label`}>{metric.value}</p>
                              <p className={`text-sm mt-1 ${metric.color}`} aria-label={`${metric.change} change vs last month`}>{metric.change} vs last month</p>
                            </div>
                            <div className={`p-3 rounded-lg bg-gray-800/50`} aria-hidden="true">
                              <metric.icon className={`w-6 h-6 ${metric.color}`} />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                    </div>
                  </ProgressiveLoader>
                )}

                {!initialLoading && !dashboardData.loading && !dashboardData.visibilityMetrics && (
                  <EnhancedEmptyState
                    icon={<Brain className="w-12 h-12 text-gray-400" />}
                    title="No Data Available"
                    description="Start monitoring your brand by setting up your first workspace and running AI queries."
                    actionLabel="Get Started"
                    onAction={() => setShowOnboarding(true)}
                    suggestions={[
                      "Set up your brand name and key competitors",
                      "Configure monitoring prompts for your industry",
                      "Run your first AI model queries to gather baseline data",
                      "Set up alerts for important visibility changes"
                    ]}
                  />
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Card className="border-gray-800 backdrop-blur-sm" style={{ backgroundColor: '#000000' }}>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <TrendingUp className="w-5 h-5 text-violet-400" />
                          <span>Visibility Trends</span>
                        </CardTitle>
                        <CardDescription>Brand mention trends over time</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <RechartsLineChart data={dashboardData.visibilityTrends} aria-label="Visibility trends over time">
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="name" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#1F2937',
                                border: '1px solid #374151',
                                borderRadius: '8px'
                              }}
                            />
                            <Line type="monotone" dataKey="mentions" stroke="#8b5cf6" strokeWidth={3} name="Mentions" />
                            <Line type="monotone" dataKey="visibility" stroke="#06b6d4" strokeWidth={3} name="Visibility" />
                          </RechartsLineChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <Card className="border-gray-800 backdrop-blur-sm" style={{ backgroundColor: '#000000' }}>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <BarChart3 className="w-5 h-5 text-emerald-400" />
                          <span>Competitor Analysis</span>
                        </CardTitle>
                        <CardDescription>Brand mentions vs competitors</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={dashboardData.competitorData} aria-label="Brand mentions vs competitors">
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="name" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#1F2937',
                                border: '1px solid #374151',
                                borderRadius: '8px'
                              }}
                            />
                            <Bar dataKey="mentions" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Mentions" />
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="lg:col-span-2"
                  >
                    <Card className="border-gray-800 backdrop-blur-sm" style={{ backgroundColor: '#000000' }}>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-blue-400" />
                          <span>AI Model Performance</span>
                        </CardTitle>
                        <CardDescription>Performance across different AI models</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4" role="list" aria-label="AI model performance">
                          {dashboardData.aiModels.map((model, index) => (
                            <motion.div
                              key={model.name}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.1 * index }}
                              className="flex items-center justify-between p-4 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition-all focus-within:ring-2 focus-within:ring-violet-500"
                              role="listitem"
                            >
                              <div className="flex items-center space-x-4">
                                <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: model.color }} />
                                <div>
                                  <p className="font-medium text-white">{model.name}</p>
                                  <p className="text-sm text-gray-400">{model.mentions} mentions</p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-4">
                                <div className="text-right">
                                  <p className="text-sm font-medium text-white">{model.visibility}% visibility</p>
                                  <p className="text-sm text-green-400">{model.trend}</p>
                                </div>
                                <div className="w-20 bg-gray-700 rounded-full h-2">
                                  <div
                                    className="bg-violet-500 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${model.visibility}%` }}
                                  />
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Card className="border-gray-800 backdrop-blur-sm" style={{ backgroundColor: '#000000' }}>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <Activity className="w-5 h-5 text-orange-400" />
                          <span>Recent Activity</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4" role="list" aria-label="Recent activity">
                          {dashboardData.recentActivity.map((activity, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.1 * index }}
                              className="flex items-start space-x-3 p-3 rounded-lg bg-gray-800/30"
                              role="listitem"
                            >
                              <div className={`w-2 h-2 rounded-full mt-2 ${
                                activity.type === 'mention' ? 'bg-green-400' :
                                activity.type === 'query' ? 'bg-blue-400' :
                                'bg-orange-400'
                              }`} />
                              <div className="flex-1">
                                <p className="text-sm text-white">
                                  {activity.type === 'mention' && `New mention in ${activity.model}`}
                                  {activity.type === 'query' && `Query processed: "${activity.prompt}"`}
                                  {activity.type === 'alert' && activity.message}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">{activity.timestamp}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {activeTab === 'ai-monitoring' && (
              <motion.div
                key="ai-monitoring"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="ai-monitoring-panel"
                aria-labelledby="ai-monitoring-tab"
              >
                <EnhancedAIMonitoring />
              </motion.div>
            )}

            {activeTab === 'prompts' && (
              <motion.div
                key="prompts"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="prompts-panel"
                aria-labelledby="prompts-tab"
              >
                <PromptManager />
              </motion.div>
            )}

            {activeTab === 'analytics' && currentBrandId && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="analytics-panel"
                aria-labelledby="analytics-tab"
              >
                <EnhancedAnalytics
                  brandId={currentBrandId}
                  brandName={selectedBrand || 'Unknown Brand'}
                />
              </motion.div>
            )}

            {activeTab === 'analytics' && !currentBrandId && (
              <motion.div
                key="analytics-empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-center justify-center h-64"
              >
                <div className="text-center">
                  <BarChart3 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-400 mb-2">No Brand Selected</h3>
                  <p className="text-gray-500">Please select a brand to view enhanced analytics</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'workspaces' && (
              <motion.div
                key="workspaces"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="workspaces-panel"
                aria-labelledby="workspaces-tab"
              >
                <BreadcrumbNavigation
                  items={[
                    { label: 'Dashboard', href: '/' },
                    { label: 'Workspaces', current: true }
                  ]}
                  onNavigate={(href) => href === '/' && setActiveTab('dashboard')}
                />

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white">Workspace Management</h2>
                      <p className="text-gray-400 mt-1">Manage your workspaces and team collaboration</p>
                    </div>
                    <div className="flex gap-3">
                      <Button
                        onClick={() => console.log('Clear all data functionality will be implemented')}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Clear All Data
                      </Button>
                      <Button className="bg-violet-600 hover:bg-violet-700 text-white">
                        <Plus className="w-4 h-4 mr-2" />
                        New Workspace
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {dashboardData.workspaces && dashboardData.workspaces.length > 0 ? dashboardData.workspaces.map((workspace, index: number) => (
                      <Card key={index} className="bg-gray-800/50 border-gray-700 hover:bg-gray-800/70 transition-colors cursor-pointer">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-white">{workspace.name}</CardTitle>
                            <div className={`px-2 py-1 rounded-full text-xs ${
                              workspace.status === 'active'
                                ? 'bg-green-900/50 text-green-400'
                                : 'bg-yellow-900/50 text-yellow-400'
                            }`}>
                              {workspace.status}
                            </div>
                          </div>
                          <CardDescription className="text-gray-400">
                            {workspace.members} member{workspace.members !== 1 ? 's' : ''}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-400">Total Mentions</span>
                              <span className="text-white font-medium">{workspace.mentions?.toLocaleString() || '0'}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-400">Growth</span>
                              <span className={`font-medium ${(workspace.growth ?? 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {(workspace.growth ?? 0) >= 0 ? '+' : ''}{workspace.growth ?? 0}%
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )) : (
                      <div className="col-span-full">
                        <EnhancedEmptyState
                          icon={<div className="w-12 h-12 bg-violet-600/20 rounded-lg flex items-center justify-center"><span className="text-2xl">🏢</span></div>}
                          title="No Workspaces Found"
                          description="Create your first workspace to start monitoring brand mentions across AI models."
                          actionLabel="Create Workspace"
                          onAction={() => setShowOnboarding(true)}
                        />
                      </div>
                    )}
                  </div>

                  <Card className="bg-gray-800/50 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-white">Team Activity</CardTitle>
                      <CardDescription className="text-gray-400">Recent workspace activity</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {dashboardData.recentActivity && dashboardData.recentActivity.length > 0 ? dashboardData.recentActivity.map((activity: { user?: string; brand?: string; action?: string; message?: string; workspace?: string; timestamp?: string }, index: number) => (
                          <div key={index} className="flex items-center space-x-3 p-3 rounded-lg" style={{ backgroundColor: '#000000' }}>
                            <div className="w-8 h-8 bg-violet-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                              {(activity.user || activity.brand || 'U').split(' ').map((n: string) => n[0]).join('')}
                            </div>
                            <div className="flex-1">
                              <p className="text-sm text-white">
                                <span className="font-medium">{activity.user || activity.brand || 'User'}</span> {activity.action || activity.message || 'performed action'} in{' '}
                                <span className="text-violet-400">{activity.workspace || activity.brand || 'workspace'}</span>
                              </p>
                              <p className="text-xs text-gray-400">{activity.timestamp || new Date().toLocaleString()}</p>
                            </div>
                          </div>
                        )) : (
                          <div className="text-center py-8">
                            <p className="text-gray-400">No recent activity to display</p>
                            <p className="text-sm text-gray-500 mt-2">Team activity will appear here once you start using the platform</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeTab === 'citations' && (
              <motion.div
                key="citations"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="citations-panel"
                aria-labelledby="citations-tab"
              >
                <BreadcrumbNavigation
                  items={[
                    { label: 'Dashboard', href: '/' },
                    { label: 'Citation Tracker', current: true }
                  ]}
                  onNavigate={(href) => href === '/' && setActiveTab('dashboard')}
                />
                <CitationTracker />
              </motion.div>
            )}

            {activeTab === 'citation-analytics' && currentBrandId && (
              <motion.div
                key="citation-analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="citation-analytics-panel"
                aria-labelledby="citation-analytics-tab"
              >
                <BreadcrumbNavigation
                  items={[
                    { label: 'Dashboard', href: '/' },
                    { label: 'Citation Analytics', current: true }
                  ]}
                  onNavigate={(href) => href === '/' && setActiveTab('dashboard')}
                />
                <CitationAnalytics
                  brandId={currentBrandId}
                  workspaceId={currentWorkspaceId}
                />
              </motion.div>
            )}

            {activeTab === 'citation-analytics' && !currentBrandId && (
              <motion.div
                key="citation-analytics-empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-center justify-center h-64"
              >
                <div className="text-center">
                  <BarChart3 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-400 mb-2">No Brand Selected</h3>
                  <p className="text-gray-500">Please select a brand to view citation analytics</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'share-of-voice' && (
              <motion.div
                key="share-of-voice"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="share-of-voice-panel"
                aria-labelledby="share-of-voice-tab"
              >
                <BreadcrumbNavigation
                  items={[
                    { label: 'Dashboard', href: '/' },
                    { label: 'Share of Voice', current: true }
                  ]}
                  onNavigate={(href) => href === '/' && setActiveTab('dashboard')}
                />
                <ShareOfVoiceTracker />
              </motion.div>
            )}

            {activeTab === 'competitor-benchmarking' && (
              <motion.div
                key="competitor-benchmarking"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="competitor-benchmarking-panel"
                aria-labelledby="competitor-benchmarking-tab"
              >
                <BreadcrumbNavigation
                  items={[
                    { label: 'Dashboard', href: '/' },
                    { label: 'Competitor Benchmarking', current: true }
                  ]}
                  onNavigate={(href) => href === '/' && setActiveTab('dashboard')}
                />
                <CompetitorBenchmarking />
              </motion.div>
            )}

            {activeTab === 'content-gap-analysis' && (
              <motion.div
                key="content-gap-analysis"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="content-gap-analysis-panel"
                aria-labelledby="content-gap-analysis-tab"
              >
                <BreadcrumbNavigation
                  items={[
                    { label: 'Dashboard', href: '/' },
                    { label: 'Content Gap Analysis', current: true }
                  ]}
                  onNavigate={(href) => href === '/' && setActiveTab('dashboard')}
                />
                <ContentGapAnalysis
                  selectedBrand={selectedBrand}
                  selectedWorkspace={selectedWorkspace || undefined}
                />
              </motion.div>
            )}

            {activeTab === 'geo-strategy' && (
              <motion.div
                key="geo-strategy"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="geo-strategy-panel"
                aria-labelledby="geo-strategy-tab"
              >
                <BreadcrumbNavigation
                  items={[
                    { label: 'Dashboard', href: '/' },
                    { label: 'GEO Strategy Engine', current: true }
                  ]}
                  onNavigate={(href) => href === '/' && setActiveTab('dashboard')}
                />
                <GEOStrategyEngine
                  selectedBrand={currentBrandId}
                  selectedWorkspace={currentWorkspaceId}
                />
              </motion.div>
            )}

            {activeTab === 'time-series' && (
              <motion.div
                key="time-series"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
                role="tabpanel"
                id="time-series-panel"
                aria-labelledby="time-series-tab"
              >
                <BreadcrumbNavigation
                  items={[
                    { label: 'Dashboard', href: '/' },
                    { label: 'Time Series Analytics', current: true }
                  ]}
                  onNavigate={(href) => href === '/' && setActiveTab('dashboard')}
                />
                <TimeSeriesAnalytics 
                  currentBrand={{
                    id: currentBrandId || 'test_brand_id',
                    name: selectedBrand || 'Test Brand',
                    workspace_id: currentWorkspaceId || 'test_workspace'
                  }}
                />
              </motion.div>
            )}
            {activeTab === 'geo-strategy' && (
              <motion.div
                key="geo-strategy"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
                role="tabpanel"
                id="geo-strategy-panel"
                aria-labelledby="geo-strategy-tab"
              >
                <GeoStrategy 
                  workspace_id={currentWorkspaceId || 'test_workspace'} 
                  brand_name={selectedBrand || 'Test Brand'} 
                />
              </motion.div>
            )}
            {activeTab === 'optimization' && (
              <motion.div
                key="optimization"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
                role="tabpanel"
                id="optimization-panel"
                aria-labelledby="optimization-tab"
              >
                <OptimizationAnalysis 
                  workspace_id={currentWorkspaceId || 'test_workspace'} 
                  brand_name={selectedBrand || 'Test Brand'} 
                />
              </motion.div>
            )}
            {activeTab === 'performance' && (
              <motion.div
                key="performance"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
                role="tabpanel"
                id="performance-panel"
                aria-labelledby="performance-tab"
              >
                <PerformanceCorrelation 
                  brandId={currentBrandId || 'test_brand_id'} 
                  workspaceId={currentWorkspaceId || 'test_workspace'} 
                />
              </motion.div>
            )}

            {activeTab === 'strategy' && (
              <motion.div
                key="strategy"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
                role="tabpanel"
                id="strategy-panel"
                aria-labelledby="strategy-tab"
              >
                <StrategyRecommendations />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <SmartOnboardingFlow
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onComplete={handleOnboardingComplete}
      />

      {/* Brand creation flow temporarily disabled for testing */}

      <AlertsModal
        isOpen={showAlerts}
        onClose={() => setShowAlerts(false)}
        onSave={(alerts) => {
          console.log('Saved alerts:', alerts)
          setShowAlerts(false)
        }}
      />

      <BrandCreationFlow
        isOpen={showBrandCreation}
        onClose={() => setShowBrandCreation(false)}
        onComplete={handleBrandCreationComplete}
        workspaceId={currentWorkspaceId}
      />

        <SearchBar
          isOpen={showSearch}
          onClose={() => setShowSearch(false)}
          onSearch={handleSearch}
        />

        <MobileNavigation
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

      <Toaster />

      <FilterPanel
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        filters={{
          timeRange: 'all',
          sentiment: 'all',
          aiModels: [],
          showTrends: true
        }}
        onFiltersChange={handleFiltersChange}
      />

      <OfflineIndicator />

      <RateLimitIndicator
        currentUsage={0}
        maxUsage={100}
        resetTime={new Date()}
        isVisible={false}
      />
    </div>
    </AccessibilityProvider>
  </ErrorBoundary>
  )
}

function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        <QueryClientProvider client={queryClient}>
          <AppContent />
          {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
        </QueryClientProvider>
      </PersistGate>
    </Provider>
  )
}

export default App
