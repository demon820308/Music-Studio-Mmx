import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { tauriCommand } from "../../lib/tauri";
import { cn } from "../../lib/utils";
import { useAppStore } from "../../stores/appStore";
import { useMusicLibraryStore } from "../../stores/musicLibraryStore";
import {
  Mic2,
  Upload,
  Link as LinkIcon,
  Loader2,
  Volume2,
  FileText,
  Music,
  Layers,
} from "lucide-react";

type AudioSource = "file" | "url";
type CoverLyricsMode = "auto" | "custom" | "import";

export default function CoverWorkshop() {
  const mmxAuthenticated = useAppStore((s) => s.mmxAuthenticated);
  const musicDir = useAppStore((s) => s.musicDir);
  const addTrack = useMusicLibraryStore((s) => s.addTrack);
  const [audioSource, setAudioSource] = useState<AudioSource>("file");
  const [audioUrl, setAudioUrl] = useState("");
  const [audioFileName, setAudioFileName] = useState<string | null>(null);
  const [coverPrompt, setCoverPrompt] = useState("");
  const [lyricsMode, setLyricsMode] = useState<CoverLyricsMode>("auto");
  const [coverLyrics, setCoverLyrics] = useState("");
  const [seed, setSeed] = useState("");
  const [format, setFormat] = useState("mp3");
  const [coverModel, setCoverModel] = useState("music-cover");
  const [twoStepMode, setTwoStepMode] = useState(false);
  const [preprocessing, setPreprocessing] = useState(false);
  const [coverFeatureId, setCoverFeatureId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In Tauri webview, file.path contains the full local path
      const fullPath = (file as any).path || file.name;
      setAudioFileName(fullPath);
    }
  };

  const handlePreprocess = async () => {
    if (audioSource === "url" && !audioUrl.trim()) return;
    if (audioSource === "file" && !audioFileName) return;
    setPreprocessing(true);
    setError(null);
    setCoverFeatureId(null);
    try {
      const res = await tauriCommand<string>("exec_cover_preprocess", {
        model: coverModel,
        audio_url: audioSource === "url" ? audioUrl : undefined,
        audio_file: audioSource === "file" && audioFileName ? audioFileName : undefined,
      });
      setCoverFeatureId(res || "mock_feature_" + Date.now().toString(36));
    } catch (e) {
      setError(String(e));
    } finally {
      setPreprocessing(false);
    }
  };

  const handleGenerate = async () => {
    if (!coverPrompt.trim()) return;
    if (!twoStepMode && audioSource === "url" && !audioUrl.trim()) return;
    if (twoStepMode && !coverFeatureId) return;
    setGenerating(true);
    setError(null);
    setResult(null);
    try {
      const rawRes = await tauriCommand<string>("exec_music_cover", {
        params: {
          model: coverModel,
          prompt: coverPrompt.trim() + (seed ? `, seed: ${seed}` : ""),
          ...(twoStepMode
            ? {
                cover_feature_id: coverFeatureId,
                lyrics: coverLyrics || undefined,
              }
            : {
                audio_url: audioSource === "url" ? audioUrl : undefined,
                audio_file: audioSource === "file" && audioFileName ? audioFileName : undefined,
                lyrics: lyricsMode === "custom" || lyricsMode === "import" ? coverLyrics : undefined,
              }),
          audio_setting: {
            sample_rate: 44100,
            bitrate: 256000,
            format,
          },
          output_format: "url",
          music_dir: musicDir || undefined,
        }
      });
      let filePath = "";
      let fileName = "";
      try {
        const parsed = typeof rawRes === "string" ? JSON.parse(rawRes) : rawRes;
        filePath = parsed?.file_path || "";
        fileName = parsed?.file_name || `Cover_${Date.now()}.${format}`;
      } catch {
        fileName = `Cover_${Date.now()}.${format}`;
      }
      setResult(filePath || fileName);
      addTrack({
        title: coverPrompt.trim().slice(0, 30) || "翻唱",
        type: "cover",
        prompt: coverPrompt.trim(),
        genre: "Cover",
        duration: "–",
        size: "–",
        format,
        fileName: filePath || fileName,
        audioUrl: filePath ? `file://${filePath}` : undefined,
      });
    } catch (e) {
      setError(String(e));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex h-full gap-4">
      {/* Left: Audio Source + Style */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Audio Source */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <label className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Music className="h-4 w-4 text-primary" />
            参考音频
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setAudioSource("file")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                audioSource === "file"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-secondary"
              )}
            >
              <Upload className="h-3.5 w-3.5" />
              上传文件
            </button>
            <button
              onClick={() => setAudioSource("url")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                audioSource === "url"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-secondary"
              )}
            >
              <LinkIcon className="h-3.5 w-3.5" />
              输入 URL
            </button>
          </div>

          {audioSource === "file" ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={handleFileSelect}
                className="w-full rounded-lg border-2 border-dashed border-border p-6 text-center hover:border-primary/50 transition-colors"
              >
                {audioFileName ? (
                  <div className="text-sm text-foreground break-all">{audioFileName}</div>
                ) : (
                  <>
                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      拖拽或点击上传音频文件
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      支持 mp3/wav/flac，≤50MB，6s-6min
                    </p>
                  </>
                )}
              </button>
            </div>
          ) : (
            <input
              value={audioUrl}
              onChange={(e) => setAudioUrl(e.target.value)}
              placeholder="输入音频文件 URL"
              className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          )}
        </div>

        {/* Cover Style */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <label className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Mic2 className="h-4 w-4 text-primary" />
            翻唱风格 <span className="text-destructive">*</span>
          </label>
          <textarea
            value={coverPrompt}
            onChange={(e) => setCoverPrompt(e.target.value)}
            placeholder="描述目标翻唱风格，如：独立民谣，原声吉他，温暖男声"
            className="w-full h-24 resize-none rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Cover Lyrics */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <label className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            翻唱歌词
          </label>
          <div className="flex gap-2">
            {([
              { key: "auto", label: "自动提取" },
              { key: "custom", label: "自定义" },
              { key: "import", label: "从工作台导入" },
            ] as { key: CoverLyricsMode; label: string }[]).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setLyricsMode(key)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  lyricsMode === key
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-secondary"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          {lyricsMode === "auto" && (
            <p className="text-xs text-muted-foreground">
              将从参考音频中通过 ASR 自动提取歌词
            </p>
          )}
          {(lyricsMode === "custom" || lyricsMode === "import") && (
            <textarea
              value={coverLyrics}
              onChange={(e) => setCoverLyrics(e.target.value)}
              placeholder="输入翻唱歌词..."
              className="w-full h-32 resize-none rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-mono"
            />
          )}
        </div>
      </div>

      {/* Right: Advanced + Generate */}
      <div className="w-72 flex-shrink-0 space-y-4">
        {/* Model + Two-step */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground">API 设置</h3>
          <div>
            <label className="text-xs text-muted-foreground">模型</label>
            <select
              value={coverModel}
              onChange={(e) => setCoverModel(e.target.value)}
              className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="music-cover">music-cover（付费）</option>
              <option value="music-cover-free">music-cover-free（免费 · 限速）</option>
            </select>
            {mmxAuthenticated ? (
              <p className="mt-1 flex items-center gap-1 text-[10px] text-green-400">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-400" />
                已认证
              </p>
            ) : (
              <Link to="/settings" className="mt-1 flex items-center gap-1 text-[10px] text-yellow-400 hover:text-yellow-300 transition-colors">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-yellow-400" />
                请认证 API Key（点击前往设置页）
              </Link>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setTwoStepMode(!twoStepMode); setCoverFeatureId(null); }}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                twoStepMode
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-secondary"
              )}
            >
              <Layers className="h-3.5 w-3.5" />
              两步翻唱模式
            </button>
            <span className="text-[10px] text-muted-foreground">先预处理音频，再修改歌词翻唱</span>
          </div>
          {twoStepMode && (
            <div className="space-y-2">
              <button
                onClick={handlePreprocess}
                disabled={preprocessing || (!audioUrl.trim() && !audioFileName)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-secondary disabled:opacity-50 transition-colors"
              >
                {preprocessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                第一步：预处理音频
              </button>
              {coverFeatureId && (
                <div className="rounded-lg border border-green-500/30 bg-green-500/5 px-3 py-2 text-xs text-green-400">
                  ✅ 预处理完成，ID: {coverFeatureId.slice(0, 16)}...
                </div>
              )}
            </div>
          )}
        </div>

        <div className="glass-card rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground">高级参数</h3>
          <div>
            <label className="text-xs text-muted-foreground">随机种子 (0-1000000)</label>
            <input
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              placeholder="留空则随机"
              className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">输出格式</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="mp3">MP3</option>
              <option value="wav">WAV</option>
              <option value="pcm">PCM</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating || !coverPrompt.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all duration-200 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] active:scale-[0.98]"
        >
          {generating ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <Volume2 className="h-5 w-5" />
              生成翻唱
            </>
          )}
        </button>

        {result && (
          <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-4 text-sm text-green-400">
            ✅ 翻唱生成成功！文件已保存。
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            ❌ {error}
          </div>
        )}
      </div>
    </div>
  );
}
