// PlayerContext.tsx
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Song } from "../types/song";

type PlayerContextType = {
  audioRef: React.RefObject<HTMLAudioElement>;
  analyser: AnalyserNode | null;

  currentSong: Song | null;
  isPlaying: boolean;

  playSong: (song: Song, list?: Song[]) => void;
  playNext: () => void;
  playPrevious: () => void;
  togglePlay: () => void;

  progress: number;
  duration: number;
  seekTo: (time: number) => void;

  volume: number;
  setPlayerVolume: (v: number) => void;

  playPlaylist: (list: Song[]) => void;
};

const PlayerContext = createContext<PlayerContextType | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(new Audio());

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const initializedRef = useRef(false);

  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [index, setIndex] = useState(0);

  const queueRef = useRef<Song[]>([]);
  const indexRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;
    audio.preload = "auto";
    audio.crossOrigin = "anonymous";
  }, []);

  const setupAudioGraph = () => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    try {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = ctx.createMediaElementSource(audioRef.current);
      sourceRef.current = source;

      source.connect(analyser);
      analyser.connect(ctx.destination);
    } catch {
      analyserRef.current = null;
    }
  };

  const resumeContext = async () => {
    if (audioCtxRef.current?.state === "suspended") {
      await audioCtxRef.current.resume();
    }
  };

  const playSong = async (song: Song, list?: Song[]) => {
    setupAudioGraph();
    await resumeContext();

    const audio = audioRef.current;
    audio.src = song.audioUrl;
    audio.volume = volume;
    await audio.play();

    setCurrentSong(song);
    setIsPlaying(true);

    if (list) {
      setQueue(list);
      queueRef.current = list;

      const i = list.findIndex(s => s.id === song.id);
      const safeIndex = i >= 0 ? i : 0;

      setIndex(safeIndex);
      indexRef.current = safeIndex;
    }
  };

  const playNext = () => {
    const q = queueRef.current;
    const i = indexRef.current;

    if (!q.length || i + 1 >= q.length) return;

    const nextIndex = i + 1;
    indexRef.current = nextIndex;
    setIndex(nextIndex);

    playSong(q[nextIndex], q);
  };

  const playPrevious = () => {
    const q = queueRef.current;
    const i = indexRef.current;

    if (!q.length || i - 1 < 0) return;

    const prevIndex = i - 1;
    indexRef.current = prevIndex;
    setIndex(prevIndex);

    playSong(q[prevIndex], q);
  };

  const togglePlay = async () => {
    await resumeContext();
    const audio = audioRef.current;

    if (audio.paused) {
      await audio.play();
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const seekTo = (time: number) => {
    const audio = audioRef.current;
    audio.currentTime = time;
    audio.play();
    setIsPlaying(true);
  };

  const setPlayerVolume = (v: number) => {
    setVolume(v);
    audioRef.current.volume = v;
  };

  const playPlaylist = (list: Song[]) => {
    if (!list.length) return;
    playSong(list[0], list);
  };

  useEffect(() => {
    const audio = audioRef.current;

    audio.ontimeupdate = () => setProgress(audio.currentTime);
    audio.onloadedmetadata = () => setDuration(audio.duration || 0);
    audio.onended = playNext;
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        audioRef,
        analyser: analyserRef.current,
        currentSong,
        isPlaying,
        playSong,
        playNext,
        playPrevious,
        togglePlay,
        progress,
        duration,
        seekTo,
        volume,
        setPlayerVolume,
        playPlaylist
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
};