import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  fetchPlaylists,
  addSongToPlaylist,
} from "../services/playlistService";
import type { Playlist } from "../types/playlist";

export default function SelectPlaylist() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const songIdParam = searchParams.get("songId");

  const [playlists, setPlaylists] = useState<Playlist[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate("/login");
      return;
    }
    loadPlaylists();
  }, [isAuthenticated, user]);

  const loadPlaylists = async () => {
    if (!user) return;
    try {
      const data = await fetchPlaylists(user.id);
      setPlaylists(data);
    } catch (err) {
      console.error("Failed to load playlists", err);
    }
  };

  const handleAddSong = async (playlistId: number) => {
    if (!songIdParam) return;
    try {
      await addSongToPlaylist(playlistId, Number(songIdParam));
      alert("Song added to playlist");
      navigate("/playlists");
    } catch (err) {
      console.error("Failed to add song to playlist", err);
    }
  };

  const handleCreatePlaylist = async () => {
    if (!user) return;
    const name = prompt("Playlist name");
    if (!name?.trim()) return;

    try {
      await fetch(`${import.meta.env.VITE_API_URL}/playlists?name=${encodeURIComponent(name)}&userId=${user.id}`, { method: "POST" });
      loadPlaylists();
    } catch (err) {
      console.error("Failed to create playlist", err);
    }
  };

  return (
    <main className="min-h-screen bg-black p-6 text-white">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Select Playlist</h1>
        <button
          onClick={handleCreatePlaylist}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-500 transition"
        >
          <Plus size={18} />
          Create Playlist
        </button>
      </div>

      {playlists.length === 0 ? (
        <p className="text-white/60">No playlists yet</p>
      ) : (
        <div className="space-y-3">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              onClick={() => handleAddSong(pl.id)}
              className="flex cursor-pointer items-center gap-4 rounded-xl bg-white/5 p-4 hover:bg-white/10 transition"
            >
              <p className="font-medium">{pl.name}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}