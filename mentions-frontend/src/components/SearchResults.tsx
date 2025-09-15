import { motion } from 'framer-motion'
import { Search, ArrowLeft, Filter, Calendar, TrendingUp, MessageSquare } from 'lucide-react'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'

interface SearchResult {
  id: string
  type: 'mention' | 'competitor' | 'insight'
  title: string
  content: string
  source: string
  timestamp: string
  sentiment: 'positive' | 'neutral' | 'negative'
  relevanceScore: number
}

interface SearchResultsProps {
  query: string
  results: SearchResult[]
  isLoading: boolean
  onBack: () => void
  onFilter: () => void
}

function SearchResults({ query, results, isLoading, onBack, onFilter }: SearchResultsProps) {
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-900/50 text-green-400'
      case 'negative': return 'bg-red-900/50 text-red-400'
      default: return 'text-gray-400'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'mention': return MessageSquare
      case 'competitor': return TrendingUp
      case 'insight': return Search
      default: return Search
    }
  }

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={onBack} className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="h-6 bg-gray-700 rounded animate-pulse w-48"></div>
          </div>
        </div>
        
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="bg-gray-800/50 border-gray-700 animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-700 rounded w-full"></div>
                  <div className="h-3 bg-gray-700 rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onBack} 
            className="text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h2 className="text-xl font-semibold text-white">
              Search Results for "{query}"
            </h2>
            <p className="text-sm text-gray-400">
              Found {results.length} results
            </p>
          </div>
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onFilter}
          className="text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <Filter className="w-4 h-4 mr-2" />
          Filter Results
        </Button>
      </div>

      {results.length === 0 ? (
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="w-12 h-12 text-gray-500 mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No results found</h3>
            <p className="text-gray-400 text-center max-w-md">
              Try adjusting your search terms or filters to find what you're looking for.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {results.map((result) => {
            const TypeIcon = getTypeIcon(result.type)
            
            return (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="bg-gray-800/50 border-gray-700 hover:border-gray-600 transition-colors cursor-pointer">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-violet-600/20 rounded-lg">
                          <TypeIcon className="w-4 h-4 text-violet-400" />
                        </div>
                        <div>
                          <CardTitle className="text-white text-base font-medium">
                            {result.title}
                          </CardTitle>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="secondary" className="text-xs">
                              {result.type}
                            </Badge>
                            <Badge className={`text-xs ${getSentimentColor(result.sentiment)}`}>
                              {result.sentiment}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {result.relevanceScore}% match
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-xs text-gray-400">{result.source}</p>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Calendar className="w-3 h-3 mr-1" />
                          {result.timestamp}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {result.content}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

export default SearchResults;
