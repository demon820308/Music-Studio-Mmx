import {
  BookOpen,
  PenLine,
  Music,
  Library,
  Settings,
  ArrowRight,
  Sparkles,
  Lightbulb,
  Zap,
  Terminal,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const installSteps = [
  { step: "1", cmd: "npm install -g mmx-cli", desc: "全局安装 MiniMax CLI（需要 Node.js 18+）" },
  { step: "2", cmd: "mmx login", desc: "登录并绑定 MiniMax API Key（按提示输入）" },
  { step: "3", cmd: "mmx music list-models", desc: "验证安装是否成功（能列出模型则正常）" },
];

const steps = [
  {
    icon: Settings,
    title: "0. 首次使用：配置应用设置",
    to: "/settings",
    color: "text-orange-400",
    bg: "bg-orange-400/10",
    items: [
      "在「设置」页确认 mmx-cli 状态为「已安装 / 已认证」",
      "在「音乐文件目录」填写本地保存路径（如 D:\\AI歌曲），生成文件会存到此处",
      "在「默认参数」选择 API 模型：music-2.6（付费推荐）或 music-2.6-free（免费限速）",
    ],
  },
  {
    icon: PenLine,
    title: "1. 歌词工作台",
    to: "/",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    items: [
      "选择结构模板（流行、摇滚、古风等 18 种）",
      "或让 AI 根据主题 + 风格 + 情感自动生成歌词",
      "手动编辑微调，支持复制 / 保存 / 历史记录",
      "歌词标签请使用 [Verse]、[Chorus] 等方括号格式",
    ],
  },
  {
    icon: Music,
    title: "2. 音乐生成",
    to: "/generate",
    color: "text-violet-400",
    bg: "bg-violet-400/10",
    items: [
      "填写「歌曲名称」作为文件名前缀（不影响生成内容）",
      "填写风格描述，右侧参数（声线、流派、情绪、乐器、BPM、调性）点击后自动追加",
      "歌词来源选「手动输入」粘贴歌词，或选「AI 自动生成」",
      "点击「生成音乐」，完成后自动保存到设置的目录并入音乐库",
    ],
  },
  {
    icon: Library,
    title: "3. 音乐库",
    to: "/library",
    color: "text-green-400",
    bg: "bg-green-400/10",
    items: [
      "自动收录所有生成结果",
      "点击曲目行，底部播放器自动播放本地音频文件",
      "支持上一首 / 下一首切换和进度条跳转",
      "按类型和关键词筛选查找",
    ],
  },
];

const tips = [
  {
    icon: Sparkles,
    title: "Prompt 越详细效果越好",
    desc: `比如"温暖民谣，男声吉他弹唱，BPM 85，G 大调"比"民谣"生成质量高很多。右侧参数栏点击即可自动追加到描述框。`,
  },
  {
    icon: Lightbulb,
    title: "歌词标签用方括号",
    desc: "API 支持 [Verse]、[Chorus]、[Bridge] 等 14 种方括号标签。若使用圆括号 (Verse) 会被识别为风格注释，导致歌词解析失败。",
  },
  {
    icon: Zap,
    title: "生成较慢请耐心等待",
    desc: "AI 谱曲通常需要 30～120 秒，超时上限为 300 秒。生成期间请勿关闭窗口，完成后结果自动入库。",
  },
];

export default function Guide() {
  return (
    <div className="max-w-3xl space-y-6 pb-8">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          使用说明
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          从配置到创作，快速上手 MiniMax Music Studio
        </p>
      </div>

      {/* Install Section */}
      <div className="glass-card rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Terminal className="h-4 w-4 text-primary" />
          安装 MiniMax CLI（首次使用必须）
        </h2>
        <p className="text-xs text-muted-foreground">在系统终端（CMD / PowerShell / Terminal）依次执行：</p>
        <div className="space-y-2">
          {installSteps.map(({ step, cmd, desc }) => (
            <div key={step} className="flex items-start gap-3">
              <span className="flex-shrink-0 h-5 w-5 rounded-full bg-primary/20 text-primary text-[10px] font-bold flex items-center justify-center mt-0.5">{step}</span>
              <div className="min-w-0">
                <code className="text-xs bg-secondary/80 text-primary px-2 py-0.5 rounded font-mono">{cmd}</code>
                <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground/70 pt-1 border-t border-border">
          获取 API Key：登录 <span className="text-primary">platform.minimaxi.com</span> → 账号设置 → API Key
        </p>
      </div>

      {/* Workflow Steps */}
      <div className="space-y-3">
        {steps.map((step) => (
          <NavLink
            key={step.to}
            to={step.to}
            className="glass-card rounded-xl p-4 flex gap-4 items-start hover:border-primary/30 transition-all duration-200 hover-lift block"
          >
            <div className={`${step.bg} rounded-lg p-2.5 mt-0.5`}>
              <step.icon className={`h-5 w-5 ${step.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">{step.title}</h3>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <ul className="mt-1.5 space-y-1">
                {step.items.map((item, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex gap-2">
                    <span className="text-primary/60 mt-0.5">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </NavLink>
        ))}
      </div>

      {/* Quick Tips */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">💡 小贴士</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {tips.map((tip, i) => (
            <div key={i} className="glass-card rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <tip.icon className="h-4 w-4 text-primary" />
                <h4 className="text-xs font-semibold text-foreground">{tip.title}</h4>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{tip.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Start */}
      <div className="glass-card rounded-xl p-5 glow-border">
        <h2 className="text-sm font-semibold text-foreground mb-3">🚀 快速开始</h2>
        <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
          <NavLink to="/settings" className="rounded-lg bg-orange-400/10 text-orange-400 px-2.5 py-1 font-medium hover:bg-orange-400/20 transition-colors">
            设置
          </NavLink>
          <ArrowRight className="h-3 w-3" />
          <span>配置存储目录</span>
          <ArrowRight className="h-3 w-3" />
          <NavLink to="/" className="rounded-lg bg-blue-400/10 text-blue-400 px-2.5 py-1 font-medium hover:bg-blue-400/20 transition-colors">
            歌词工作台
          </NavLink>
          <ArrowRight className="h-3 w-3" />
          <span>生成 / 编辑歌词</span>
          <ArrowRight className="h-3 w-3" />
          <NavLink to="/generate" className="rounded-lg bg-violet-400/10 text-violet-400 px-2.5 py-1 font-medium hover:bg-violet-400/20 transition-colors">
            音乐生成
          </NavLink>
          <ArrowRight className="h-3 w-3" />
          <span>填歌名 + 风格 + 歌词 → 生成</span>
          <ArrowRight className="h-3 w-3" />
          <NavLink to="/library" className="rounded-lg bg-green-400/10 text-green-400 px-2.5 py-1 font-medium hover:bg-green-400/20 transition-colors">
            音乐库
          </NavLink>
          <ArrowRight className="h-3 w-3" />
          <span>播放 & 管理</span>
        </div>
      </div>
    </div>
  );
}
