import { create } from "zustand";

// Module-level singleton — survives component unmount/remount
let _audioEl: HTMLAudioElement | null = null;

export const getGlobalAudio = () => _audioEl;
export const setGlobalAudio = (el: HTMLAudioElement | null) => {
  _audioEl = el;
};

interface AudioPlayerState {
  playingId: string | null;
  playProgress: number;
  setPlayingId: (id: string | null) => void;
  setPlayProgress: (p: number) => void;
  stopAll: () => void;
}

export const useAudioPlayerStore = create<AudioPlayerState>((set) => ({
  playingId: null,
  playProgress: 0,
  setPlayingId: (id) => set({ playingId: id }),
  setPlayProgress: (p) => set({ playProgress: p }),
  stopAll: () => {
    if (_audioEl) {
      _audioEl.pause();
      _audioEl.src = "";
      _audioEl = null;
    }
    set({ playingId: null, playProgress: 0 });
  },
}));
