export const AI_MODELS = ['ChatGPT', 'Claude', 'Gemini', 'Perplexity'] as const;

export const DEFAULT_MODEL_TYPES = ['chatgpt', 'claude', 'gemini', 'perplexity'] as const;

export const API_BASE_URL = (import.meta.env as { VITE_API_URL?: string }).VITE_API_URL || 'http://localhost:8000';

export type AIModelType = typeof AI_MODELS[number];
export type DefaultModelType = typeof DEFAULT_MODEL_TYPES[number];
