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
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your API Key
              <span className="ml-2 text-xs text-gray-400 font-normal">
                Paste your API key to get started
              </span>
            </label>
            <div className="flex gap-2">
              <input
                type={keyVisible ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                placeholder="sk-or-v1-..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm font-mono"
              />
              <button
                onClick={() => setKeyVisible(!keyVisible)}
                className="px-3 py-2 text-xs border border-gray-300 rounded hover:bg-gray-50"
              >
                {keyVisible ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Stored in memory only — never saved or shared
            </p>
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
