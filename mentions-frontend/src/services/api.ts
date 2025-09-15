import { API_BASE_URL } from '../config/constants';

const API_SERVICE_BASE_URL = `${API_BASE_URL}/api`;

export interface WorkspaceData {
  id: string;
  name: string;
  owner_id: string;
  status: string;
  created_at: string;
}

export interface VisibilityMetrics {
  workspace_id: string;
  brand_name: string;
  total_mentions: number;
  visibility_score: number;
  average_position: number;
  sentiment_breakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  period_start: string;
  period_end: string;
}

export interface AIResponse {
  id: string;
  model_type: string;
  response_text: string;
  mentions: Array<{
    id: string;
    position: string;
    sentiment: string;
    context: string;
    confidence_score: number;
  }>;
  processing_time_ms: number;
}

class ApiService {
  private async fetchWithErrorHandling(url: string, options?: RequestInit) {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async createWorkspace(name: string, userEmail: string): Promise<WorkspaceData> {
    return this.fetchWithErrorHandling(`${API_SERVICE_BASE_URL}/workspaces/`, {
      method: 'POST',
      body: JSON.stringify({ name, user_email: userEmail }),
    });
  }

  async getVisibilityMetrics(workspaceId: string, brandName: string, days: number = 30): Promise<VisibilityMetrics> {
    return this.fetchWithErrorHandling(
      `${API_SERVICE_BASE_URL}/analytics/visibility/${workspaceId}/${brandName}?days=${days}`
    );
  }

  async queryAIModels(prompt: string, brandName: string, modelTypes: string[]): Promise<AIResponse[]> {
    return this.fetchWithErrorHandling(`${API_SERVICE_BASE_URL}/ai-monitoring/query`, {
      method: 'POST',
      body: JSON.stringify({
        prompt,
        brand_name: brandName,
        model_types: modelTypes,
      }),
    });
  }

  async getHealthCheck(): Promise<{ message: string; version: string; docs: string }> {
    return this.fetchWithErrorHandling(`${API_BASE_URL}/`);
  }
}

export const apiService = new ApiService();
