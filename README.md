<div align="center">

# 🎵 MiniMax Music Studio

**基于 MiniMax AI 的可视化音乐创作桌面工具**

[![Platform](https://img.shields.io/badge/Platform-Windows-blue?logo=windows&logoColor=white)](https://github.com)
[![Tauri](https://img.shields.io/badge/Tauri-2.x-24C8D8?logo=tauri&logoColor=white)](https://tauri.app)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

*告别命令行，用可视化界面驾驭 MiniMax 顶级音乐 AI 模型*

</div>

---

## ✨ 核心功能

| 功能模块 | 描述 |
|----------|------|
| 🎼 **AI 歌词工作台** | 选择曲风模板，或一键让 AI 生成完整歌词；支持 18 种结构模板、多语言创作、历史记录管理 |
| 🚀 **AI 音乐生成** | 输入风格描述即可生成完整歌曲；支持声线、流派、情绪、乐器、BPM、调性精细调控 |
| 📚 **音乐库** | 自动收录所有生成作品；内置播放器支持本地音频回放、进度控制；附带歌词历史速查侧栏 |
| ⚙️ **智能设置** | mmx-cli 状态一次检测永久缓存；模型选择（付费 / 免费）全局生效 |

---

## 🖥️ 界面预览

> 截图将在首次发布后更新

---

## 🔧 前置要求

在使用本应用前，需要先安装并配置 **MiniMax CLI**：

```bash
# 1. 安装 mmx-cli（需要 Node.js 18+）
npm install -g mmx-cli

# 2. 登录并绑定 MiniMax API Key
mmx login

# 3. 验证安装（能列出模型则正常）
mmx music list-models
```

> 获取 API Key：前往 [MiniMax 开放平台](https://www.minimaxi.com) 注册并创建应用

---

## 📦 安装应用

前往 [Releases](../../releases) 页面下载最新版安装包：

- **Windows**：`minimax-music-studio_x.x.x_x64-setup.exe`

下载后双击安装，启动即用。

---

## 🚀 快速上手

1. **首次启动** → 应用自动检测 mmx-cli 安装与认证状态
2. **设置页** → 配置音乐保存目录、选择 API 模型（`music-2.6` 推荐）
3. **歌词工作台** → 选择模板或输入主题让 AI 创作歌词
4. **音乐生成** → 粘贴歌词、填写风格描述，点击「生成音乐」
5. **音乐库** → 生成完成后自动入库，点击行即可播放

---

## 🛠️ 技术栈

```
Frontend   React 18 + TypeScript + Tailwind CSS + Zustand
Backend    Rust (Tauri 2)
AI         MiniMax music-2.6 / music-2.6-free（via mmx-cli）
Build      Vite + cargo-tauri
```

---

## 🏗️ 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器（Web 预览）
npm run dev

# 启动 Tauri 开发模式
npm run tauri dev

# 打包发布版
npm run tauri build
```

> 需要 Rust 工具链：`rustup` + `cargo`，以及 Node.js 18+

---

## 📄 开源协议

[MIT License](LICENSE) © 2025 灵数造艺 Ai创意

联系：[zwbigi@gmail.com](mailto:zwbigi@gmail.com)
