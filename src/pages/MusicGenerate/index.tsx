import { useState, useEffect } from "react";
import { tauriCommand } from "../../lib/tauri";
import { cn } from "../../lib/utils";
import { useMusicLibraryStore } from "../../stores/musicLibraryStore";
import { useAppStore } from "../../stores/appStore";
import {
  Music,
  Loader2,
  ChevronDown,
  ChevronUp,
  FileText,
  Sparkles,
  Volume2,
  Mic2,
  Disc3,
  Heart,
  Guitar,
  Gauge,
  KeyRound,
} from "lucide-react";

const GENRE_OPTIONS = [
  { value: "Pop", label: "Pop 流行" },
  { value: "Folk", label: "Folk 民谣" },
  { value: "Rock", label: "Rock 摇滚" },
  { value: "R&B", label: "R&B 节奏布鲁斯" },
  { value: "Electronic", label: "Electronic 电子" },
  { value: "Hip-Hop", label: "Hip-Hop 说唱" },
  { value: "Jazz", label: "Jazz 爵士" },
  { value: "Blues", label: "Blues 蓝调" },
  { value: "Classical", label: "Classical 古典" },
  { value: "Country", label: "Country 乡村" },
  { value: "J-Pop", label: "J-Pop 日本流行" },
  { value: "Chinese Folk", label: "Chinese Folk 古风/国风" },
  { value: "Ballad", label: "Ballad 抒情" },
  { value: "Funk", label: "Funk 放克" },
  { value: "Reggae", label: "Reggae 雷鬼" },
  { value: "Bossa Nova", label: "Bossa Nova 波萨诺瓦" },
  { value: "Gospel", label: "Gospel 灵魂福音" },
  { value: "OST", label: "OST 影视配乐" },
  { value: "Nursery", label: "Nursery 儿歌" },
];
const LANGUAGE_OPTIONS = [
  { value: "", label: "不限语言" },
  { value: "Chinese", label: "中文（普通话）" },
  { value: "Cantonese", label: "粤语（广东话）" },
  { value: "Taiwanese Hokkien", label: "台语（闽南语）" },
  { value: "English", label: "English（英语）" },
  { value: "Japanese", label: "日本語（日语）" },
  { value: "Korean", label: "한국어（韩语）" },
  { value: "Spanish", label: "Español（西班牙语）" },
  { value: "French", label: "Français（法语）" },
  { value: "Portuguese", label: "Português（葡萄牙语）" },
  { value: "Italian", label: "Italiano（意大利语）" },
  { value: "German", label: "Deutsch（德语）" },
  { value: "Russian", label: "Русский（俄语）" },
  { value: "Arabic", label: "العربية（阿拉伯语）" },
  { value: "Hindi", label: "हिन्दी（印地语）" },
  { value: "Thai", label: "ภาษาไทย（泰语）" },
  { value: "Vietnamese", label: "Tiếng Việt（越南语）" },
  { value: "Malay", label: "Bahasa Melayu（马来语）" },
  { value: "Chinese-English mix", label: "中英混合" },
  { value: "Chinese-Japanese mix", label: "中日混合" },
  { value: "Chinese-Korean mix", label: "中韩混合" },
];
const MOOD_OPTIONS = [
  "温暖", "忧伤", "欢快", "激昂", "宁静", "浪漫", "怀旧",
  "神秘", "梦幻", "治愈", "孤寂", "庄严", "俏皮", "紧张",
  "甜蜜", "惆怅", "阳光", "热血", "空灵", "沧桑", "阴暗",
  "慵懒", "坚定", "温柔",
];
const INSTRUMENT_OPTIONS = [
  { value: "Acoustic Guitar", label: "Acoustic Guitar 原声吉他" },
  { value: "Electric Guitar", label: "Electric Guitar 电吉他" },
  { value: "Piano", label: "Piano 钢琴" },
  { value: "Organ", label: "Organ 管风琴" },
  { value: "Drums", label: "Drums 鼓" },
  { value: "Bass", label: "Bass 贝斯" },
  { value: "Violin", label: "Violin 小提琴" },
  { value: "Cello", label: "Cello 大提琴" },
  { value: "Strings", label: "Strings 弦乐组" },
  { value: "Synth", label: "Synth 合成器" },
  { value: "Saxophone", label: "Saxophone 萨克斯" },
  { value: "Trumpet", label: "Trumpet 小号" },
  { value: "Flute", label: "Flute 长笛" },
  { value: "Harmonica", label: "Harmonica 口琴" },
  { value: "Ukulele", label: "Ukulele 尤克里里" },
  { value: "Harp", label: "Harp 竖琴" },
  { value: "Accordion", label: "Accordion 手风琴" },
  { value: "Tambourine", label: "Tambourine 铃鼓" },
  { value: "Erhu", label: "Erhu 二胡" },
  { value: "Guzheng", label: "Guzheng 古筝" },
  { value: "Pipa", label: "Pipa 琵琶" },
  { value: "Dizi", label: "Dizi 竹笛" },
  { value: "Xiao", label: "Xiao 箫" },
  { value: "Suona", label: "Suona 唢呐" },
  { value: "Yangqin", label: "Yangqin 扬琴" },
  { value: "Zhongruan", label: "Zhongruan 中阮" },
  { value: "Sheng", label: "Sheng 笙" },
  { value: "Hulusi", label: "Hulusi 葫芦丝" },
  { value: "Guqin", label: "Guqin 古琴" },
];
const VOCAL_OPTIONS = [
  "温暖男中音", "明亮女高音", "低沉男低音", "甜美女中音",
  "磁性男声", "轻柔女声", "沙哑摇滚嗓", "清澈童声",
  "RAP 说唱男声", "男女对唱和声", "电子处理人声", "假声/哼唱", "合唱团",
];
const KEY_OPTIONS = [
  { value: "C major", label: "C major（明亮 · 流行/儿歌）" },
  { value: "C minor", label: "C minor（深沉 · 古典/电影）" },
  { value: "D major", label: "D major（欢快 · 乡村/民谣）" },
  { value: "D minor", label: "D minor（忧郁 · 古典/哥特）" },
  { value: "E major", label: "E major（辉煌 · 摇滚/流行）" },
  { value: "E minor", label: "E minor（柔和忧伤 · 摇滚/民谣）" },
  { value: "F major", label: "F major（温暖 · 抒情/古典）" },
  { value: "F minor", label: "F minor（悲怆 · 古典/影视）" },
  { value: "G major", label: "G major（开朗 · 流行/民谣）" },
  { value: "G minor", label: "G minor（戏剧性 · 古典/爵士）" },
  { value: "A major", label: "A major（灿烂 · 流行/电子）" },
  { value: "A minor", label: "A minor（哀愁经典 · 流行/摇滚）" },
  { value: "Bb major", label: "Bb major（庄重 · 管弦乐/爵士）" },
  { value: "Bb minor", label: "Bb minor（暗沉 · 古典/前卫）" },
  { value: "B major", label: "B major（华丽 · 古典/流行）" },
  { value: "B minor", label: "B minor（孤寂 · 摇滚/古典）" },
  { value: "Eb major", label: "Eb major（英雄气 · 交响/爵士）" },
  { value: "Eb minor", label: "Eb minor（神秘 · 古典/氛围）" },
  { value: "Ab major", label: "Ab major（浪漫 · R&B/爵士）" },
  { value: "F# minor", label: "F# minor（紧张 · 金属/古典）" },
  { value: "Db major", label: "Db major（梦幻 · 爵士/R&B）" },
];

const API_SUPPORTED_TAGS = [
  "Intro", "Verse", "Pre Chorus", "Chorus", "Interlude", "Bridge",
  "Outro", "Post Chorus", "Transition", "Break", "Hook", "Build Up", "Inst", "Solo",
];

type LyricsMode = "import" | "manual" | "optimizer" | "none";

export default function MusicGenerate() {
  const addTrack = useMusicLibraryStore((s) => s.addTrack);
  const musicDir = useAppStore((s) => s.musicDir);
  const [songTitle, setSongTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [lyricsMode, setLyricsMode] = useState<LyricsMode>("none");
  const [lyricsText, setLyricsText] = useState("");
  const [instrumental, setInstrumental] = useState(false);
  const [genre, setGenre] = useState("");
  const [instruments, setInstruments] = useState<string[]>([]);
  const [bpm, setBpm] = useState(120);
  const [key, setKey] = useState("");
  const [references, setReferences] = useState("");
  const [avoid, setAvoid] = useState("");
  const [useCase, setUseCase] = useState("");
  const [extra, setExtra] = useState("");
  const format = "mp3";
  const model = useAppStore((s) => s.musicModel);
  const sampleRate = 44100;
  const bitrate = 256000;
  const audioFormat = "url";
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [lyricsWarnings, setLyricsWarnings] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [genStage, setGenStage] = useState("");
  const [genProgress, setGenProgress] = useState(0);
  const [result, setResult] = useState<{ file: string; duration: string; size: string } | null>(null);
  const [error, setError] = useState<string | null>(null);


  // Validate lyrics tags against API supported tags
  useEffect(() => {
    if (!lyricsText.trim()) { setLyricsWarnings([]); return; }
    const tagRegex = /\[([^\]]+)\]/g;
    const warnings: string[] = [];
    let match;
    while ((match = tagRegex.exec(lyricsText)) !== null) {
      const tag = match[1].trim();
      const norm = tag.toLowerCase().replace(/-/g, " ").replace(/\s+/g, " ");
      const supported = API_SUPPORTED_TAGS.some(
        (t) => { const nt = t.toLowerCase(); return norm === nt || norm.startsWith(nt); }
      );
      if (!supported) {
        warnings.push(tag);
      }
    }
    setLyricsWarnings([...new Set(warnings)]);
  }, [lyricsText]);



  const toggleInstrument = (inst: string) => {
    setInstruments((prev) =>
      prev.includes(inst) ? prev.filter((i) => i !== inst) : [...prev, inst]
    );
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setError(null);
    setResult(null);
    setGenProgress(10);
    setGenStage("正在生成音乐，请耐心等待...");

    try {
      // Build combined prompt: merge user description + all style params into one string
      // vocals/genre/language/mood already appended to prompt textarea via onChange
      const promptParts: string[] = [prompt.trim()];
      if (instruments.length) promptParts.push(instruments.join(", "));
      if (bpm !== 120) promptParts.push(`BPM ${bpm}`);
      if (key) promptParts.push(key);
      if (references) promptParts.push(`similar to ${references}`);
      if (avoid) promptParts.push(`avoid ${avoid}`);
      if (useCase) promptParts.push(useCase);
      if (extra) promptParts.push(extra);
      const combinedPrompt = promptParts.join(", ");

      const rawRes = await tauriCommand<string>("exec_music_generate", {
        params: {
          model,
          prompt: combinedPrompt,
          lyrics: lyricsMode === "manual" ? lyricsText : lyricsMode === "import" ? lyricsText : undefined,
          lyrics_optimizer: lyricsMode === "optimizer" ? true : undefined,
          is_instrumental: instrumental || undefined,
          audio_setting: {
            sample_rate: sampleRate,
            bitrate,
            format,
          },
          output_format: audioFormat,
          music_dir: musicDir || undefined,
          file_prefix: songTitle.trim() || undefined,
        }
      });

      // Parse response: Rust returns {file_path, file_name} after saving directly
      console.log("[MusicGenerate] rawRes type:", typeof rawRes, "value:", String(rawRes).slice(0, 300));
      let filePath = "";
      let fileName = "";
      try {
        const parsed = typeof rawRes === "string" ? JSON.parse(rawRes) : rawRes;
        filePath = parsed?.file_path || "";
        fileName = parsed?.file_name || `MiniMax_${Date.now()}.${format}`;
      } catch {
        // If JSON parse fails, rawRes might be the file path directly
        const s = String(rawRes);
        if (s.includes("MiniMax") && (s.endsWith(".mp3") || s.endsWith(".wav"))) {
          filePath = s;
          fileName = s.split("\\").pop()?.split("/").pop() || `MiniMax_${Date.now()}.${format}`;
        } else {
          fileName = `MiniMax_${Date.now()}.${format}`;
        }
      }
      console.log("[MusicGenerate] parsed filePath:", filePath, "fileName:", fileName);

      setGenProgress(100);
      setGenStage("完成！");
      const durationStr = "–";
      const sizeStr = "–";
      setResult({ file: fileName, duration: durationStr, size: sizeStr });
      addTrack({
        title: songTitle.trim() || prompt.trim().slice(0, 30) || "未命名",
        type: "generate",
        prompt: prompt.trim(),
        genre: genre || "Unknown",
        duration: durationStr,
        size: sizeStr,
        format,
        fileName: filePath || fileName,
        audioUrl: filePath ? `file://${filePath}` : undefined,
      });
    } catch (e) {
      const msg = String(e instanceof Error ? e.message : e);
      if (msg.includes("fetch") || msg.includes("network") || msg.includes("Network")) {
        setError("网络连接失败，请检查网络后重试");
      } else if (msg.includes("timeout") || msg.includes("Timeout")) {
        setError("请求超时，请稍后重试");
      } else {
        setError(msg);
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex h-full gap-4">
      {/* Left: Prompt + Lyrics */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Song Title */}
            <div className="glass-card rounded-xl p-4 space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Music className="h-4 w-4 text-primary" />
                歌曲名称
              </label>
              <input
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
                placeholder="输入歌名（用于文件名前缀，不影响生成）"
                className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

        {/* Prompt */}
            <div className="glass-card rounded-xl p-4 space-y-3">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                风格描述 <span className="text-destructive">*</span>
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="描述你想要的音乐风格，如：温暖的夏日流行曲，轻快的节奏..."
                className="w-full h-28 resize-none rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* Lyrics Source */}
            <div className="glass-card rounded-xl p-4 space-y-3">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                歌词来源
              </label>
              <div className="flex gap-2">
                {([
                  { key: "none", label: "无歌词" },
                  { key: "import", label: "手动输入" },
                  { key: "optimizer", label: "AI 自动生成" },
                ] as { key: LyricsMode; label: string }[]).map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => {
                      setLyricsMode(key);
                      if (key === "none") setInstrumental(false);
                    }}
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
                <button
                  onClick={() => setInstrumental(!instrumental)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    instrumental
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-secondary"
                  )}
                >
                  纯音乐
                </button>
              </div>
              {lyricsMode === "manual" || lyricsMode === "import" ? (
                <textarea
                  value={lyricsText}
                  onChange={(e) => setLyricsText(e.target.value)}
                  placeholder="输入歌词内容..."
                  className="w-full h-40 resize-none rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-mono"
                />
              ) : lyricsMode === "optimizer" ? (
                <p className="text-xs text-muted-foreground">
                  <Sparkles className="h-3 w-3 inline" /> AI 将根据风格描述自动生成歌词
                </p>
              ) : null}
              {lyricsWarnings.length > 0 && (
                <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 px-3 py-2 text-xs text-yellow-400 space-y-1">
                  <p className="font-medium">⚠ 检测到非标准结构标签：</p>
                  <p>{lyricsWarnings.map((w) => `[${w}]`).join("、")}</p>
                  <p className="text-yellow-400/60">API 支持的标签：{API_SUPPORTED_TAGS.join(", ")}</p>
                </div>
              )}
            </div>
      </div>

      {/* Right: Parameters */}
      <div className="w-80 flex-shrink-0 space-y-4 overflow-y-auto">
        {/* Style Params */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground">风格参数</h3>

          {/* Vocals */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-1.5">
              <Mic2 className="h-3.5 w-3.5 text-primary" />
              声线
            </label>
            <select
              value=""
              onChange={(e) => { if (e.target.value) { setPrompt(p => p ? `${p}, ${e.target.value}` : e.target.value); } }}
              className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">声线（点击追加）</option>
              {VOCAL_OPTIONS.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          {/* Genre */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-1.5">
              <Disc3 className="h-3.5 w-3.5 text-primary" />
              流派
            </label>
            <select
              value=""
              onChange={(e) => { if (e.target.value) { setGenre(e.target.value); setPrompt(p => p ? `${p}, ${e.target.value}` : e.target.value); } }}
              className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">流派（点击追加）</option>
              {GENRE_OPTIONS.map((g) => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
          </div>

          {/* Language */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-primary" />
              语言
            </label>
            <select
              value=""
              onChange={(e) => { if (e.target.value) { setPrompt(p => p ? `${p}, ${e.target.value}` : e.target.value); } }}
              className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">语言（点击追加）</option>
              {LANGUAGE_OPTIONS.filter(l => l.value).map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>

          {/* Mood */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5 text-primary" />
              情绪
            </label>
            <select
              value=""
              onChange={(e) => { if (e.target.value) { setPrompt(p => p ? `${p}, ${e.target.value}` : e.target.value); } }}
              className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">情绪（点击追加）</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Instruments */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center justify-between">
              <span className="flex items-center gap-1.5"><Guitar className="h-3.5 w-3.5 text-primary" />乐器</span>
              {(() => {
                const lower = prompt.toLowerCase();
                const found = INSTRUMENT_OPTIONS.filter((i) => lower.includes(i.value.toLowerCase()));
                return found.length > 0 ? (
                  <span className="text-[10px] text-primary">
                    风格描述已含: {found.map((i) => i.value).join(", ")}
                  </span>
                ) : null;
              })()}
            </label>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {INSTRUMENT_OPTIONS.map((inst) => {
                const inPrompt = prompt.toLowerCase().includes(inst.value.toLowerCase());
                return (
                  <button
                    key={inst.value}
                    onClick={() => toggleInstrument(inst.value)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs transition-colors",
                      inPrompt
                        ? "border-green-500/50 bg-green-500/10 text-green-400"
                        : instruments.includes(inst.value)
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:bg-secondary"
                    )}
                  >
                    {inst.label}
                    {inPrompt && " ✓"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* BPM */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5 text-primary" />
              BPM: {bpm}
            </label>
            <input
              type="range"
              min={40}
              max={240}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full mt-1 accent-primary"
            />
          </div>

          {/* Key */}
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-primary" />
              调性
            </label>
            <select
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full mt-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">默认</option>
              {KEY_OPTIONS.map((k) => (
                <option key={k.value} value={k.value}>{k.label}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Advanced */}
        <div className="glass-card rounded-xl">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex w-full items-center justify-between p-4 text-sm font-semibold text-foreground"
          >
            高级参数
            {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showAdvanced && (
            <div className="px-4 pb-4 space-y-3">
              <input
                value={references}
                onChange={(e) => setReferences(e.target.value)}
                placeholder="参考艺人 (如 similar to Ed Sheeran)"
                className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                value={avoid}
                onChange={(e) => setAvoid(e.target.value)}
                placeholder="避免元素"
                className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                value={useCase}
                onChange={(e) => setUseCase(e.target.value)}
                placeholder="用途 (背景音乐/主题曲/...)"
                className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                placeholder="额外要求"
                className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={generating || !prompt.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all duration-200 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] active:scale-[0.98]"
        >
          {generating ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              {genStage}
            </>
          ) : (
            <>
              <Volume2 className="h-5 w-5" />
              生成音乐
            </>
          )}
        </button>

        {/* Progress */}
        {generating && (
          <div className="space-y-2">
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${genProgress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground text-center">{genProgress}%</p>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm text-green-400 font-semibold">
              <Music className="h-4 w-4" />
              生成完成
            </div>
            <div className="rounded-lg bg-black/20 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground font-medium">{result.file}</span>
                <span className="text-xs text-muted-foreground">{result.size}</span>
              </div>
              <div className="flex items-center gap-3">
                <button className="rounded-full bg-primary p-2 text-primary-foreground hover:bg-primary/90 transition-colors">
                  <Volume2 className="h-4 w-4" />
                </button>
                <div className="flex-1 h-1.5 rounded-full bg-secondary">
                  <div className="h-full w-0 rounded-full bg-primary" />
                </div>
                <span className="text-xs text-muted-foreground">0:00 / {result.duration}</span>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground">
              [Mock] 此为模拟生成结果。Tauri 编译后将调用 mmx-cli 真实生成并保存到音乐目录。
            </p>
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
