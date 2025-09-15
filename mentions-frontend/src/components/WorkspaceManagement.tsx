import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Users, Activity, Settings, MoreVertical } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Avatar, AvatarFallback } from './ui/avatar'
import { Badge } from './ui/badge'
import { API_BASE_URL } from '../config/constants'

interface Workspace {
  id: string
  name: string
  members: number
  status: 'active' | 'pending' | 'inactive'
  mentions: number
  growth: number
}

interface TeamActivity {
  id: string
  user: string
  action: string
  workspace: string
  time: string
}

export function WorkspaceManagement() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [activities, setActivities] = useState<TeamActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadWorkspaceData = async () => {
      try {
        const [workspacesRes, activitiesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/workspaces`),
          fetch(`${API_BASE_URL}/api/workspaces/activity`)
        ])
        
        if (workspacesRes.ok && activitiesRes.ok) {
          const workspacesData = await workspacesRes.json()
          const activitiesData = await activitiesRes.json()
          setWorkspaces(workspacesData)
          setActivities(activitiesData)
        }
      } catch (error) {
        console.error('Failed to load workspace data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadWorkspaceData()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-900/50 text-green-400'
      case 'pending': return 'bg-yellow-900/50 text-yellow-400'
      default: return 'text-gray-400'
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Workspace Management</h2>
            <p className="text-gray-400 mt-1">Loading workspace data...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 animate-pulse">
              <div className="h-4 bg-gray-700 rounded w-3/4 mb-4"></div>
              <div className="h-3 bg-gray-700 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Workspace Management</h2>
          <p className="text-gray-400 mt-1">Manage your workspaces and team collaboration</p>
        </div>
        <Button className="bg-violet-600 hover:bg-violet-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          New Workspace
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workspaces.map((workspace, index) => (
          <motion.div
            key={workspace.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-gray-800/50 border-gray-700 hover:bg-gray-800/70 transition-colors cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">{workspace.name}</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(workspace.status)}>
                      {workspace.status}
                    </Badge>
                    <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <CardDescription className="text-gray-400 flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  {workspace.members} member{workspace.members !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Total Mentions</span>
                    <span className="text-white font-medium">{workspace.mentions.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Growth</span>
                    <span className={`font-medium ${workspace.growth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {workspace.growth >= 0 ? '+' : ''}{workspace.growth}%
                    </span>
                  </div>
                  <div className="pt-2">
                    <Button variant="outline" size="sm" className="w-full border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white">
                      <Settings className="w-4 h-4 mr-2" />
                      Manage
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="bg-gray-800/50 border-gray-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Team Activity
              </CardTitle>
              <CardDescription className="text-gray-400">Recent workspace activity</CardDescription>
            </div>
            <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white">
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3 p-3 rounded-lg transition-colors"
                style={{ backgroundColor: '#111111' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#222222'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#111111'}
              >
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-violet-600 text-white text-xs">
                    {activity.user.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm text-white">
                    <span className="font-medium">{activity.user}</span> {activity.action} in{' '}
                    <span className="text-violet-400">{activity.workspace}</span>
                  </p>
                  <p className="text-xs text-gray-400">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
