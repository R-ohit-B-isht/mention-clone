export interface Workspace {
  id: string
  name: string
  description: string
  status: 'active' | 'inactive'
  members: number
  mentions: number
  growth: number
  createdAt: string
  updatedAt: string
}

export interface Brand {
  id: string
  name: string
  industry: string
  competitors: string[]
  workspaceId: string
  monitoringGoals: string[]
  createdAt: string
}

export interface WorkspaceSettings {
  id: string
  workspaceId: string
  aiModelsEnabled: string[]
  notificationSettings: {
    email: boolean
    slack: boolean
    webhook?: string
  }
  analysisFrequency: 'hourly' | 'daily' | 'weekly'
}
