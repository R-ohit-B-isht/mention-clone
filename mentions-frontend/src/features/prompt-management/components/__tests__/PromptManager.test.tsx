import { render, screen } from '@/test/utils'
import { vi, describe, it, expect } from 'vitest'
import { PromptManager } from '@/components/PromptManager'

vi.mock('@/features/prompt-management/hooks/usePrompts', () => ({
  usePrompts: () => ({
    prompts: [],
    isLoading: false,
    isCreating: false,
    isExecuting: false,
    error: null,
    createPrompt: vi.fn(),
    executePrompt: vi.fn(),
    refetch: vi.fn()
  })
}))

describe('PromptManager', () => {
  it('renders without crashing', () => {
    render(<PromptManager />)
    expect(screen.getByText(/prompt/i)).toBeInTheDocument()
  })
})
