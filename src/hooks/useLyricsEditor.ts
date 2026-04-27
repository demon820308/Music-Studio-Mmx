import { useState, useCallback } from "react";
import { tauriCommand } from "../lib/tauri";
import { useLyricsHistoryStore } from "../stores/lyricsHistoryStore";

const LYRICS_SYSTEM_PROMPT = `你是一位专业词作者。请根据用户的要求创作歌词。

格式要求：
- 用方括号结构标签标记段落，只使用以下标签：[Intro]、[Verse 1]、[Verse 2]、[Pre Chorus]、[Chorus]、[Bridge]、[Outro]、[Interlude]、[Hook]、[Solo]
- 不要使用 [Pre-Chorus] 这种连字符写法，统一用空格如 [Pre Chorus]
- 每段歌词开头可以用圆括号标注演唱指示，如 (温柔地)、(渐强)、(有力地)
- 不要输出标题行（如 # 标题）
- 不要输出分割线（如 ---）
- 不要输出尾注或说明文字
- 只输出纯歌词内容，段落之间用一个空行分隔`;

export function useLyricsEditor() {
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("未命名歌词");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { records, addRecord, removeRecord } = useLyricsHistoryStore();

  const generateFromAI = useCallback(
    async (topic: string, style: string, mood: string, language?: string) => {
      setGenerating(true);
      setError(null);
      try {
        const langMap: Record<string, string> = {
          zh: "中文", cantonese: "粤语", hokkien: "台语（闽南语）",
          en: "英文", ja: "日语", ko: "韩语",
          es: "西班牙语", fr: "法语", pt: "葡萄牙语", it: "意大利语",
          de: "德语", ru: "俄语", ar: "阿拉伯语", hi: "印地语",
          th: "泰语", vi: "越南语", ms: "马来语",
          "zh-en": "中英混合", "zh-ja": "中日混合", "zh-ko": "中韩混合",
        };
        const langHint = language && langMap[language] ? `，请使用${langMap[language]}创作` : "";
        const message = `请创作一首${style ? style + "风格的" : ""}歌词，主题是${topic}，情感基调是${mood || "自由发挥"}${langHint}。`;
        const result = await tauriCommand<string>("exec_text_chat", {
          message,
          system: LYRICS_SYSTEM_PROMPT,
        });
        setContent(result);
        const newTitle = [topic, style, mood].filter(Boolean).join(" · ") || "AI 生成歌词";
        setTitle(newTitle);
        addRecord({ title: newTitle, content: result, source: "ai" });
      } catch (e) {
        setError(String(e));
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  const rewriteSection = useCallback(
    async (selectedText: string, instruction: string) => {
      setGenerating(true);
      setError(null);
      try {
        const message = `请根据以下指令改写歌词片段。\n\n原始片段：\n${selectedText}\n\n改写指令：${instruction}\n\n只输出改写后的歌词，不要其他解释。`;
        const result = await tauriCommand<string>("exec_text_chat", {
          message,
          system: LYRICS_SYSTEM_PROMPT,
        });
        return result;
      } catch (e) {
        setError(String(e));
        return null;
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  const saveToFile = useCallback(() => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [content, title]);

  const loadFromFile = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".txt,.lrc";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        setContent(reader.result as string);
        setTitle(file.name.replace(/\.\w+$/, ""));
      };
      reader.readAsText(file);
    };
    input.click();
  }, []);

  const saveToHistory = useCallback(() => {
    if (!content.trim()) return;
    addRecord({ title, content, source: "manual" });
  }, [content, title, addRecord]);

  const loadFromHistory = useCallback(
    (id: string) => {
      const record = records.find((r) => r.id === id);
      if (record) {
        setContent(record.content);
        setTitle(record.title);
      }
    },
    [records]
  );

  return {
    content,
    setContent,
    title,
    setTitle,
    generating,
    error,
    generateFromAI,
    rewriteSection,
    saveToFile,
    loadFromFile,
    saveToHistory,
    loadFromHistory,
    removeRecord,
    records,
  };
}
