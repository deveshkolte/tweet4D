"use client";

import { useState } from "react";
import TweetGenerator from "@/components/TweetGenerator";
import ReplyGenerator from "@/components/ReplyGenerator";
import ReplyBackGenerator from "@/components/ReplyBackGenerator";
import GrowthPlan from "@/components/GrowthPlan";
import BestTime from "@/components/BestTime";
import HistoryViewer from "@/components/HistoryViewer";
import TimeBanner from "@/components/TimeBanner";
import PersonaSettings from "@/components/PersonaSettings";
import { DEFAULT_PERSONA, type Persona } from "@/lib/prompts";
import { DEFAULT_MODEL, FREE_MODELS } from "@/lib/openrouter";

type Tab = "tweet" | "reply" | "replyback" | "growthplan" | "history" | "besttime";

export default function Home() {
  const [tab, setTab] = useState<Tab>("tweet");
  const [persona, setPersona] = useState<Persona>(DEFAULT_PERSONA);
  const [model, setModel] = useState<string>(DEFAULT_MODEL);
  const [userApiKey, setUserApiKey] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(true);

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-brand">tweet4D</h1>
        <p className="text-sm text-slate-500">
          Draft catchy tweets, replies & threads. Built to grow you in the AI
          space, one post at a time.
        </p>
      </header>

      <PersonaSettings
        persona={persona}
        onChange={setPersona}
        model={model}
        onModelChange={setModel}
        models={FREE_MODELS}
        apiKey={userApiKey}
        onApiKeyChange={setUserApiKey}
        defaultOpen={settingsOpen}
      />

      {/* Primary tabs */}
      <div className="flex gap-2 mb-2 mt-6">
        {(['tweet', 'reply', 'replyback'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={tab === t
              ? "px-5 py-2.5 rounded-full text-sm font-semibold bg-blue-500 text-white shadow-md transition-all duration-200"
              : "px-5 py-2.5 rounded-full text-sm font-semibold bg-white text-gray-700 border border-gray-300 hover:border-blue-300 hover:text-blue-600 transition-all duration-200"
            }
          >
            {t === 'tweet' ? 'Tweet' : t === 'reply' ? 'Reply' : 'Reply-back'}
          </button>
        ))}
      </div>

      {/* Divider */}
      <div className="border-t border-gray-200 mb-2" />

      {/* Secondary tabs - centered */}
      <div className="flex justify-center gap-6 mb-4">
        {(['growthplan', 'history', 'besttime'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={tab === t
              ? "text-xs font-semibold text-blue-500 border-b-2 border-blue-500 pb-0.5 transition-all duration-200"
              : "text-xs font-medium text-gray-400 hover:text-gray-600 transition-all duration-200"
            }
          >
            {t === 'growthplan' ? 'Growth plan' : t === 'history' ? 'History' : 'Best time'}
          </button>
        ))}
      </div>

      <TimeBanner />

      <section className="mt-4">
        {tab === "tweet" && (
          <TweetGenerator persona={persona} model={model} userApiKey={userApiKey} />
        )}
        {tab === "reply" && (
          <ReplyGenerator persona={persona} model={model} userApiKey={userApiKey} />
        )}
        {tab === "replyback" && (
          <ReplyBackGenerator persona={persona} model={model} userApiKey={userApiKey} />
        )}
        {tab === "growthplan" && <GrowthPlan persona={persona} model={model} userApiKey={userApiKey} />}
        {tab === "history" && <HistoryViewer />}
        {tab === "besttime" && <BestTime />}
      </section>

      <footer className="mt-10 text-center text-xs text-slate-400">
        Drafts only. Review before posting. Add your API key in settings for best results.
      </footer>
    </main>
  );
}
