import { useRef, useState, useEffect, useCallback } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import { Music, PenLine, Disc3, Library, Settings, Play, Pause, SkipForward, SkipBack, Volume2, BookOpen } from "lucide-react";
import { cn } from "../lib/utils";
import { useMusicLibraryStore } from "../stores/musicLibraryStore";
import { useAppStore } from "../stores/appStore";
import { isTauri } from "../lib/tauri";

const navItems = [
  { to: "/", label: "歌词工作台", icon: PenLine, desc: "AI 创作歌词" },
  { to: "/generate", label: "音乐生成", icon: Music, desc: "生成原创音乐" },
  { to: "/library", label: "音乐库", icon: Library, desc: "管理音乐文件" },
  { to: "/guide", label: "使用说明", icon: BookOpen, desc: "快速上手指南" },
  { to: "/settings", label: "设置", icon: Settings, desc: "应用配置" },
];

export default function MainLayout() {
  const location = useLocation();
  const tracks = useMusicLibraryStore((s) => s.tracks);
  const currentPlayingId = useAppStore((s) => s.currentPlayingId);
  const setCurrentPlayingId = useAppStore((s) => s.setCurrentPlayingId);

  const currentTrack = tracks.find((t) => t.id === currentPlayingId) ?? null;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("0:00");
  const [duration, setDuration] = useState("0:00");

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const togglePlay = useCallback(() => {
    if (!audioRef.current || !currentTrack?.audioUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setIsPlaying((p) => !p);
  }, [isPlaying, currentTrack]);

  const playNext = useCallback(() => {
    const idx = tracks.findIndex((t) => t.id === currentTrack?.id);
    if (idx >= 0 && idx < tracks.length - 1) setCurrentPlayingId(tracks[idx + 1].id);
  }, [tracks, currentTrack, setCurrentPlayingId]);

  const playPrev = useCallback(() => {
    const idx = tracks.findIndex((t) => t.id === currentTrack?.id);
    if (idx > 0) setCurrentPlayingId(tracks[idx - 1].id);
  }, [tracks, currentTrack, setCurrentPlayingId]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.audioUrl) return;

    const load = async () => {
      let src = currentTrack.audioUrl!;
      if (isTauri) {
        try {
          const { convertFileSrc } = await import("@tauri-apps/api/core");
          const filePath = src.startsWith("file://") ? src.slice(7) : src;
          src = convertFileSrc(filePath);
        } catch {}
      }
      audio.src = src;
      audio.load();
      setProgress(0);
      setCurrentTime("0:00");
      setDuration("0:00");
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    };
    load();
  }, [currentTrack?.id]);

  return (
    <div className="flex h-screen w-screen bg-background">
      {/* Sidebar */}
      <aside className="flex w-56 flex-col border-r border-border bg-card/80 backdrop-blur-sm">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-border">
          <div className="relative">
            <Disc3 className="h-8 w-8 text-primary animate-spin-slow" />
            <div className="absolute inset-0 rounded-full bg-primary/10 blur-md" />
          </div>
          <div>
            <span className="text-base font-bold text-foreground tracking-tight">Music Studio</span>
            <p className="text-[9px] text-muted-foreground -mt-0.5">Powered by MiniMax</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-3 space-y-0.5">
          {navItems.map(({ to, label, icon: Icon, desc }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary glow-border"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-primary" />
                  )}
                  <Icon className={cn("h-4 w-4 transition-transform duration-200", isActive ? "scale-110" : "group-hover:scale-105")} />
                  <div className="flex-1 min-w-0">
                    <span className="block">{label}</span>
                    {isActive && (
                      <span className="block text-[9px] text-primary/60 -mt-0.5 animate-fade-in">{desc}</span>
                    )}
                  </div>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/60">
            <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
            MiniMax Music Studio v0.1.0
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto pl-8 pr-10 py-6 animate-fade-in" key={location.pathname}>
          <Outlet />
        </div>

        {/* Mini Player */}
        <div className="h-16 border-t border-border bg-card/80 backdrop-blur-sm flex items-center pl-10 pr-14 gap-4 overflow-hidden">
          <audio
            ref={audioRef}
            onTimeUpdate={() => {
              const a = audioRef.current;
              if (a && a.duration) {
                setProgress((a.currentTime / a.duration) * 100);
                setCurrentTime(formatTime(a.currentTime));
                setDuration(formatTime(a.duration));
              }
            }}
            onLoadedMetadata={() => {
              const a = audioRef.current;
              if (a && a.duration) setDuration(formatTime(a.duration));
            }}
            onEnded={() => { setIsPlaying(false); playNext(); }}
          />

          {/* Left: Track info */}
          <div className="flex items-center gap-3 w-52 flex-shrink-0 min-w-0">
            <div className={cn(
              "h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0",
              currentTrack ? "bg-gradient-to-br from-primary/30 to-primary/5" : "bg-secondary/50"
            )}>
              <Music className={cn("h-5 w-5", currentTrack ? "text-primary/60" : "text-muted-foreground/30")} />
            </div>
            {currentTrack ? (
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{currentTrack.title}</p>
                <p className="text-[10px] text-muted-foreground">{currentTrack.genre}</p>
              </div>
            ) : (
              <span className="text-sm text-muted-foreground/50">点击曲目开始播放</span>
            )}
          </div>

          {/* Center: Controls + Progress */}
          <div className="flex-1 flex flex-col items-center gap-1.5 min-w-0 px-2">
            {/* Buttons */}
            <div className="flex items-center gap-3">
              <button onClick={playPrev} disabled={!currentTrack} className="text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                onClick={togglePlay}
                disabled={!currentTrack?.audioUrl}
                className={cn(
                  "rounded-full p-1.5 transition-colors",
                  currentTrack?.audioUrl
                    ? "bg-primary text-primary-foreground hover:bg-primary/80"
                    : "bg-secondary/50 text-muted-foreground/40 cursor-not-allowed"
                )}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button onClick={playNext} disabled={!currentTrack} className="text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
            {/* Progress bar + time */}
            <div className="flex items-center gap-2 w-full">
              <span className="text-[10px] text-muted-foreground w-8 text-right flex-shrink-0">{currentTime}</span>
              <div
                className="flex-1 h-1 rounded-full bg-secondary cursor-pointer group/progress"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pct = (e.clientX - rect.left) / rect.width;
                  if (audioRef.current?.duration) {
                    audioRef.current.currentTime = pct * audioRef.current.duration;
                  }
                }}
              >
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[10px] text-muted-foreground w-8 flex-shrink-0">{duration}</span>
            </div>
          </div>

          {/* Right: Volume */}
          <div className="flex items-center gap-2 w-24 flex-shrink-0">
            <Volume2 className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <div
              className="flex-1 h-1 rounded-full bg-secondary cursor-pointer relative"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setVolume(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
              }}
            >
              <div className="h-full rounded-full bg-primary/70" style={{ width: `${volume * 100}%` }} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
