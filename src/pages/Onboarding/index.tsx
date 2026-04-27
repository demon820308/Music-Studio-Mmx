import { useState } from "react";
import { useAppStore } from "../../stores/appStore";
import { tauriCommand } from "../../lib/tauri";
import { CheckCircle, XCircle, Loader2, ArrowRight, Disc3 } from "lucide-react";
import { cn } from "../../lib/utils";

type Step = "install" | "auth" | "complete";

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>("install");
  const [mmxVersion, setMmxVersion] = useState<string | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);
  const storeSetMmxInstalled = useAppStore((s) => s.setMmxInstalled);
  const storeSetMmxVersion = useAppStore((s) => s.setMmxVersion);
  const storeSetMmxAuthenticated = useAppStore((s) => s.setMmxAuthenticated);

  const checkInstallation = async () => {
    setChecking(true);
    setError(null);
    try {
      const result = await tauriCommand<string>("detect_mmx_installation");
      setMmxVersion(result);
      setIsInstalled(true);
      storeSetMmxInstalled(true);
      storeSetMmxVersion(result);
      setStep("auth");
    } catch (e) {
      setIsInstalled(false);
      storeSetMmxInstalled(false);
      setError(String(e));
    } finally {
      setChecking(false);
    }
  };

  const checkAuth = async () => {
    setChecking(true);
    setError(null);
    try {
      await tauriCommand<string>("detect_mmx_auth");
      setIsAuthenticated(true);
      storeSetMmxAuthenticated(true);
      setStep("complete");
    } catch {
      setIsAuthenticated(false);
      storeSetMmxAuthenticated(false);
    } finally {
      setChecking(false);
    }
  };

  const login = async () => {
    if (!apiKey.trim()) return;
    setChecking(true);
    setError(null);
    try {
      await tauriCommand<void>("login_mmx", { apiKey: apiKey.trim() });
      setIsAuthenticated(true);
      storeSetMmxAuthenticated(true);
      setStep("complete");
    } catch (e) {
      setError(String(e));
    } finally {
      setChecking(false);
    }
  };

  const finish = () => {
    setOnboardingComplete(true);
  };

  const steps: { key: Step; label: string }[] = [
    { key: "install", label: "检测安装" },
    { key: "auth", label: "配置认证" },
    { key: "complete", label: "完成" },
  ];

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[100px]" />
      <div className="w-full max-w-md space-y-8 relative z-10 animate-fade-in">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex mb-4">
            <Disc3 className="h-12 w-12 text-primary animate-spin-slow" />
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">MiniMax Music Studio</h1>
          <p className="mt-2 text-muted-foreground">AI 音乐创作工作站</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium",
                  step === s.key
                    ? "bg-primary text-primary-foreground"
                    : steps.indexOf(steps.find((x) => x.key === step)!) > i
                      ? "bg-primary/20 text-primary"
                      : "bg-secondary text-muted-foreground"
                )}
              >
                {i + 1}
              </div>
              {i < steps.length - 1 && <div className="h-px w-8 bg-border" />}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="glass-card rounded-xl p-6 space-y-4 glow-border">
          {step === "install" && (
            <>
              <h2 className="text-lg font-semibold">检测 mmx-cli 安装</h2>
              <p className="text-sm text-muted-foreground">
                Music Studio 依赖 MiniMax CLI 来生成音乐。请先安装 mmx-cli。
              </p>
              {!isInstalled && !checking && (
                <div className="rounded-lg bg-secondary p-3 text-sm font-mono text-foreground">
                  npm install -g mmx-cli
                </div>
              )}
              {isInstalled && (
                <div className="flex items-center gap-2 text-sm text-green-400">
                  <CheckCircle className="h-4 w-4" />
                  已安装：mmx {mmxVersion}
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 text-sm text-destructive">
                  <XCircle className="h-4 w-4" />
                  {error}
                </div>
              )}
              <button
                onClick={checkInstallation}
                disabled={checking}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all duration-200 hover:shadow-[0_0_16px_rgba(139,92,246,0.25)] active:scale-[0.98]"
              >
                {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {isInstalled ? "重新检测" : "检测安装"}
              </button>
            </>
          )}

          {step === "auth" && (
            <>
              <h2 className="text-lg font-semibold">配置 API Key</h2>
              <p className="text-sm text-muted-foreground">
                输入你的 MiniMax API Key 完成认证。
              </p>
              {isAuthenticated ? (
                <div className="flex items-center gap-2 text-sm text-green-400">
                  <CheckCircle className="h-4 w-4" />
                  已认证
                </div>
              ) : (
                <>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-xxxxx"
                    className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  {error && (
                    <div className="flex items-center gap-2 text-sm text-destructive">
                      <XCircle className="h-4 w-4" />
                      {error}
                    </div>
                  )}
                </>
              )}
              <div className="flex gap-2">
                <button
                  onClick={checkAuth}
                  disabled={checking}
                  className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-50"
                >
                  检测认证状态
                </button>
                <button
                  onClick={login}
                  disabled={checking || !apiKey.trim()}
                  className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  登录
                </button>
              </div>
            </>
          )}

          {step === "complete" && (
            <>
              <h2 className="text-lg font-semibold">配置完成！</h2>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle className="h-4 w-4" />
                  mmx-cli 已安装
                </div>
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle className="h-4 w-4" />
                  API Key 已配置
                </div>
              </div>
              <button
                onClick={finish}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-all duration-200 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] active:scale-[0.98]"
              >
                开始使用 <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
