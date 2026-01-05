import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SongRow from "../components/SongRow";
import type { Song } from "../types/song";
import { fetchSongs, searchSongs } from "../api/songApi";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    loadSongs();
  }, []);

  const loadSongs = async () => {
    try {
      const data = await fetchSongs();
      setSongs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (value: string) => {
    setQuery(value);

    if (!value.trim()) {
      loadSongs();
      return;
    }

    const results = await searchSongs(value);
    setSongs(results);
  };

  const handleYourPlaylists = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    navigate("/playlists");
  };

  return (
    
    <main className="relative min-h-screen w-screen overflow-hidden bg-black">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-black to-blue-800 blur-3xl opacity-80" />
      <div className="relative z-10 px-6 py-8">
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-white">Discover Music</h1>

          <button
            onClick={handleYourPlaylists}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-500 transition"
          >
            Your Playlists
          </button>
        </div>

        <input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search songs or artist"
          className="mb-6 w-full rounded bg-white/10 px-4 py-3 text-white"
        />

        {loading ? (
          <p className="text-white/60">Loading songs...</p>
        ) : (
          <div className="space-y-3">
            {songs.map((song) => (
              <SongRow key={song.id} song={song} songs={songs} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}