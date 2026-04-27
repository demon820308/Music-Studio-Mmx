import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface MusicTrack {
  id: string;
  title: string;
  type: "generate" | "cover";
  prompt: string;
  genre: string;
  duration: string;
  size: string;
  format: string;
  fileName: string;
  audioUrl?: string;
  createdAt: string;
}

interface MusicLibraryState {
  tracks: MusicTrack[];
  addTrack: (track: Omit<MusicTrack, "id" | "createdAt">) => void;
  removeTrack: (id: string) => void;
  clearAll: () => void;
}

export const useMusicLibraryStore = create<MusicLibraryState>()(
  persist(
    (set) => ({
      tracks: [],
      addTrack: (track) =>
        set((state) => ({
          tracks: [
            {
              ...track,
              id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
              createdAt: new Date().toLocaleString("zh-CN"),
            },
            ...state.tracks,
          ],
        })),
      removeTrack: (id) =>
        set((state) => ({
          tracks: state.tracks.filter((t) => t.id !== id),
        })),
      clearAll: () => set({ tracks: [] }),
    }),
    { name: "minimax-music-library" }
  )
);
