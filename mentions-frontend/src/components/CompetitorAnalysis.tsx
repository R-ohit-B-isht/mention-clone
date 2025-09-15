import { useState } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus, Eye, BarChart3, Users } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'

interface CompetitorData {
  name: string
  visibility: number
  change: number
  mentions: number
  sentiment: 'positive' | 'neutral' | 'negative'
  aiModels: string[]
  marketShare: number
}

interface CompetitorAnalysisProps {
  competitors: CompetitorData[]
  onAddCompetitor: () => void
  onViewDetails: (competitor: string) => void
}

export function CompetitorAnalysis({ 
  competitors, 
  onAddCompetitor, 
  onViewDetails 
}: CompetitorAnalysisProps) {
  const [selectedView, setSelectedView] = useState<'overview' | 'detailed'>('overview')

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-400'
      case 'negative': return 'text-red-400'
      default: return 'text-yellow-400'
    }
  }

  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="w-4 h-4 text-green-400" />
    if (change < 0) return <TrendingDown className="w-4 h-4 text-red-400" />
    return <Minus className="w-4 h-4 text-gray-400" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Competitor Analysis</h2>
          <p className="text-gray-400 mt-1">Monitor how your competitors perform across AI models</p>
        </div>
        <Button onClick={onAddCompetitor} className="bg-violet-600 hover:bg-violet-700">
          <Users className="w-4 h-4 mr-2" />
          Add Competitor
        </Button>
      </div>

      <Tabs value={selectedView} onValueChange={(value) => setSelectedView(value as 'overview' | 'detailed')}>
        <TabsList className="bg-gray-800 border-gray-700">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="detailed">Detailed Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4">
            {competitors.map((competitor, index) => (
              <motion.div
                key={competitor.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border-gray-700 hover:transition-colors" style={{ backgroundColor: '#000000' }}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <span className="text-white font-bold text-lg">
                            {competitor.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">{competitor.name}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="secondary" className={getSentimentColor(competitor.sentiment)}>
                              {competitor.sentiment}
                            </Badge>
                            <span className="text-sm text-gray-400">
                              {competitor.mentions} mentions
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6">
                        <div className="text-right">
                          <div className="flex items-center space-x-2">
                            <span className="text-2xl font-bold text-white">
                              {competitor.visibility}%
                            </span>
                            {getTrendIcon(competitor.change)}
                          </div>
                          <p className="text-sm text-gray-400">Visibility Score</p>
                        </div>

                        <div className="w-32">
                          <div className="flex justify-between text-sm text-gray-400 mb-1">
                            <span>Market Share</span>
                            <span>{competitor.marketShare}%</span>
                          </div>
                          <Progress 
                            value={competitor.marketShare} 
                            className="h-2 bg-gray-700"
                          />
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onViewDetails(competitor.name)}
                          className="border-gray-600 hover:bg-gray-700"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-700">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-400 mb-2">Active in AI Models:</p>
                          <div className="flex flex-wrap gap-2">
                            {competitor.aiModels.map((model) => (
                              <Badge key={model} variant="outline" className="text-xs">
                                {model}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-400">Change (7d)</p>
                          <p className={`text-lg font-semibold ${
                            competitor.change > 0 ? 'text-green-400' : 
                            competitor.change < 0 ? 'text-red-400' : 'text-gray-400'
                          }`}>
                            {competitor.change > 0 ? '+' : ''}{competitor.change}%
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-6">
          <Card className="border-gray-700" style={{ backgroundColor: '#000000' }}>
            <CardHeader>
              <CardTitle className="text-white">Competitive Landscape</CardTitle>
              <CardDescription>
                Detailed comparison across all tracked competitors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {competitors.map((competitor) => (
                  <div key={competitor.name} className="p-4 rounded-lg" style={{ backgroundColor: '#000000' }}>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-lg font-semibold text-white">{competitor.name}</h4>
                      <div className="flex items-center space-x-2">
                        <BarChart3 className="w-4 h-4 text-violet-400" />
                        <span className="text-violet-400 font-medium">{competitor.visibility}% visibility</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Mentions</p>
                        <p className="text-xl font-bold text-white">{competitor.mentions}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Sentiment</p>
                        <Badge className={getSentimentColor(competitor.sentiment)}>
                          {competitor.sentiment}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Market Share</p>
                        <div className="flex items-center space-x-2">
                          <Progress value={competitor.marketShare} className="flex-1 h-2" />
                          <span className="text-white font-medium">{competitor.marketShare}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
