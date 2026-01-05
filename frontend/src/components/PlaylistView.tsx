import { usePlayer } from "../context/PlayerContext";
import type { Song } from "../types/song";

export default function PlaylistView() {
  const { queue, currentSong, playSong } = usePlayer();

  if (!queue.length) {
    return (
      <p className="text-sm text-white/60">
        Your playlist is empty
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {queue.map((song: Song) => {
        const isActive = currentSong?.id === song.id;

        return (
          <div
            key={song.id}
            onClick={() => playSong(song)}
            className={`cursor-pointer rounded p-3 transition
              ${isActive
                ? "bg-purple-600/30"
                : "hover:bg-white/10"}`}
          >
            <div className="font-medium">{song.title}</div>
            <div className="text-sm opacity-60">
              {song.artist}
            </div>
          </div>
        );
      })}
    </div>
  );
}