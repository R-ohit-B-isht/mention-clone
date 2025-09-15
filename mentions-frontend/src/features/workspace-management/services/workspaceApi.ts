import { Workspace, Brand, WorkspaceSettings } from '../types/workspace.types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const workspaceApi = {
  getWorkspaces: async (): Promise<Workspace[]> => {
    const response = await fetch(`${API_BASE_URL}/api/workspaces`)
    if (!response.ok) throw new Error('Failed to fetch workspaces')
    return response.json()
  },

  createWorkspace: async (workspace: Omit<Workspace, 'id' | 'createdAt' | 'updatedAt'>): Promise<Workspace> => {
    const response = await fetch(`${API_BASE_URL}/api/workspaces`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workspace)
    })
    if (!response.ok) throw new Error('Failed to create workspace')
    return response.json()
  },

  getBrands: async (workspaceId: string): Promise<Brand[]> => {
    const response = await fetch(`${API_BASE_URL}/api/brands?workspace_id=${workspaceId}`)
    if (!response.ok) throw new Error('Failed to fetch brands')
    return response.json()
  },

  createBrand: async (brand: Omit<Brand, 'id' | 'createdAt'>): Promise<Brand> => {
    const response = await fetch(`${API_BASE_URL}/api/brands`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(brand)
    })
    if (!response.ok) throw new Error('Failed to create brand')
    return response.json()
  },

  getWorkspaceSettings: async (workspaceId: string): Promise<WorkspaceSettings> => {
    const response = await fetch(`${API_BASE_URL}/api/workspaces/${workspaceId}/settings`)
    if (!response.ok) throw new Error('Failed to fetch workspace settings')
    return response.json()
  },

  updateWorkspaceSettings: async (settings: WorkspaceSettings): Promise<WorkspaceSettings> => {
    const response = await fetch(`${API_BASE_URL}/api/workspaces/${settings.workspaceId}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    })
    if (!response.ok) throw new Error('Failed to update workspace settings')
    return response.json()
  }
}
