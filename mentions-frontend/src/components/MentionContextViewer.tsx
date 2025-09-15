import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, ExternalLink, Copy, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Tabs, TabsList, TabsTrigger } from './ui/tabs'

interface MentionContext {
  id: string
  aiModel: string
  query: string
  response: string
  mentionText: string
  sentiment: 'positive' | 'neutral' | 'negative'
  position: number
  timestamp: string
  url?: string
}

interface MentionContextViewerProps {
  mentions: MentionContext[]
  onCopyResponse: (response: string) => void
}

export function MentionContextViewer({ 
  mentions, 
  onCopyResponse 
}: MentionContextViewerProps) {
  const [selectedMention, setSelectedMention] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'positive' | 'neutral' | 'negative'>('all')

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-900/50 text-green-400 border-green-500/50'
      case 'negative': return 'bg-red-900/50 text-red-400 border-red-500/50'
      default: return 'bg-yellow-900/50 text-yellow-400 border-yellow-500/50'
    }
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <ThumbsUp className="w-4 h-4" />
      case 'negative': return <ThumbsDown className="w-4 h-4" />
      default: return <MessageSquare className="w-4 h-4" />
    }
  }

  const filteredMentions = mentions.filter(mention => 
    filter === 'all' || mention.sentiment === filter
  )

  const highlightMention = (text: string, mentionText: string) => {
    if (!mentionText) return text
    const escapedMentionText = mentionText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`(${escapedMentionText})`, 'gi')
    return text.replace(regex, '<mark class="bg-violet-600/30 text-violet-300 px-1 rounded">$1</mark>')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Mention Context</h2>
          <p className="text-gray-400 mt-1">Review actual AI responses mentioning your brand</p>
        </div>
        
        <Tabs value={filter} onValueChange={(value) => setFilter(value as 'all' | 'positive' | 'neutral' | 'negative')}>
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="all">All ({mentions.length})</TabsTrigger>
            <TabsTrigger value="positive">
              Positive ({mentions.filter(m => m.sentiment === 'positive').length})
            </TabsTrigger>
            <TabsTrigger value="neutral">
              Neutral ({mentions.filter(m => m.sentiment === 'neutral').length})
            </TabsTrigger>
            <TabsTrigger value="negative">
              Negative ({mentions.filter(m => m.sentiment === 'negative').length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4">
        {filteredMentions.map((mention, index) => (
          <motion.div
            key={mention.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-gray-800/50 border-gray-700 hover:bg-gray-800/70 transition-colors">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Badge variant="outline" className="text-xs">
                      {mention.aiModel}
                    </Badge>
                    <Badge className={getSentimentColor(mention.sentiment)}>
                      {getSentimentIcon(mention.sentiment)}
                      <span className="ml-1 capitalize">{mention.sentiment}</span>
                    </Badge>
                    <span className="text-sm text-gray-400">
                      Position #{mention.position}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onCopyResponse(mention.response)}
                      className="text-gray-400 hover:text-white"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedMention(
                        selectedMention === mention.id ? null : mention.id
                      )}
                      className="text-gray-400 hover:text-white"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    {mention.url && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(mention.url, '_blank')}
                        className="text-gray-400 hover:text-white"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
                
                <CardTitle className="text-white text-lg">
                  Query: "{mention.query}"
                </CardTitle>
                <CardDescription className="text-gray-400">
                  {new Date(mention.timestamp).toLocaleDateString()} • {mention.aiModel}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">
                      Highlighted Mention:
                    </h4>
                    <div className="p-3 rounded-lg" style={{ backgroundColor: '#000000' }}>
                      <p 
                        className="text-gray-300 text-sm"
                        dangerouslySetInnerHTML={{
                          __html: highlightMention(mention.mentionText, mention.mentionText)
                        }}
                      />
                    </div>
                  </div>

                  <AnimatePresence>
                    {selectedMention === mention.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-t border-gray-700 pt-4"
                      >
                        <h4 className="text-sm font-semibold text-gray-300 mb-2">
                          Full AI Response:
                        </h4>
                        <div className="p-4 rounded-lg max-h-64 overflow-y-auto" style={{ backgroundColor: '#000000' }}>
                          <p 
                            className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap"
                            dangerouslySetInnerHTML={{
                              __html: highlightMention(mention.response, mention.mentionText)
                            }}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredMentions.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">
            No mentions found
          </h3>
          <p className="text-gray-400">
            {filter === 'all' 
              ? 'No AI responses contain mentions of your brand yet.'
              : `No ${filter} mentions found. Try adjusting the filter.`
            }
          </p>
        </div>
      )}
    </div>
  )
}
