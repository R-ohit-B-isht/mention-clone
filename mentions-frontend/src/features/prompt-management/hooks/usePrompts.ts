import { useCallback } from 'react'
import { useAppDispatch } from '@/store/hooks'
import { 
  useGetPromptsQuery, 
  useCreatePromptMutation,
  useExecutePromptMutation,
  type CreatePromptRequest
} from '../services/promptApi'
import { addNotification } from '@/store/slices/uiSlice'

export const usePrompts = (workspaceId: string) => {
  const dispatch = useAppDispatch()
  
  const {
    data: prompts = [],
    isLoading,
    error,
    refetch
  } = useGetPromptsQuery(workspaceId, {
    skip: !workspaceId,
    pollingInterval: 30000
  })

  const [createPrompt, { isLoading: isCreating, error: createError }] = useCreatePromptMutation()
  const [executePrompt, { isLoading: isExecuting }] = useExecutePromptMutation()

  const handleCreatePrompt = useCallback(async (promptData: CreatePromptRequest) => {
    try {
      const result = await createPrompt({
        ...promptData,
        workspace_id: workspaceId
      }).unwrap()
      
      dispatch(addNotification({
        type: 'success',
        message: 'Prompt created successfully'
      }))
      
      return result
    } catch {
      dispatch(addNotification({
        type: 'error',
        message: 'Failed to create prompt'
      }))
      throw new Error('Failed to create prompt')
    }
  }, [createPrompt, workspaceId, dispatch])

  const handleExecutePrompt = useCallback(async (promptId: string, aiModel: string) => {
    try {
      const result = await executePrompt({ promptId, aiModel }).unwrap()
      
      dispatch(addNotification({
        type: 'success',
        message: 'Prompt execution started'
      }))
      
      return result
    } catch {
      dispatch(addNotification({
        type: 'error',
        message: 'Failed to execute prompt'
      }))
      throw new Error('Failed to execute prompt')
    }
  }, [executePrompt, dispatch])

  return {
    prompts,
    isLoading,
    isCreating,
    isExecuting,
    error: error || createError,
    createPrompt: handleCreatePrompt,
    executePrompt: handleExecutePrompt,
    refetch
  }
}
