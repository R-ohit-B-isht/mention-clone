import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

interface ApiResponse<T> {
  data: T
  success: boolean
  message?: string
}

export const useApi = () => {
  const queryClient = useQueryClient()

  const fetchData = async <T>(url: string): Promise<T> => {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const result: ApiResponse<T> = await response.json()
    if (!result.success) {
      throw new Error(result.message || 'API request failed')
    }
    return result.data
  }

  const postData = async <T, U>(url: string, data: U): Promise<T> => {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const result: ApiResponse<T> = await response.json()
    if (!result.success) {
      throw new Error(result.message || 'API request failed')
    }
    return result.data
  }

  const useApiQuery = <T>(key: string[], url: string, options?: Record<string, unknown>) => {
    return useQuery({
      queryKey: key,
      queryFn: () => fetchData<T>(url),
      ...options,
    })
  }

  const useApiMutation = <T, U>(url: string, options?: Record<string, unknown>) => {
    return useMutation({
      mutationFn: (data: U) => postData<T, U>(url, data),
      onSuccess: () => {
        queryClient.invalidateQueries()
      },
      ...options,
    })
  }

  return {
    useApiQuery,
    useApiMutation,
    queryClient,
  }
}
