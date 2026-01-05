import { usePlayer } from "../context/PlayerContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Waveform from "./Waveform";
import {
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Plus,
  Volume2
} from "lucide-react";

export default function MusicPlayer() {
  const {
    currentSong,
    isPlaying,
    togglePlay,
    progress,
    duration,
    seekTo,
    playNext,
    playPrevious,
    volume,
    setPlayerVolume
  } = usePlayer();

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!currentSong) return null;

  const formatTime = (time: number) => {
    if (!time) return "0:00";
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60).toString().padStart(2, "0");
    return `${min}:${sec}`;
  };

  const handleAddToPlaylist = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    navigate(`/select-playlist?songId=${currentSong.id}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black text-white">
      <Waveform />

      <div className="absolute bottom-0 left-0 right-0">

        {/* Time + seek */}
        <div className="mb-2 flex items-center gap-3 text-xs text-white/60">
          <span>{formatTime(progress)}</span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={progress}
            onChange={e => seekTo(Number(e.target.value))}
            className="flex-1 accent-blue-500"
          />
          <span>{formatTime(duration)}</span>
        </div>

        <div className="flex items-center gap-4">

          <img
            src={currentSong.coverUrl}
            alt={currentSong.title}
            className="h-14 w-14 rounded-md object-cover"
          />

          <div className="flex-1 overflow-hidden">
            <p className="truncate font-semibold">
              {currentSong.title}
            </p>
            <p className="truncate text-sm text-white/60">
              {currentSong.artist}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={playPrevious} className="p-2 hover:bg-white/10 rounded-full">
              <SkipBack />
            </button>

            <button
              onClick={togglePlay}
              className="rounded-full bg-blue-600 p-3 hover:bg-blue-500 hover:scale-105 transition"
            >
              {isPlaying ? <Pause /> : <Play />}
            </button>

            <button onClick={playNext} className="p-2 hover:bg-white/10 rounded-full">
              <SkipForward />
            </button>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-2">
            <Volume2 size={18} />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={e => setPlayerVolume(Number(e.target.value))}
              className="w-24 accent-blue-500"
            />
          </div>

          <button
            onClick={handleAddToPlaylist}
            className="ml-2 rounded-full border border-white/20 p-2 text-white/70 hover:border-white hover:text-white hover:bg-white/10 transition"
          >
            <Plus />
          </button>
        </div>
      </div>
    </div>
  );
}