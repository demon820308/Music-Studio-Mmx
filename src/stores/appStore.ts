import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppState {
  onboardingComplete: boolean;
  mmxInstalled: boolean;
  mmxVersion: string | null;
  mmxAuthenticated: boolean;
  mmxStatusChecked: boolean;
  currentPlayingId: string | null;
  musicDir: string | null;
  musicModel: string;

  setOnboardingComplete: (v: boolean) => void;
  setMmxInstalled: (v: boolean) => void;
  setMmxVersion: (v: string | null) => void;
  setMmxAuthenticated: (v: boolean) => void;
  setMmxStatusChecked: (v: boolean) => void;
  setCurrentPlayingId: (v: string | null) => void;
  setMusicDir: (v: string | null) => void;
  setMusicModel: (v: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      onboardingComplete: true,
      mmxInstalled: false,
      mmxVersion: null,
      mmxAuthenticated: true,
      mmxStatusChecked: false,
      currentPlayingId: null,
      musicDir: null,
      musicModel: "music-2.6",

      setOnboardingComplete: (v) => set({ onboardingComplete: v }),
      setMmxInstalled: (v) => set({ mmxInstalled: v }),
      setMmxVersion: (v) => set({ mmxVersion: v }),
      setMmxAuthenticated: (v) => set({ mmxAuthenticated: v }),
      setMmxStatusChecked: (v) => set({ mmxStatusChecked: v }),
      setCurrentPlayingId: (v) => set({ currentPlayingId: v }),
      setMusicDir: (v) => set({ musicDir: v }),
      setMusicModel: (v) => set({ musicModel: v }),
    }),
    {
      name: "minimax-music-studio-v2",
      partialize: (state) => ({
        onboardingComplete: state.onboardingComplete,
        musicDir: state.musicDir,
        mmxAuthenticated: state.mmxAuthenticated,
        mmxVersion: state.mmxVersion,
        mmxStatusChecked: state.mmxStatusChecked,
        musicModel: state.musicModel,
      }),
    }
  )
);
