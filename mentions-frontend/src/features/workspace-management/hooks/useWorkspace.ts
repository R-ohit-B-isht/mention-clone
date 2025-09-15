import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { workspaceApi } from '../services/workspaceApi'

export const useWorkspaces = () => {
  return useQuery({
    queryKey: ['workspaces'],
    queryFn: workspaceApi.getWorkspaces,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

export const useCreateWorkspace = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: workspaceApi.createWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] })
    }
  })
}

export const useBrands = (workspaceId: string) => {
  return useQuery({
    queryKey: ['brands', workspaceId],
    queryFn: () => workspaceApi.getBrands(workspaceId),
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useCreateBrand = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: workspaceApi.createBrand,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['brands', variables.workspaceId] })
    }
  })
}

export const useWorkspaceSettings = (workspaceId: string) => {
  return useQuery({
    queryKey: ['workspaceSettings', workspaceId],
    queryFn: () => workspaceApi.getWorkspaceSettings(workspaceId),
    enabled: !!workspaceId,
    staleTime: 15 * 60 * 1000, // 15 minutes
  })
}

export const useUpdateWorkspaceSettings = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: workspaceApi.updateWorkspaceSettings,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workspaceSettings', variables.workspaceId] })
    }
  })
}
