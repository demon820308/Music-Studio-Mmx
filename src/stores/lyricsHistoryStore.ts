import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LyricsRecord {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  source: "ai" | "manual" | "import";
}

interface LyricsHistoryState {
  records: LyricsRecord[];
  addRecord: (record: Omit<LyricsRecord, "id" | "createdAt">) => void;
  removeRecord: (id: string) => void;
  clearAll: () => void;
}

export const useLyricsHistoryStore = create<LyricsHistoryState>()(
  persist(
    (set) => ({
      records: [],
      addRecord: (record) =>
        set((state) => ({
          records: [
            {
              ...record,
              id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
              createdAt: new Date().toLocaleString("zh-CN"),
            },
            ...state.records,
          ],
        })),
      removeRecord: (id) =>
        set((state) => ({
          records: state.records.filter((r) => r.id !== id),
        })),
      clearAll: () => set({ records: [] }),
    }),
    { name: "minimax-lyrics-history" }
  )
);
