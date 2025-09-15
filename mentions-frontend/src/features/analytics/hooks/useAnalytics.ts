import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '../services/analyticsApi'

export const useTimeSeriesData = (workspaceId: string, dateRange: string = '7d') => {
  return useQuery({
    queryKey: ['timeSeries', workspaceId, dateRange],
    queryFn: () => analyticsApi.getTimeSeriesData(workspaceId, dateRange),
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useCompetitorData = (workspaceId: string) => {
  return useQuery({
    queryKey: ['competitors', workspaceId],
    queryFn: () => analyticsApi.getCompetitorData(workspaceId),
    enabled: !!workspaceId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

export const useCitationData = (workspaceId: string) => {
  return useQuery({
    queryKey: ['citations', workspaceId],
    queryFn: () => analyticsApi.getCitationData(workspaceId),
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useAnalyticsMetrics = (workspaceId: string) => {
  return useQuery({
    queryKey: ['analyticsMetrics', workspaceId],
    queryFn: () => analyticsApi.getAnalyticsMetrics(workspaceId),
    enabled: !!workspaceId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}
