import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { aiMonitoringApi } from '../services/aiMonitoringApi'

export const useAIModels = (workspaceId: string) => {
  return useQuery({
    queryKey: ['aiModels', workspaceId],
    queryFn: () => aiMonitoringApi.getAIModels(workspaceId),
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useAIResponses = (workspaceId: string, modelId?: string) => {
  return useQuery({
    queryKey: ['aiResponses', workspaceId, modelId],
    queryFn: () => aiMonitoringApi.getAIResponses(workspaceId, modelId),
    enabled: !!workspaceId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

export const useMonitoringMetrics = (workspaceId: string) => {
  return useQuery({
    queryKey: ['monitoringMetrics', workspaceId],
    queryFn: () => aiMonitoringApi.getMonitoringMetrics(workspaceId),
    enabled: !!workspaceId,
    staleTime: 1 * 60 * 1000, // 1 minute
  })
}

export const useExecutePrompt = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ promptId, models }: { promptId: string; models: string[] }) =>
      aiMonitoringApi.executePrompt(promptId, models),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aiResponses'] })
      queryClient.invalidateQueries({ queryKey: ['monitoringMetrics'] })
      queryClient.invalidateQueries({ queryKey: ['prompts'] })
    }
  })
}
