import { useState, useEffect } from "react";
import { tauriCommand } from "../../lib/tauri";
import { useAppStore } from "../../stores/appStore";
import {
  Settings as SettingsIcon,
  CheckCircle2,
  XCircle,
  Loader2,
  FolderOpen,
  RefreshCw,
} from "lucide-react";

export default function Settings() {
  const setMmxAuthenticated = useAppStore((s) => s.setMmxAuthenticated);
  const storeVersion = useAppStore((s) => s.mmxVersion);
  const setStoreVersion = useAppStore((s) => s.setMmxVersion);
  const storeAuthenticated = useAppStore((s) => s.mmxAuthenticated);
  const mmxStatusChecked = useAppStore((s) => s.mmxStatusChecked);
  const setMmxStatusChecked = useAppStore((s) => s.setMmxStatusChecked);
  const storeMusicDir = useAppStore((s) => s.musicDir);
  const setStoreMusicDir = useAppStore((s) => s.setMusicDir);
  const musicModel = useAppStore((s) => s.musicModel);
  const setMusicModel = useAppStore((s) => s.setMusicModel);
  const [mmxVersion, setMmxVersion] = useState<string | null>(storeVersion);
  const [mmxAuth, setMmxAuth] = useState<boolean>(storeAuthenticated);
  const [musicDir, setMusicDir] = useState(storeMusicDir || "");
  const [checking, setChecking] = useState(!mmxStatusChecked);
  const [defaultFormat, setDefaultFormat] = useState("mp3");

  const checkStatus = async () => {
    setChecking(true);
    try {
      const version = await tauriCommand<string>("detect_mmx_installation");
      setMmxVersion(version);
      setStoreVersion(version);
    } catch {
      setMmxVersion(null);
      setStoreVersion(null);
    }
    try {
      const auth = await tauriCommand<string>("detect_mmx_auth");
      setMmxAuth(!!auth);
      setMmxAuthenticated(!!auth);
    } catch {
      setMmxAuth(false);
      setMmxAuthenticated(false);
    }
    try {
      const dir = storeMusicDir || await tauriCommand<string>("get_default_music_dir");
      setMusicDir(dir);
      if (!storeMusicDir) setStoreMusicDir(dir);
    } catch {
      setMusicDir("");
    }
    setMmxStatusChecked(true);
    setChecking(false);
  };

  useEffect(() => {
    if (!mmxStatusChecked) {
      checkStatus();
    }
  }, []);

  const pickMusicDir = async () => {
    try {
      const dir = prompt("输入音乐文件夹路径:", musicDir);
      if (dir) { setMusicDir(dir); setStoreMusicDir(dir); }
    } catch {
      // user cancelled
    }
  };

  const openMusicDir = async () => {
    try {
      await tauriCommand("open_in_file_manager", { path: musicDir });
    } catch {
      // noop in browser mock
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
        <SettingsIcon className="h-5 w-5 text-primary" />
        设置
      </h1>

      {/* CLI Status */}
      <div className="glass-card rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">mmx-cli 状态</h2>
          <button
            onClick={checkStatus}
            disabled={checking}
            className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-secondary disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${checking ? "animate-spin" : ""}`} />
            刷新
          </button>
        </div>

        {checking ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            检测中...
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg bg-secondary px-4 py-3">
              <span className="text-sm text-foreground">安装状态</span>
              {mmxVersion ? (
                <span className="flex items-center gap-1.5 text-sm text-green-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {mmxVersion}
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-sm text-destructive">
                  <XCircle className="h-4 w-4" />
                  未安装
                </span>
              )}
            </div>
            <div className="flex items-center justify-between rounded-lg bg-secondary px-4 py-3">
              <span className="text-sm text-foreground">认证状态</span>
              {mmxAuth ? (
                <span className="flex items-center gap-1.5 text-sm text-green-400">
                  <CheckCircle2 className="h-4 w-4" />
                  已认证
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-sm text-destructive">
                  <XCircle className="h-4 w-4" />
                  未认证
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Storage */}
      <div className="glass-card rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">存储设置</h2>
        <div>
          <label className="text-xs text-muted-foreground">音乐文件目录</label>
          <div className="flex gap-2 mt-1">
            <input
              value={musicDir}
              onChange={(e) => { setMusicDir(e.target.value); setStoreMusicDir(e.target.value); }}
              className="flex-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              onClick={pickMusicDir}
              className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-primary hover:bg-primary/10"
            >
              <FolderOpen className="h-4 w-4" />
              选择
            </button>
            <button
              onClick={openMusicDir}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-secondary"
            >
              <FolderOpen className="h-4 w-4" />
              打开
            </button>
          </div>
        </div>
      </div>

      {/* Default Params */}
      <div className="glass-card rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">默认参数</h2>
        <div>
          <label className="text-xs text-muted-foreground">API 模型</label>
          <select
            value={musicModel}
            onChange={(e) => setMusicModel(e.target.value)}
            className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="music-2.6">music-2.6（推荐 · 付费）</option>
            <option value="music-2.6-free">music-2.6-free（免费 · 限速）</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-muted-foreground">默认输出格式</label>
          <select
            value={defaultFormat}
            onChange={(e) => setDefaultFormat(e.target.value)}
            className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="mp3">MP3</option>
            <option value="wav">WAV</option>
            <option value="pcm">PCM</option>
          </select>
        </div>
      </div>

      {/* About */}
      <div className="glass-card rounded-xl p-5 space-y-2">
        <h2 className="text-sm font-semibold text-foreground">关于</h2>
        <p className="text-xs text-muted-foreground">MiniMax Music Studio v0.1.0</p>
        <p className="text-xs text-muted-foreground">
          基于 MiniMax CLI 的可视化音乐创作工具
        </p>
        <p className="text-xs text-muted-foreground">
          灵数造艺Ai创意&nbsp;&nbsp;E-Mail: <a href="mailto:zwbigi@gmail.com" className="text-primary hover:underline">zwbigi@gmail.com</a>
        </p>
      </div>
    </div>
  );
}
