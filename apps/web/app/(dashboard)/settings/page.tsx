"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { useApiClient } from "@/lib/api/client";
import { useAICredentials } from "../../../hooks/useAICredentials";
import { useAIProviders } from "../../../hooks/useAIProviders";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  Settings,
  Save,
  User as UserIcon,
  Cpu,
  Keyboard,
  Loader2,
  Lock,
  KeyRound,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface UserData {
  id: number;
  clerk_id: string;
  email: string | null;
  name: string | null;
  full_name: string | null;
  avatar: string | null;
  role: string;
  timezone: string | null;
  locale: string | null;
}

const PROVIDERS = ["groq", "gemini", "openai", "ollama", "tavily"];
const MODELS: Record<string, string[]> = {
  groq: [
    "llama-3.3-70b-versatile",
    "openai/gpt-oss-120b",
    "llama-3.1-8b-instant",
  ],
  gemini: ["gemini-2.0-flash", "gemini-1.5-pro", "gemini-1.5-flash"],
  openai: ["gpt-4o", "gpt-4o-mini", "o3-mini"],
  ollama: ["llama3", "mistral", "phi3"],
  tavily: ["tavily-search-v1"],
};
const _LANGUAGES = ["English", "Spanish", "French", "German", "Japanese"];
const _THEMES = ["Dark", "System"];

const SHORTCUT_MAP = [
  { action: "Global Search / Quick Jump", keys: "⌘ K" },
];

export default function SettingsPage() {
  const api = useApiClient();
  const {
    credentials,
    saveCredential,
    verifyCredential,
    deleteCredential,
    isSaving: isSavingCred,
  } = useAICredentials();
  const { refetchProviders } = useAIProviders();

  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [user, setUser] = useState<UserData | null>(null);
  const [profileName, setProfileName] = useState("");
  const [fullName, setFullName] = useState("");
  const [timezone, setTimezone] = useState("UTC");

  // Notifications
  const [_receiveAlerts, _setReceiveAlerts] = useState(true);
  const [_weeklyDigest, _setWeeklyDigest] = useState(true);
  const [_evaluationComplete, _setEvaluationComplete] = useState(true);

  // AI defaults
  const [defaultProvider, setDefaultProvider] = useState("groq");
  const [defaultModel, setDefaultModel] = useState("llama-3.3-70b-versatile");
  const [_maxTokens, _setMaxTokens] = useState("4096");
  const [_temperature, _setTemperature] = useState("0.2");

  // BYOK Key Input States
  const [byokProvider, setByokProvider] = useState("groq");
  const [byokApiKey, setByokApiKey] = useState("");
  const [verifyingProvider, setVerifyingProvider] = useState<string | null>(
    null,
  );
  const [pendingRevokeProvider, setPendingRevokeProvider] = useState<
    string | null
  >(null);
  const [isRevokingProvider, setIsRevokingProvider] = useState(false);

  // Theme & Language
  const [_theme, _setTheme] = useState("Dark");
  const [_language, _setLanguage] = useState("English");
  const [_reducedMotion, _setReducedMotion] = useState(false);
  const [_highContrast, _setHighContrast] = useState(false);
  const [_largeText, _setLargeText] = useState(false);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await api.get<UserData>("/users/me");
        setUser(res.data);
        setProfileName(res.data.name || "");
        setFullName(res.data.full_name || "");
        setTimezone(res.data.timezone || "UTC");
      } catch (_err) {
        toast.error("Failed to load user profile");
      } finally {
        setIsLoadingUser(false);
      }
    }
    loadUser();
  }, []);

  useEffect(() => {
    try {
      const savedProvider = localStorage.getItem("ideagpt_default_provider");
      const savedModel = localStorage.getItem("ideagpt_default_model");
      if (savedProvider && PROVIDERS.includes(savedProvider)) {
        setDefaultProvider(savedProvider);
        if (savedModel) setDefaultModel(savedModel);
      }
    } catch {}
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.patch("/users/me", {
        name: profileName,
        full_name: fullName,
        timezone,
      });
      try {
        localStorage.setItem("ideagpt_default_provider", defaultProvider);
        localStorage.setItem("ideagpt_default_model", defaultModel);
      } catch {}
      toast.success("Settings saved successfully");
    } catch (_err) {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveBYOK = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!byokApiKey.trim()) {
      toast.error("Please enter a valid API key.");
      return;
    }
    try {
      await saveCredential({
        provider: byokProvider,
        apiKey: byokApiKey.trim(),
      });
      toast.success(`Saved API key for ${byokProvider.toUpperCase()}`);
      setByokApiKey("");
      refetchProviders();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to save API key");
    }
  };

  const handleVerifyBYOK = async (providerName: string) => {
    setVerifyingProvider(providerName);
    try {
      const res = await verifyCredential(providerName);
      if (res.valid) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    } catch (_err: any) {
      toast.error("Verification failed");
    } finally {
      setVerifyingProvider(null);
    }
  };

  const handleDeleteBYOK = (providerName: string) => {
    setPendingRevokeProvider(providerName);
  };

  const confirmDeleteBYOK = async () => {
    if (!pendingRevokeProvider) return;
    setIsRevokingProvider(true);
    try {
      await deleteCredential(pendingRevokeProvider);
      toast.success(`Revoked ${pendingRevokeProvider.toUpperCase()} API key`);
      refetchProviders();
    } catch (_err: any) {
      toast.error("Failed to revoke API key");
    } finally {
      setIsRevokingProvider(false);
      setPendingRevokeProvider(null);
    }
  };

  const sectionCls =
    "p-6 rounded-2xl bg-card border border-border backdrop-blur-xl relative overflow-hidden";
  const sectionHeaderCls =
    "text-base font-semibold text-foreground mb-4 flex items-center gap-2";
  const labelCls = "text-xs font-medium text-muted-foreground block mb-1.5";
  const inputCls =
    "block w-full px-4 py-2.5 text-xs text-foreground bg-card/80 border border-border rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all";
  const selectCls =
    "block w-full px-4 py-2.5 text-xs text-foreground bg-card/80 border border-border rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all";

  const _renderToggle = (
    label: string,
    desc: string,
    value: boolean,
    onChange: (val: boolean) => void,
  ) => (
    <div className="flex items-center justify-between py-2">
      <div>
        <span className="text-xs font-medium text-foreground block">{label}</span>
        <span className="text-[11px] text-muted-foreground">{desc}</span>
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          value ? "bg-primary" : "bg-secondary"
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
            value ? "translate-x-4" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );

  if (isLoadingUser) {
    return (
      <div role="status" className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 py-4 max-w-4xl mx-auto">
      {/* Title */}
      <div className="space-y-2 border-b border-border pb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <Settings className="w-5 h-5" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Settings
          </h1>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Manage your authenticated profile, AI gateway configurations, and BYOK
          credentials.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* ── Identity & Profile Card ── */}
        <div className={sectionCls}>
          <h3 className={sectionHeaderCls}>
            <UserIcon className="w-4 h-4 text-primary" />
            Authenticated Profile
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label htmlFor="settings-display-name" className={labelCls}>Display Name</label>
              <input
                id="settings-display-name"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Your display name"
                className={inputCls}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="settings-full-name" className={labelCls}>Full Name</label>
              <input
                id="settings-full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className={inputCls}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="settings-email" className={labelCls}>Email Address (Clerk Verified)</label>
              <div className="relative">
                <input
                  id="settings-email"
                  type="email"
                  disabled
                  value={user?.email || "No email claim"}
                  className="block w-full px-4 py-2.5 text-xs text-muted-foreground bg-card/50 border border-border/80 rounded-xl outline-none cursor-not-allowed font-medium pr-10"
                />
                <Lock className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="settings-timezone" className={labelCls}>Timezone</label>
              <input
                id="settings-timezone"
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </div>

        {/* ── AI Provider Defaults ── */}
        <div className={sectionCls}>
          <h3 className={sectionHeaderCls}>
            <Cpu className="w-4 h-4 text-purple-400" />
            AI Provider Defaults
          </h3>
          <p className="text-xs text-muted-foreground mb-5 -mt-2 leading-relaxed">
            Select default AI routing preferences. Profile fields sync to your
            account; provider defaults are saved locally in this browser.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label htmlFor="settings-default-provider" className={labelCls}>Default Provider</label>
              <select
                id="settings-default-provider"
                aria-label="Default AI provider"
                value={defaultProvider}
                onChange={(e) => {
                  setDefaultProvider(e.target.value);
                  setDefaultModel(
                    MODELS[e.target.value] ? MODELS[e.target.value][0] : "auto",
                  );
                }}
                className={selectCls}
              >
                {PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="settings-default-model" className={labelCls}>Default Model</label>
              <select
                id="settings-default-model"
                aria-label="Default AI model"
                value={defaultModel}
                onChange={(e) => setDefaultModel(e.target.value)}
                className={selectCls}
              >
                {(MODELS[defaultProvider] || ["auto"]).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Save Profile Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground rounded-xl text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Profile Settings
          </button>
        </div>
      </form>

      {/* ── BYOK (Bring Your Own Key) Vault Section ── */}
      <div className={sectionCls}>
        <h3 className={sectionHeaderCls}>
          <KeyRound className="w-4 h-4 text-amber-400" />
          AI Provider BYOK Key Vault (Encrypted)
        </h3>
        <p className="text-xs text-muted-foreground mb-5 -mt-2 leading-relaxed">
          Provide your own API keys for personal quota and unthrottled
          capability routing. Keys are encrypted server-side and never exposed.
        </p>

        {/* Active BYOK Credentials Table */}
        {credentials.length > 0 ? (
          <div className="space-y-3 mb-6">
            <span className="text-xs font-medium text-foreground/80">
              Configured BYOK Keys
            </span>
            <div className="space-y-2">
              {credentials.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-card/60 border border-border/80 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <div>
                      <span className="font-semibold text-foreground uppercase">
                        {c.provider}
                      </span>
                      <span className="text-muted-foreground ml-2 font-mono">
                        {c.key_hint}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerifyBYOK(c.provider)}
                      disabled={verifyingProvider === c.provider}
                      className="px-3 py-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg font-medium text-[11px] flex items-center gap-1.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                    >
                      {verifyingProvider === c.provider ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      )}
                      Test Connectivity
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBYOK(c.provider)}
                      className="p-1.5 text-muted-foreground hover:text-destructive rounded-lg hover:bg-destructive/10 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      title="Revoke Key"
                      aria-label={`Revoke ${c.provider} API key`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-4 mb-6 rounded-xl bg-card/30 border border-border/50 text-xs text-muted-foreground flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-muted-foreground" />
            No personal BYOK keys configured yet. IdeaGPT will route through
            system-managed tier.
          </div>
        )}

        {/* Add Key Form */}
        <form
          onSubmit={handleSaveBYOK}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border"
        >
          <div className="space-y-1.5">
            <label htmlFor="settings-byok-provider" className={labelCls}>Provider</label>
            <select
              id="settings-byok-provider"
              aria-label="BYOK provider"
              value={byokProvider}
              onChange={(e) => setByokProvider(e.target.value)}
              className={selectCls}
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {p.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="settings-byok-api-key" className={labelCls}>API Key</label>
            <div className="flex gap-2">
              <input
                id="settings-byok-api-key"
                type="password"
                placeholder={`Enter your ${byokProvider.toUpperCase()} API key`}
                value={byokApiKey}
                onChange={(e) => setByokApiKey(e.target.value)}
                className={inputCls}
              />
              <button
                type="submit"
                disabled={isSavingCred || !byokApiKey.trim()}
                className="px-4 py-2 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {isSavingCred ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                Add Key
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ── System Preferences & Shortcuts ── */}
      <div className={sectionCls}>
        <h3 className={sectionHeaderCls}>
                      <Keyboard className="w-4 h-4 text-primary" />
          Global Keyboard Shortcuts
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
          {SHORTCUT_MAP.map((sc) => (
            <div
              key={sc.action}
              className="flex items-center justify-between p-3 rounded-xl bg-card/40 border border-border"
            >
              <span className="text-muted-foreground">{sc.action}</span>
              <kbd className="px-2 py-1 bg-secondary border border-border rounded-lg text-secondary-foreground font-mono text-[10px]">
                {sc.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={pendingRevokeProvider !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRevokeProvider(null);
        }}
        title="Revoke API key?"
        description={
          pendingRevokeProvider
            ? `Revoke your stored ${pendingRevokeProvider.toUpperCase()} API key? Future requests will fall back to the system-managed route.`
            : "This action removes the selected API key."
        }
        confirmLabel="Revoke Key"
        isPending={isRevokingProvider}
        onConfirm={confirmDeleteBYOK}
      />
    </div>
  );
}
