import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Music } from "lucide-react";
import { fetchPlaylists, createPlaylist } from "../services/playlistService";
import { useAuth } from "../context/AuthContext";
import type { Playlist } from "../types/playlist";

export default function Playlists() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [playlists, setPlaylists] = useState<Playlist[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user) {
      loadPlaylists(user.id);
    }
  }, [isAuthenticated, user]);

  const loadPlaylists = async (userId: string) => {
    const data = await fetchPlaylists(userId);
    setPlaylists(data);
  };

  const handleCreate = async () => {
    if (!user) return;
    const name = prompt("Playlist name");
    if (!name?.trim()) return;

    await createPlaylist(name, user.id);
    loadPlaylists(user.id);
  };

  return (
    <main className="relative min-h-screen w-screen overflow-hidden bg-black">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-black to-blue-800 blur-3xl opacity-80" />
      <div className="relative z-10 px-6 py-8 text-white">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Your Playlists</h1>

          <button
            onClick={handleCreate}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-500 transition"
          >
            <Plus size={18} />
            Create
          </button>
        </div>

        {playlists.length === 0 ? (
          <p className="text-white/60">No playlists yet</p>
        ) : (
          <div className="space-y-3">
            {playlists.map((pl) => (
              <div
                key={pl.id}
                onClick={() => navigate(`/playlists/${pl.id}`)}
                className="flex items-center gap-4 rounded-md bg-white/5 p-3 hover:bg-white/10 transition cursor-pointer"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded bg-white/10">
                  <Music className="text-white/70" size={20} />
                </div>

                <p className="font-medium truncate">{pl.name}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}