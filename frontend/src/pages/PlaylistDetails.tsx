import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Play, Trash } from "lucide-react";
import {
  fetchPlaylistSongs,
  // removeSongFromPlaylist,
  // deletePlaylist,
} from "../services/playlistService";
import { usePlayer } from "../context/PlayerContext";
import { useAuth } from "../context/AuthContext";
import type { Song } from "../types/song";

export default function PlaylistDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playSong, playPlaylist } = usePlayer();
  const { isAuthenticated } = useAuth();

  const [songs, setSongs] = useState<Song[]>([]);
  const playlistId = Number(id);

  useEffect(() => {
    if (playlistId) loadSongs();
  }, [playlistId]);

  const loadSongs = async () => {
    const data = await fetchPlaylistSongs(playlistId);
    setSongs(data);
  };

  const handlePlayAll = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    playPlaylist(songs);
    navigate("/player");
  };

  return (
    <main className="relative min-h-screen w-screen overflow-hidden bg-black">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-black to-blue-800 blur-3xl opacity-80" />
      <div className="relative z-10 px-6 py-8 text-white">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Playlist</h1>

          <button
            onClick={handlePlayAll}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 hover:bg-green-500 transition"
          >
            <Play size={18} />
            Play All
          </button>
        </div>

        {songs.length === 0 ? (
          <p className="text-white/60">No songs yet</p>
        ) : (
          <div className="space-y-3">
            {songs.map((song) => (
              <div
                key={song.id}
                onClick={() => {
                  playSong(song, songs);
                  navigate("/player");
                }}
                className="flex items-center gap-4 rounded-md bg-white/5 p-3 hover:bg-white/10 transition cursor-pointer"
              >
                <img
                  src={song.coverUrl}
                  className="h-12 w-12 rounded object-cover"
                />

                <div className="flex-1 overflow-hidden">
                  <p className="truncate font-medium">{song.title}</p>
                  <p className="truncate text-sm text-white/60">
                    {song.artist}
                  </p>
                </div>

                <Play className="text-white/70" />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}