import type { Meta, StoryObj } from '@storybook/react'
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { store } from '../../../store'
import { PromptManager } from '../../../components/PromptManager'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false }
  }
})

const meta: Meta<typeof PromptManager> = {
  title: 'Features/PromptManager',
  component: PromptManager,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story: React.ComponentType) => (
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <div className="min-h-screen bg-background">
            <Story />
          </div>
        </QueryClientProvider>
      </Provider>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof PromptManager>

export const Default: Story = {
  args: {},
}

export const WithMockData: Story = {
  args: {},
  parameters: {
    mockData: [
      {
        url: '/api/prompts',
        method: 'GET',
        status: 200,
        response: [
          {
            id: '1',
            title: 'Brand Mention Analysis',
            content: 'Analyze mentions of our brand in the context of...',
            category: 'analysis',
            createdAt: '2024-01-15T10:00:00Z'
          }
        ]
      }
    ]
  }
}
