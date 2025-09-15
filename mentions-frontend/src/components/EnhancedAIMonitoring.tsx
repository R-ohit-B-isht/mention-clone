import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Activity, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Brain,
  Server,
  RefreshCw
} from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie } from 'recharts';
import { API_BASE_URL } from '../config/constants';

interface PerformanceMetrics {
  total_queries: number;
  models: Record<string, {
    total_queries: number;
    success_rate: number;
    avg_response_time: number;
    min_response_time: number;
    max_response_time: number;
    error_count: number;
    avg_response_length: number;
    uptime_percentage: number;
  }>;
  overall_stats: {
    avg_response_time: number;
    success_rate: number;
    total_errors: number;
    queries_per_hour: number;
  };
}

interface ModelComparison {
  models: Array<{
    model_name: string;
    model_id: string;
    total_queries: number;
    successful_queries: number;
    availability_score: number;
    avg_response_time: number;
    response_quality_score: number;
    reliability_index: number;
    performance_grade: string;
  }>;
  comparison_metrics: {
    total_models_tested: number;
    best_performing_model: string;
    average_availability: number;
    average_response_time: number;
  };
}

interface HealthStatus {
  system_status: string;
  overall_uptime: number;
  models: Array<{
    model_name: string;
    model_id: string;
    status: string;
    uptime_percentage: number;
    avg_response_time: number;
    error_rate: number;
    last_query: number;
    queries_last_hour: number;
  }>;
  last_updated: number;
  monitoring_period: string;
}


export default function EnhancedAIMonitoring() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('1h');
  const [loading, setLoading] = useState(true);
  const [performanceData, setPerformanceData] = useState<PerformanceMetrics | null>(null);
  const [comparisonData, setComparisonData] = useState<ModelComparison | null>(null);
  const [healthData, setHealthData] = useState<HealthStatus | null>(null);

  const loadAIMonitoringData = async () => {
    setLoading(true);
    try {
      const [performanceResponse, comparisonResponse, healthResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/ai-monitoring/performance-metrics`),
        fetch(`${API_BASE_URL}/api/ai-monitoring/model-comparison`),
        fetch(`${API_BASE_URL}/api/ai-monitoring/health-status`)
      ]);

      if (performanceResponse.ok) {
        const performance = await performanceResponse.json();
        setPerformanceData(performance);
      }

      if (comparisonResponse.ok) {
        const comparison = await comparisonResponse.json();
        setComparisonData(comparison);
      }

      if (healthResponse.ok) {
        const health = await healthResponse.json();
        setHealthData(health);
      }
    } catch (error) {
      console.error('Failed to load AI monitoring data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAIMonitoringData();
    const interval = setInterval(loadAIMonitoringData, 30000);
    return () => clearInterval(interval);
  }, [selectedPeriod]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-400 bg-green-900/20';
      case 'degraded': return 'text-yellow-400 bg-yellow-900/20';
      case 'unhealthy': return 'text-red-400 bg-red-900/20';
      case 'inactive': return 'text-gray-400 bg-gray-900/20';
      default: return 'text-gray-400 bg-gray-900/20';
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-green-400 bg-green-900/20';
      case 'B': return 'text-yellow-400 bg-yellow-900/20';
      case 'C': return 'text-red-400 bg-red-900/20';
      default: return 'text-gray-400 bg-gray-900/20';
    }
  };

  const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Enhanced AI Monitoring</h2>
            <p className="text-gray-400">Real-time AI model performance and health monitoring</p>
          </div>
          <div className="animate-spin">
            <RefreshCw className="w-6 h-6 text-violet-400" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-800 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Enhanced AI Monitoring</h2>
          <p className="text-gray-400">Real-time AI model performance and health monitoring</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-32 bg-gray-800 border-gray-600">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-600">
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={loadAIMonitoringData}
            className="border-violet-600 text-violet-400 hover:bg-violet-600 hover:text-white"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-gray-800 border-gray-700">
          <TabsTrigger value="overview" className="data-[state=active]:bg-violet-600">
            Overview
          </TabsTrigger>
          <TabsTrigger value="performance" className="data-[state=active]:bg-violet-600">
            Performance
          </TabsTrigger>
          <TabsTrigger value="comparison" className="data-[state=active]:bg-violet-600">
            Model Comparison
          </TabsTrigger>
          <TabsTrigger value="health" className="data-[state=active]:bg-violet-600">
            Health Status
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400">Total Queries</p>
                    <p className="text-2xl font-bold text-white">
                      {performanceData?.total_queries || 0}
                    </p>
                  </div>
                  <Activity className="w-8 h-8 text-violet-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400">Success Rate</p>
                    <p className="text-2xl font-bold text-green-400">
                      {(performanceData?.overall_stats?.success_rate?.toFixed(1)) || '0'}%
                    </p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400">Avg Response Time</p>
                    <p className="text-2xl font-bold text-blue-400">
                      {(performanceData?.overall_stats?.avg_response_time?.toFixed(0)) || '0'}ms
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-blue-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400">System Health</p>
                    <p className={`text-2xl font-bold ${healthData?.system_status === 'healthy' ? 'text-green-400' : healthData?.system_status === 'degraded' ? 'text-yellow-400' : 'text-red-400'}`}>
                      {(healthData?.overall_uptime?.toFixed(1)) || '0'}%
                    </p>
                  </div>
                  <Server className="w-8 h-8 text-violet-400" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Brain className="w-5 h-5 mr-2" />
                AI Models Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {healthData?.models.map((model) => (
                  <div key={model.model_id} className="p-4 rounded-lg bg-gray-900/50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-white">{model.model_name}</h4>
                      <Badge className={getStatusColor(model.status)}>
                        {model.status}
                      </Badge>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Uptime:</span>
                        <span className="text-white">{model.uptime_percentage}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Avg Time:</span>
                        <span className="text-white">{model.avg_response_time}ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Queries/hr:</span>
                        <span className="text-white">{model.queries_last_hour}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Response Time by Model</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={Object.entries(performanceData?.models || {}).map(([id, data]) => ({
                    name: id.split('-')[0].toUpperCase(),
                    responseTime: data.avg_response_time,
                    successRate: data.success_rate
                  }))}>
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
                    <Bar dataKey="responseTime" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Success Rate Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={Object.entries(performanceData?.models || {}).map(([id, data], index) => ({
                        name: id.split('-')[0].toUpperCase(),
                        value: data.success_rate,
                        fill: COLORS[index % COLORS.length]
                      }))}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${(value?.toFixed?.(1)) || '0'}%`}
                    />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Detailed Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-2 text-gray-400">Model</th>
                      <th className="text-left py-2 text-gray-400">Queries</th>
                      <th className="text-left py-2 text-gray-400">Success Rate</th>
                      <th className="text-left py-2 text-gray-400">Avg Time</th>
                      <th className="text-left py-2 text-gray-400">Min Time</th>
                      <th className="text-left py-2 text-gray-400">Max Time</th>
                      <th className="text-left py-2 text-gray-400">Errors</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(performanceData?.models || {}).map(([id, data]) => (
                      <tr key={id} className="border-b border-gray-800">
                        <td className="py-2 text-white font-medium">{id.split('-')[0].toUpperCase()}</td>
                        <td className="py-2 text-gray-300">{data.total_queries}</td>
                        <td className="py-2">
                          <span className={`${(data.success_rate || 0) > 90 ? 'text-green-400' : (data.success_rate || 0) > 70 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {(data.success_rate?.toFixed?.(1)) || '0'}%
                          </span>
                        </td>
                        <td className="py-2 text-gray-300">{(data.avg_response_time?.toFixed?.(0)) || '0'}ms</td>
                        <td className="py-2 text-gray-300">{data.min_response_time}ms</td>
                        <td className="py-2 text-gray-300">{data.max_response_time}ms</td>
                        <td className="py-2 text-red-400">{data.error_count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-6">
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Model Performance Comparison</CardTitle>
              <CardDescription className="text-gray-400">
                Comparative analysis of AI model performance and reliability
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {comparisonData?.models.map((model, index) => (
                  <div key={model.model_id} className="p-4 rounded-lg bg-gray-900/50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold">
                          {index + 1}
                        </div>
                        <h4 className="text-lg font-medium text-white">{model.model_name}</h4>
                        <Badge className={getGradeColor(model.performance_grade)}>
                          Grade {model.performance_grade}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-400">Availability Score</p>
                        <p className="text-xl font-bold text-violet-400">{(model.availability_score?.toFixed?.(1)) || '0'}%</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-400">Total Queries</p>
                        <p className="text-white font-medium">{model.total_queries}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Success Rate</p>
                        <p className="text-green-400 font-medium">{(((model.successful_queries || 0) / (model.total_queries || 1)) * 100)?.toFixed?.(1) || '0'}%</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Avg Response Time</p>
                        <p className="text-blue-400 font-medium">{(model.avg_response_time?.toFixed?.(0)) || '0'}ms</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Quality Score</p>
                        <p className="text-yellow-400 font-medium">{(model.response_quality_score?.toFixed?.(1)) || '0'}/100</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Comparison Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-400">Models Tested</p>
                  <p className="text-2xl font-bold text-white">{comparisonData?.comparison_metrics.total_models_tested || 0}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-400">Best Performer</p>
                  <p className="text-lg font-bold text-violet-400">{comparisonData?.comparison_metrics.best_performing_model || 'N/A'}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-400">Avg Availability</p>
                  <p className="text-2xl font-bold text-green-400">{(comparisonData?.comparison_metrics?.average_availability?.toFixed?.(1)) || '0'}%</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-400">Avg Response Time</p>
                  <p className="text-2xl font-bold text-blue-400">{(comparisonData?.comparison_metrics?.average_response_time?.toFixed?.(0)) || '0'}ms</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="space-y-6">
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Real-time Health Monitoring
              </CardTitle>
              <CardDescription className="text-gray-400">
                Live status of AI services and infrastructure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {healthData?.models.map((model) => (
                  <div key={model.model_id} className="p-4 rounded-lg bg-gray-900/50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          model.status === 'healthy' ? 'bg-green-400' :
                          model.status === 'degraded' ? 'bg-yellow-400' :
                          model.status === 'unhealthy' ? 'bg-red-400' : 'bg-gray-400'
                        }`} />
                        <h4 className="text-lg font-medium text-white">{model.model_name}</h4>
                        <Badge className={getStatusColor(model.status)}>
                          {model.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-400">Last Query</p>
                        <p className="text-sm text-white">
                          {model.last_query ? new Date(model.last_query * 1000).toLocaleTimeString() : 'Never'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-400">Uptime</p>
                        <p className="text-green-400 font-medium">{model.uptime_percentage}%</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Error Rate</p>
                        <p className="text-red-400 font-medium">{model.error_rate}%</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Response Time</p>
                        <p className="text-blue-400 font-medium">{model.avg_response_time}ms</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Queries/Hour</p>
                        <p className="text-white font-medium">{model.queries_last_hour}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">System Health Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center ${
                    healthData?.system_status === 'healthy' ? 'bg-green-900/50' :
                    healthData?.system_status === 'degraded' ? 'bg-yellow-900/50' : 'bg-red-900/50'
                  }`}>
                    {healthData?.system_status === 'healthy' ? (
                      <CheckCircle className="w-8 h-8 text-green-400" />
                    ) : healthData?.system_status === 'degraded' ? (
                      <AlertTriangle className="w-8 h-8 text-yellow-400" />
                    ) : (
                      <AlertTriangle className="w-8 h-8 text-red-400" />
                    )}
                  </div>
                  <p className="text-sm text-gray-400">System Status</p>
                  <p className={`text-lg font-bold ${
                    healthData?.system_status === 'healthy' ? 'text-green-400' :
                    healthData?.system_status === 'degraded' ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {healthData?.system_status.toUpperCase()}
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-violet-900/50 mx-auto mb-3 flex items-center justify-center">
                    <TrendingUp className="w-8 h-8 text-violet-400" />
                  </div>
                  <p className="text-sm text-gray-400">Overall Uptime</p>
                  <p className="text-lg font-bold text-violet-400">{(healthData?.overall_uptime?.toFixed(1)) || '0'}%</p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-blue-900/50 mx-auto mb-3 flex items-center justify-center">
                    <Clock className="w-8 h-8 text-blue-400" />
                  </div>
                  <p className="text-sm text-gray-400">Monitoring Period</p>
                  <p className="text-lg font-bold text-blue-400">{healthData?.monitoring_period}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
