import { useEffect, useState } from 'react';
import { useTreeStore } from '../store/useTreeStore';
import { X, RefreshCw } from 'lucide-react';
import type { ProviderType } from '../types';
import { getDefaultModel, getModelOptions } from '../lib/models';

interface SettingsModalProps {
  onClose: () => void;
}

const PROVIDER_OPTIONS: Array<{ value: ProviderType; label: string; hint: string }> = [
  { value: 'agy', label: 'Antigravity (agy)', hint: 'Routes through your local Antigravity CLI — one session per project' },
  { value: 'mock', label: 'Mock (Development)', hint: 'Fake responses for testing the UI' },
  { value: 'gemini', label: 'Google Gemini API', hint: 'Free tier — get a key at makersuite.google.com' },
  { value: 'openrouter', label: 'OpenRouter', hint: 'Access Gemini, Claude, GPT via one API — openrouter.ai' },
  { value: 'ollama', label: 'Ollama (Local)', hint: 'Run models locally — ollama.com' },
];

export function SettingsModal({ onClose }: SettingsModalProps) {
  const provider = useTreeStore((s) => s.provider);
  const setProvider = useTreeStore((s) => s.setProvider);
  const agyModels = useTreeStore((s) => s.agyModels);
  const agyModelsLoading = useTreeStore((s) => s.agyModelsLoading);
  const agyModelsError = useTreeStore((s) => s.agyModelsError);
  const fetchAgyModels = useTreeStore((s) => s.fetchAgyModels);

  const [type, setType] = useState<ProviderType>(provider.type);
  const [apiKey, setApiKey] = useState(provider.apiKey || '');
  const [model, setModel] = useState(provider.model || getDefaultModel(provider.type, agyModels));
  const [baseUrl, setBaseUrl] = useState(provider.baseUrl || 'http://localhost:11434');
  const [systemPrompt, setSystemPrompt] = useState(provider.systemPrompt || '');

  useEffect(() => {
    if (type === 'agy' && agyModels.length === 0 && !agyModelsLoading && !agyModelsError) {
      void fetchAgyModels();
    }
  }, [type, agyModels.length, agyModelsLoading, agyModelsError, fetchAgyModels]);

  useEffect(() => {
    if (type === 'agy' && agyModels.length > 0) {
      if (!model || !agyModels.some((m) => m.value === model)) {
        setModel(agyModels[0].value);
      }
    }
  }, [type, agyModels, model]);

  const handleSave = () => {
    setProvider({
      type,
      apiKey: apiKey || undefined,
      model: model || getDefaultModel(type, agyModels),
      baseUrl: type === 'ollama' ? baseUrl : undefined,
      systemPrompt: systemPrompt.trim() || undefined,
    });
    onClose();
  };

  const selectedOption = PROVIDER_OPTIONS.find((o) => o.value === type);
  const modelOptions = getModelOptions(type, agyModels);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Settings</span>
          <button className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">AI Provider</label>
            <select
              className="form-select"
              value={type}
              onChange={(e) => {
                const newType = e.target.value as ProviderType;
                setType(newType);
                setModel(getDefaultModel(newType, agyModels));
              }}
            >
              {PROVIDER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {selectedOption && (
              <span className="form-hint">{selectedOption.hint}</span>
            )}
          </div>

          {(type === 'gemini' || type === 'openrouter') && (
            <div className="form-group">
              <label className="form-label">API Key</label>
              <input
                className="form-input"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={type === 'gemini' ? 'AIza...' : 'sk-or-...'}
              />
            </div>
          )}

          {type !== 'mock' && (
            <div className="form-group">
              <div className="flex items-center justify-between">
                <label className="form-label">Model</label>
                {type === 'agy' && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                    onClick={() => void fetchAgyModels(true)}
                    disabled={agyModelsLoading}
                    title="Refresh available agy models"
                  >
                    <RefreshCw size={12} className={agyModelsLoading ? 'animate-spin' : ''} />
                    <span>{agyModelsLoading ? 'Refreshing…' : 'Refresh'}</span>
                  </button>
                )}
              </div>
              {type === 'agy' && agyModelsLoading && agyModels.length === 0 ? (
                <select className="form-select" disabled value="">
                  <option value="">Loading available models…</option>
                </select>
              ) : modelOptions ? (
                <select
                  className="form-select"
                  value={modelOptions.some((m) => m.value === model) ? model : modelOptions[0].value}
                  onChange={(e) => setModel(e.target.value)}
                >
                  {modelOptions.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className="form-input"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder={getDefaultModel(type, agyModels) || 'Enter model ID'}
                />
              )}
              {type === 'ollama' && (
                <span className="form-hint">e.g. llama3.2, mistral, gemma2</span>
              )}
              {type === 'agy' && agyModelsError && agyModels.length === 0 && (
                <span className="form-hint">Could not fetch agy models ({agyModelsError}). Enter a model ID manually or click Refresh.</span>
              )}
            </div>
          )}

          {type === 'ollama' && (
            <div className="form-group">
              <label className="form-label">Ollama Base URL</label>
              <input
                className="form-input"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="http://localhost:11434"
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">System Prompt</label>
            <textarea
              className="form-textarea"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Optional instructions that get prepended to every conversation…"
              rows={4}
            />
            <span className="form-hint">This text is sent as the first message in every chat to guide the AI's behavior.</span>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
