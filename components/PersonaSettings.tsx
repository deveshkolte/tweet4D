"use client";

import { useState } from "react";
import type { Persona } from "@/lib/prompts";

export default function PersonaSettings({
  persona,
  onChange,
  model,
  onModelChange,
  models,
  apiKey,
  onApiKeyChange,
  defaultOpen = false,
}: {
  persona: Persona;
  onChange: (p: Persona) => void;
  model: string;
  onModelChange: (m: string) => void;
  models: Array<{id: string, label: string}>;
  apiKey?: string;
  onApiKeyChange: (key: string) => void;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [keyVisible, setKeyVisible] = useState(false);
  const [apiMode, setApiMode] = useState<'free' | 'own'>('free');

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-sm font-medium text-slate-700"
      >
        <span>Settings</span>
        <span className="text-slate-400">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          <div className="mb-4 rounded-xl border border-gray-200 overflow-hidden">

            {/* Mode selector */}
            <div className="flex">
              <button
                onClick={() => {
                  setApiMode('free');
                  onApiKeyChange('');
                }}
                className={`flex-1 py-2.5 text-sm font-medium transition-all duration-200 ${
                  apiMode === 'free'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }`}
              >
                Use free models
              </button>
              <button
                onClick={() => setApiMode('own')}
                className={`flex-1 py-2.5 text-sm font-medium transition-all duration-200 ${
                  apiMode === 'own'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }`}
              >
                Use my own key
              </button>
            </div>

            {/* Content based on mode */}
            <div className="p-3">
              {apiMode === 'free' ? (
                <div>
                  <p className="text-sm text-gray-600 mb-1">
                    Using built-in free models. Works instantly, no setup needed.
                  </p>
                  <div className="flex items-start gap-2 mt-2 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                    <span className="text-amber-500 text-sm mt-0.5">⚡</span>
                    <p className="text-xs text-amber-700">
                      <span className="font-semibold">Better results with your own key.</span> Free models are rate-limited and shared. Your own key unlocks faster responses and higher quality output.
                    </p>
                  </div>
                  <button
                    onClick={() => setApiMode('own')}
                    className="mt-2 text-xs text-blue-500 hover:text-blue-700 underline"
                  >
                    Add my own key →
                  </button>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    Paste your API key below for faster, higher quality results.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type={keyVisible ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => onApiKeyChange(e.target.value)}
                      placeholder="sk-or-v1-..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:border-blue-400"
                    />
                    <button
                      onClick={() => setKeyVisible(!keyVisible)}
                      className="px-3 py-2 text-xs border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      {keyVisible ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {apiKey && (
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-green-500 text-xs">✓</span>
                      <p className="text-xs text-green-600 font-medium">Key added — using your account for all requests</p>
                    </div>
                  )}
                  {!apiKey && (
                    <p className="text-xs text-gray-400 mt-2">
                      Stored in memory only — never saved or shared
                    </p>
                  )}
                  <button
                    onClick={() => {
                      setApiMode('free');
                      onApiKeyChange('');
                    }}
                    className="mt-2 text-xs text-gray-400 hover:text-gray-600 underline"
                  >
                    ← Back to free models
                  </button>
                </div>
              )}
            </div>
          </div>
          <label className="block text-xs font-medium text-slate-500">
            Bio
            <textarea
              value={persona.bio}
              onChange={(e) => onChange({ ...persona, bio: e.target.value })}
              className="mt-1 h-20 w-full rounded-md border border-slate-200 p-2 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-slate-500">
            Niche
            <input
              value={persona.niche}
              onChange={(e) => onChange({ ...persona, niche: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-200 p-2 text-sm"
            />
          </label>
          <div className="flex gap-3">
            <label className="block flex-1 text-xs font-medium text-slate-500">
              Tone
              <select
                value={persona.tone}
                onChange={(e) =>
                  onChange({ ...persona, tone: e.target.value })
                }
                className="mt-1 w-full rounded-md border border-slate-200 p-2 text-sm"
              >
                {["casual", "professional", "witty", "contrarian"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block flex-1 text-xs font-medium text-slate-500">
              Model
              <select
                value={model}
                onChange={(e) => onModelChange(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-200 p-2 text-sm"
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
