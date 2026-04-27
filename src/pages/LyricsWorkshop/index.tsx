import { useState } from "react";
import { useLyricsEditor } from "../../hooks/useLyricsEditor";
import { TEMPLATE_LIST, LYRICS_TEMPLATES } from "../../lib/lyricsTemplates";
import {
  PenLine,
  Sparkles,
  FileDown,
  FileUp,
  Loader2,
  Music,
  Mic,
  Guitar,
  Drum,
  Headphones,
  Zap,
  History,
  Trash2,
  Save,
  Copy,
  Check,
  Heart,
  Star,
  Film,
  Baby,
  Hand,
  Disc3,
  Layers,
  Palette,
} from "lucide-react";

const templateIcons: Record<string, React.ReactNode> = {
  pop: <Music className="h-4 w-4" />,
  folk: <Guitar className="h-4 w-4" />,
  rap: <Mic className="h-4 w-4" />,
  rock: <Drum className="h-4 w-4" />,
  rnb: <Headphones className="h-4 w-4" />,
  electronic: <Zap className="h-4 w-4" />,
  jpop: <Star className="h-4 w-4" />,
  blues: <Disc3 className="h-4 w-4" />,
  chinese: <Palette className="h-4 w-4" />,
  narrative: <Layers className="h-4 w-4" />,
  ballad: <Heart className="h-4 w-4" />,
  funk: <Hand className="h-4 w-4" />,
  jazz: <Headphones className="h-4 w-4" />,
  ost: <Film className="h-4 w-4" />,
  nursery: <Baby className="h-4 w-4" />,
  gospel: <Mic className="h-4 w-4" />,
  reggae: <Music className="h-4 w-4" />,
  bossanova: <Guitar className="h-4 w-4" />,
};

const TOPIC_PRESETS = [
  { group: "情感", items: ["爱情", "失恋", "暗恋", "思念", "友情", "表白", "陪伴", "感恩", "感动", "祝福", "甜蜜", "等待", "道歉", "释怀"] },
  { group: "季节/自然", items: ["春天", "夏日", "秋天", "冬天", "大海", "星空", "雨天", "日落", "山川"] },
  { group: "人生", items: ["青春", "成长", "离别", "回忆", "梦想", "自由", "旅行", "奋斗", "毕业", "重逢"] },
  { group: "场景", items: ["深夜", "城市", "故乡", "校园", "咖啡馆", "列车", "海边", "街头"] },
  { group: "其他", items: ["孤独", "治愈", "派对", "战斗", "童话", "时间", "命运", "午后"] },
];

const STYLE_PRESETS = [
  "Pop 流行", "Folk 民谣", "Rock 摇滚", "R&B", "Electronic 电子",
  "Hip-Hop 说唱", "Jazz 爵士", "Blues 蓝调", "J-Pop", "Chinese Folk 古风",
  "Ballad 抒情", "Funk", "Reggae 雷鬼", "Bossa Nova", "Gospel 福音",
  "OST 影视", "Nursery 儿歌",
];

const TEMPLATE_STYLE_MAP: Record<string, string> = {
  pop: "Pop 流行",
  folk: "Folk 民谣",
  rap: "Hip-Hop 说唱",
  rock: "Rock 摇滚",
  rnb: "R&B",
  electronic: "Electronic 电子",
  jpop: "J-Pop",
  blues: "Blues 蓝调",
  chinese: "Chinese Folk 古风",
  narrative: "Folk 民谣",
  ballad: "Ballad 抒情",
  funk: "Funk",
  jazz: "Jazz 爵士",
  ost: "OST 影视",
  nursery: "Nursery 儿歌",
  gospel: "Gospel 福音",
  reggae: "Reggae 雷鬼",
  bossanova: "Bossa Nova",
};

const LANGUAGE_OPTIONS = [
  { value: "zh", label: "中文（普通话）" },
  { value: "cantonese", label: "粤语（广东话）" },
  { value: "hokkien", label: "台语（闽南语）" },
  { value: "en", label: "English（英语）" },
  { value: "ja", label: "日本語（日语）" },
  { value: "ko", label: "한국어（韩语）" },
  { value: "es", label: "Español（西班牙语）" },
  { value: "fr", label: "Français（法语）" },
  { value: "pt", label: "Português（葡萄牙语）" },
  { value: "it", label: "Italiano（意大利语）" },
  { value: "de", label: "Deutsch（德语）" },
  { value: "ru", label: "Русский（俄语）" },
  { value: "ar", label: "العربية（阿拉伯语）" },
  { value: "hi", label: "हिन्दी（印地语）" },
  { value: "th", label: "ภาษาไทย（泰语）" },
  { value: "vi", label: "Tiếng Việt（越南语）" },
  { value: "ms", label: "Bahasa Melayu（马来语）" },
  { value: "zh-en", label: "中英混合" },
  { value: "zh-ja", label: "中日混合" },
  { value: "zh-ko", label: "中韩混合" },
];

const MOOD_PRESETS = [
  "温暖", "忧伤", "欢快", "激昂", "宁静", "浪漫", "怀旧",
  "神秘", "梦幻", "治愈", "孤寂", "庄严", "俏皮", "紧张",
  "甜蜜", "惆怅", "阳光", "热血", "空灵", "沧桑", "阴暗",
  "慵懒", "坚定", "温柔",
];

export default function LyricsWorkshop() {
  const {
    content,
    setContent,
    title,
    setTitle,
    generating,
    error,
    generateFromAI,
    saveToFile,
    loadFromFile,
    saveToHistory,
    loadFromHistory,
    removeRecord,
    records,
  } = useLyricsEditor();

  const [aiTopic, setAiTopic] = useState("");
  const [aiStyle, setAiStyle] = useState("");
  const [aiMood, setAiMood] = useState("");
  const [aiLanguage, setAiLanguage] = useState("zh");
  const [topicCustom, setTopicCustom] = useState(false);
  const [styleCustom, setStyleCustom] = useState(false);
  const [moodCustom, setMoodCustom] = useState(false);

  const wordCount = content.length;
  const lineCount = content ? content.split("\n").length : 0;
  const [copied, setCopied] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCopy = async () => {
    if (!content.trim()) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
    <div className="flex h-full gap-4">
      {/* Left Panel: Templates + AI */}
      <div className="w-64 flex-shrink-0 space-y-4 overflow-y-auto">
        {/* Templates */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold text-foreground/80 uppercase tracking-wider">结构模板</h3>
          <div className="grid grid-cols-3 gap-1.5">
            {TEMPLATE_LIST.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => {
                  setContent(LYRICS_TEMPLATES[key].content);
                  if (TEMPLATE_STYLE_MAP[key]) {
                    setAiStyle(TEMPLATE_STYLE_MAP[key]);
                    setStyleCustom(false);
                  }
                }}
                className="flex flex-col items-center gap-0.5 rounded-lg border border-border/50 p-2 text-[10px] text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all duration-200 hover-lift"
              >
                {templateIcons[key]}
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* AI Generate */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold text-foreground/80 flex items-center gap-2 uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            AI 生成歌词
          </h3>
          <div className="space-y-2">
            {/* Topic */}
            {topicCustom ? (
              <div className="flex gap-1">
                <input
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="输入自定义主题..."
                  className="flex-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  autoFocus
                />
                <button
                  onClick={() => { setTopicCustom(false); setAiTopic(""); }}
                  className="rounded-lg border border-border px-2 text-xs text-muted-foreground hover:bg-secondary"
                >×</button>
              </div>
            ) : (
              <select
                value={aiTopic}
                onChange={(e) => {
                  if (e.target.value === "__custom__") { setTopicCustom(true); setAiTopic(""); }
                  else setAiTopic(e.target.value);
                }}
                className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">选择主题...</option>
                {TOPIC_PRESETS.map((g) => (
                  <optgroup key={g.group} label={g.group}>
                    {g.items.map((t) => <option key={t} value={t}>{t}</option>)}
                  </optgroup>
                ))}
                <option value="__custom__">✨ 自定义主题...</option>
              </select>
            )}

            {/* Style */}
            {styleCustom ? (
              <div className="flex gap-1">
                <input
                  value={aiStyle}
                  onChange={(e) => setAiStyle(e.target.value)}
                  placeholder="输入自定义风格..."
                  className="flex-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  autoFocus
                />
                <button
                  onClick={() => { setStyleCustom(false); setAiStyle(""); }}
                  className="rounded-lg border border-border px-2 text-xs text-muted-foreground hover:bg-secondary"
                >×</button>
              </div>
            ) : (
              <select
                value={aiStyle}
                onChange={(e) => {
                  if (e.target.value === "__custom__") { setStyleCustom(true); setAiStyle(""); }
                  else setAiStyle(e.target.value);
                }}
                className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">选择风格...</option>
                {STYLE_PRESETS.map((s) => <option key={s} value={s}>{s}</option>)}
                <option value="__custom__">✨ 自定义风格...</option>
              </select>
            )}

            {/* Mood */}
            {moodCustom ? (
              <div className="flex gap-1">
                <input
                  value={aiMood}
                  onChange={(e) => setAiMood(e.target.value)}
                  placeholder="输入自定义情感..."
                  className="flex-1 rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  autoFocus
                />
                <button
                  onClick={() => { setMoodCustom(false); setAiMood(""); }}
                  className="rounded-lg border border-border px-2 text-xs text-muted-foreground hover:bg-secondary"
                >×</button>
              </div>
            ) : (
              <select
                value={aiMood}
                onChange={(e) => {
                  if (e.target.value === "__custom__") { setMoodCustom(true); setAiMood(""); }
                  else setAiMood(e.target.value);
                }}
                className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">选择情感...</option>
                {MOOD_PRESETS.map((m) => <option key={m} value={m}>{m}</option>)}
                <option value="__custom__">✨ 自定义情感...</option>
              </select>
            )}
            {/* Language */}
            <select
              value={aiLanguage}
              onChange={(e) => setAiLanguage(e.target.value)}
              className="w-full rounded-lg border border-input bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {LANGUAGE_OPTIONS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
            <button
              onClick={() => generateFromAI(aiTopic, aiStyle, aiMood, aiLanguage)}
              disabled={generating || !aiTopic.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all duration-200 hover:shadow-[0_0_16px_rgba(139,92,246,0.25)] active:scale-[0.98]"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              生成歌词
            </button>
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        {/* File Actions */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold text-foreground/80 uppercase tracking-wider">文件操作</h3>
          <button
            onClick={saveToFile}
            disabled={!content}
            className="flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-secondary disabled:opacity-50"
          >
            <FileDown className="h-4 w-4" />
            保存为文件
          </button>
          <button
            onClick={loadFromFile}
            className="flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-secondary"
          >
            <FileUp className="h-4 w-4" />
            导入文件
          </button>
          <button
            onClick={saveToHistory}
            disabled={!content.trim()}
            className="flex w-full items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-primary hover:bg-primary/10 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            保存到历史
          </button>
        </div>
      </div>

      {/* Center: Editor */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="mb-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-input bg-card px-4 py-2.5 text-lg font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="歌词标题"
          />
        </div>
        <div className="flex-1 rounded-xl border border-border/50 bg-card/50 overflow-hidden glow-border">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={"在此编写歌词...\n\n使用 [Verse] [Chorus] [Bridge] [Outro] 标记段落\n使用 (quietly) (powerful) 标记演唱指示"}
            className="h-full w-full resize-none bg-transparent p-4 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none font-mono"
            spellCheck={false}
          />
        </div>
        <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
          <span>{wordCount} 字</span>
          <span>{lineCount} 行</span>
          <span className="flex items-center gap-1">
            <PenLine className="h-3 w-3" />
            {content ? "已编辑" : "空白"}
          </span>
          <button
            onClick={handleCopy}
            disabled={!content.trim()}
            className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 hover:bg-secondary transition-colors disabled:opacity-30"
          >
            {copied ? (
              <><Check className="h-3 w-3 text-green-400" /><span className="text-green-400">已复制</span></>
            ) : (
              <><Copy className="h-3 w-3" />一键复制</>
            )}
          </button>
        </div>
      </div>

      {/* Right: History */}
      <div className="w-56 flex-shrink-0 overflow-y-auto">
        <div className="glass-card rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold text-foreground/80 flex items-center gap-2 uppercase tracking-wider">
            <History className="h-3.5 w-3.5 text-primary" />
            历史记录
            <span className="text-xs font-normal text-muted-foreground">({records.length})</span>
          </h3>
          {records.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4 text-center">
              暂无记录
            </p>
          ) : (
            <div className="space-y-1.5 max-h-[calc(100vh-240px)] overflow-y-auto">
              {records.map((r) => (
                <div
                  key={r.id}
                  className="group rounded-lg border border-border p-2.5 hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => loadFromHistory(r.id)}
                >
                  <div className="flex items-start justify-between gap-1">
                    <p className="text-xs font-medium text-foreground truncate flex-1">{r.title}</p>
                    <button
                      onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(r.id); }}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-0.5"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {r.source === "ai" ? "AI" : r.source === "import" ? "导入" : "手动"} · {r.createdAt}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                    {r.content.slice(0, 40)}...
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>

      {/* Delete Confirm Dialog */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="glass-card rounded-xl p-6 w-72 space-y-4 border border-border">
            <p className="text-sm font-medium text-foreground">确认删除这条历史记录？</p>
            <p className="text-xs text-muted-foreground">此操作不可撤销。</p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-lg border border-border px-4 py-1.5 text-sm text-muted-foreground hover:bg-secondary transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => { removeRecord(confirmDeleteId!); setConfirmDeleteId(null); }}
                className="rounded-lg bg-destructive px-4 py-1.5 text-sm text-white hover:bg-destructive/80 transition-colors"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
