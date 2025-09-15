import type { Meta, StoryObj } from '@storybook/react'
import { TimeSeriesAnalytics } from '../../../components/TimeSeriesAnalytics'

const meta: Meta<typeof TimeSeriesAnalytics> = {
  title: 'Features/Analytics/TimeSeriesChart',
  component: TimeSeriesAnalytics,
  parameters: {
    layout: 'centered',
  },
}

export default meta
type Story = StoryObj<typeof TimeSeriesAnalytics>

export const Default: Story = {
  args: {},
}

export const Loading: Story = {
  args: {},
  parameters: {
    mockData: {
      loading: true
    }
  }
}
