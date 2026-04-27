import { useState, useCallback } from "react";
import { cn } from "../../lib/utils";
import { useMusicLibraryStore } from "../../stores/musicLibraryStore";
import { useAppStore } from "../../stores/appStore";
import { useLyricsHistoryStore, LyricsRecord } from "../../stores/lyricsHistoryStore";
import {
  Library,
  Search,
  Trash2,
  Music,
  Clock,
  Filter,
  Grid3x3,
  List,
  Volume2,
  History,
  ArrowLeft,
} from "lucide-react";

interface MockTrack {
  id: string;
  title: string;
  type: "generate" | "cover";
  genre: string;
  duration: string;
  createdAt: string;
  prompt: string;
  fileName?: string;
  size?: string;
  format?: string;
}

const MOCK_TRACKS: MockTrack[] = [
  {
    id: "1",
    title: "夏日阳光",
    type: "generate",
    genre: "Pop",
    duration: "3:24",
    createdAt: "2026-04-26",
    prompt: "温暖的夏日流行曲，轻快的节奏",
  },
  {
    id: "2",
    title: "月光小夜曲",
    type: "generate",
    genre: "Classical",
    duration: "4:12",
    createdAt: "2026-04-25",
    prompt: "安静的钢琴独奏，月光下的旋律",
  },
  {
    id: "3",
    title: "城市漫步 (Cover)",
    type: "cover",
    genre: "Folk",
    duration: "3:45",
    createdAt: "2026-04-25",
    prompt: "独立民谣风格翻唱，原声吉他",
  },
  {
    id: "4",
    title: "电子星河",
    type: "generate",
    genre: "Electronic",
    duration: "5:01",
    createdAt: "2026-04-24",
    prompt: "梦幻电子音乐，合成器铺底",
  },
  {
    id: "5",
    title: "远方的歌",
    type: "generate",
    genre: "Folk",
    duration: "3:58",
    createdAt: "2026-04-23",
    prompt: "民谣风格，吉他与口琴",
  },
  {
    id: "6",
    title: "雨中摇滚 (Cover)",
    type: "cover",
    genre: "Rock",
    duration: "4:33",
    createdAt: "2026-04-22",
    prompt: "重摇滚风格翻唱",
  },
];

type ViewMode = "grid" | "list";
type TypeFilter = "all" | "generate" | "cover";

export default function MusicLibrary() {
  const { tracks, removeTrack } = useMusicLibraryStore();
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");

  const currentPlayingId = useAppStore((s) => s.currentPlayingId);
  const setCurrentPlayingId = useAppStore((s) => s.setCurrentPlayingId);

  const handleSelectTrack = useCallback((id: string) => {
    setCurrentPlayingId(id);
  }, [setCurrentPlayingId]);

  const handleDelete = useCallback((e: React.MouseEvent, track: MockTrack) => {
    e.stopPropagation();
    if (window.confirm(`确认删除「${track.title}」？\n（仅从音乐库移除，不会删除本地文件）`)) {
      removeTrack(track.id);
    }
  }, [removeTrack]);

  const { records: lyricsRecords, removeRecord: removeLyricsRecord } = useLyricsHistoryStore();
  const [lyricsConfirmDeleteId, setLyricsConfirmDeleteId] = useState<string | null>(null);
  const [previewRecord, setPreviewRecord] = useState<LyricsRecord | null>(null);

  const allTracks = tracks.length > 0 ? tracks : MOCK_TRACKS;
  const filtered = allTracks.filter((t) => {
    if (typeFilter !== "all" && t.type !== typeFilter) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.prompt.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <>
    <div className="flex h-full gap-4 max-w-6xl mx-auto w-full">
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Library className="h-5 w-5 text-primary" />
          音乐库
          <span className="text-sm font-normal text-muted-foreground">
            ({filtered.length} 首)
          </span>
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "rounded-lg p-2 transition-colors",
              viewMode === "grid" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary"
            )}
          >
            <Grid3x3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={cn(
              "rounded-lg p-2 transition-colors",
              viewMode === "list" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary"
            )}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索歌曲名称或描述..."
            className="w-full rounded-lg border border-input bg-card pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex gap-1">
          {([
            { key: "all", label: "全部" },
            { key: "generate", label: "生成" },
          ] as { key: TypeFilter; label: string }[]).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTypeFilter(key)}
              className={cn(
                "flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                typeFilter === key
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-secondary"
              )}
            >
              <Filter className="h-3 w-3" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Track List */}
      <div className="flex-1 overflow-y-auto">
        {viewMode === "list" ? (
          <div className="space-y-1">
            {filtered.map((track) => (
              <div
                key={track.id}
                onClick={() => handleSelectTrack(track.id)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors group cursor-pointer",
                  currentPlayingId === track.id ? "bg-primary/10" : "hover:bg-secondary"
                )}
              >
                <div className="flex-shrink-0 w-8 flex items-center justify-center">
                  {currentPlayingId === track.id ? (
                    <Volume2 className="h-4 w-4 text-primary animate-pulse" />
                  ) : (
                    <Music className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary/60" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm font-medium truncate", currentPlayingId === track.id ? "text-primary" : "text-foreground")}>{track.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{track.prompt}</p>
                </div>
                <span className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium",
                  track.type === "generate"
                    ? "bg-blue-500/10 text-blue-400"
                    : "bg-purple-500/10 text-purple-400"
                )}>
                  {track.type === "generate" ? "生成" : "翻唱"}
                </span>
                <span className="text-xs text-muted-foreground">{track.genre}</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {track.duration}
                </span>
                <span className="text-xs text-muted-foreground">{track.createdAt}</span>
                <button
                  onClick={(e) => handleDelete(e, track)}
                  className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((track) => (
              <div
                key={track.id}
                className="glass-card rounded-xl p-4 space-y-3 hover:border-primary/50 transition-all duration-200 group hover-lift"
              >
                <div
                  onClick={() => handleSelectTrack(track.id)}
                  className="relative aspect-square rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center cursor-pointer"
                >
                  {currentPlayingId === track.id ? (
                    <Volume2 className="h-10 w-10 text-primary animate-pulse" />
                  ) : (
                    <Music className="h-12 w-12 text-primary/40" />
                  )}
                </div>
                <div>
                  <p className={cn("text-sm font-medium truncate", currentPlayingId === track.id ? "text-primary" : "text-foreground")}>{track.title}</p>
                  <p className="text-xs text-muted-foreground">{track.genre} · {track.duration}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Music className="h-12 w-12 mb-3 opacity-30" />
            {tracks.length === 0 ? (
              <>
                <p className="text-sm font-medium">还没有生成过音乐</p>
                <p className="text-xs mt-1 mb-4 text-muted-foreground/60">开始创作，你的作品将在此显示</p>
                <div className="flex gap-2">
                  <a href="/generate" className="rounded-lg bg-primary/10 text-primary px-4 py-2 text-xs font-medium hover:bg-primary/20 transition-colors">
                    去生成音乐
                  </a>
                          </div>
              </>
            ) : (
              <p className="text-sm">没有找到匹配的歌曲</p>
            )}
          </div>
        )}
      </div>
      </div>

      {/* Right Sidebar: Lyrics History */}
      <div className="w-56 flex-shrink-0 overflow-y-auto">
        <div className="glass-card rounded-xl p-4 space-y-3 h-full">
          {previewRecord ? (
            <>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewRecord(null)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <h3 className="text-xs font-semibold text-foreground/80 uppercase tracking-wider truncate flex-1">{previewRecord.title}</h3>
              </div>
              <p className="text-[10px] text-muted-foreground">
                {previewRecord.source === "ai" ? "AI" : previewRecord.source === "import" ? "导入" : "手动"} · {previewRecord.createdAt}
              </p>
              <pre className="text-xs text-foreground/80 whitespace-pre-wrap font-mono leading-relaxed overflow-y-auto max-h-[calc(100vh-280px)]">{previewRecord.content}</pre>
            </>
          ) : (
            <>
              <h3 className="text-xs font-semibold text-foreground/80 flex items-center gap-2 uppercase tracking-wider">
                <History className="h-3.5 w-3.5 text-primary" />
                歌词历史
                <span className="text-xs font-normal text-muted-foreground">({lyricsRecords.length})</span>
              </h3>
              {lyricsRecords.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">暂无记录</p>
              ) : (
                <div className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-240px)]">
                  {lyricsRecords.map((r) => (
                    <div
                      key={r.id}
                      className="group rounded-lg border border-border p-2.5 hover:border-primary/50 transition-colors cursor-pointer"
                      onClick={() => setPreviewRecord(r)}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <p className="text-xs font-medium text-foreground truncate flex-1">{r.title}</p>
                        <button
                          onClick={(e) => { e.stopPropagation(); setLyricsConfirmDeleteId(r.id); }}
                          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-0.5"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {r.source === "ai" ? "AI" : r.source === "import" ? "导入" : "手动"} · {r.createdAt}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{r.content.slice(0, 40)}...</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>

      {/* Lyrics Delete Confirm */}
      {lyricsConfirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="glass-card rounded-xl p-6 w-72 space-y-4 border border-border">
            <p className="text-sm font-medium text-foreground">确认删除这条歌词记录？</p>
            <p className="text-xs text-muted-foreground">此操作不可撤销。</p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setLyricsConfirmDeleteId(null)}
                className="rounded-lg border border-border px-4 py-1.5 text-sm text-muted-foreground hover:bg-secondary transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => { removeLyricsRecord(lyricsConfirmDeleteId!); setLyricsConfirmDeleteId(null); if (previewRecord?.id === lyricsConfirmDeleteId) setPreviewRecord(null); }}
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
