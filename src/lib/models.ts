import type { ModelOption, ProviderType } from '../types';

export const STATIC_DEFAULT_MODELS: Record<Exclude<ProviderType, 'agy'>, string> = {
  mock: 'mock',
  gemini: 'gemini-2.0-flash',
  openrouter: 'google/gemini-2.0-flash-exp:free',
  ollama: 'llama3.2',
};

export const STATIC_MODEL_OPTIONS: Partial<Record<ProviderType, ModelOption[]>> = {
  gemini: [
    { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
    { value: 'gemini-2.0-flash-lite', label: 'Gemini 2.0 Flash Lite' },
    { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
    { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
  ],
  openrouter: [
    { value: 'google/gemini-2.0-flash-exp:free', label: 'Gemini 2.0 Flash (Free)' },
    { value: 'google/gemini-2.5-pro-preview', label: 'Gemini 2.5 Pro Preview' },
    { value: 'anthropic/claude-sonnet-4', label: 'Claude Sonnet 4' },
    { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
    { value: 'openai/gpt-4o', label: 'GPT-4o' },
    { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
    { value: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B' },
  ],
};

/**
 * Return selectable model options for a provider, using dynamically fetched
 * `agyModels` when the provider is `agy`.
 */
export function getModelOptions(type: ProviderType, agyModels: ModelOption[]): ModelOption[] | undefined {
  if (type === 'agy') {
    return agyModels.length > 0 ? agyModels : undefined;
  }
  return STATIC_MODEL_OPTIONS[type];
}

/**
 * Return the default model ID for a provider.
 */
export function getDefaultModel(type: ProviderType, agyModels: ModelOption[]): string {
  if (type === 'agy') {
    return agyModels[0]?.value || '';
  }
  return STATIC_DEFAULT_MODELS[type];
}
