import { Play, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Song } from "../types/song";
import { usePlayer } from "../context/PlayerContext";
import { useAuth } from "../context/AuthContext";

type Props = {
  song: Song;
  songs: Song[];
};

export default function SongRow({ song, songs }: Props) {
  const { playSong } = usePlayer();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handlePlay = () => {
    playSong(song, songs);
    navigate("/player");
  };

  const handleAddToPlaylist = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    navigate(`/select-playlist?songId=${song.id}`);
  };

  return (
    <div
      onClick={handlePlay}
      className="flex items-center gap-4 rounded-md bg-white/5 p-3 hover:bg-white/10 transition cursor-pointer"
    >
      <img
        src={song.coverUrl}
        alt={song.title}
        className="h-12 w-12 rounded object-cover"
      />

      <div className="flex-1 overflow-hidden">
        <p className="truncate font-medium text-white">{song.title}</p>
        <p className="truncate text-sm text-white/60">{song.artist}</p>
      </div>

      {/* Play icon */}
      <Play className="text-white/70" />

      {/* Add to playlist */}
      <button
        onClick={handleAddToPlaylist}
        className="rounded-full border border-white/20 p-2 text-white/70 hover:border-white hover:text-white hover:bg-white/10 transition"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}