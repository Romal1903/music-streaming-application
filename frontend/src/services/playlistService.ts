import type { Playlist } from "../types/playlist";
import type { Song } from "../types/song";
import { authFetch } from "../api/apiClient";

const BASE_URL = "http://localhost:8080/api";

export async function fetchPlaylists(userId: string): Promise<Playlist[]> {
  const res = await authFetch(`${BASE_URL}/playlists?userId=${userId}`);
  if (!res.ok) throw new Error("Failed to load playlists");
  return res.json();
}

export async function createPlaylist(
  name: string,
  userId: string
): Promise<Playlist> {
  const params = new URLSearchParams({ name, userId });
  const res = await authFetch(`${BASE_URL}/playlists?${params.toString()}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to create playlist");
  return res.json();
}

export async function addSongToPlaylist(
  playlistId: number,
  songId: number
) {
  const res = await authFetch(
    `${BASE_URL}/playlists/${playlistId}/songs/${songId}`,
    { method: "POST" }
  );
  if (!res.ok) throw new Error("Failed to add song to playlist");
}

export async function fetchPlaylistSongs(
  playlistId: number
): Promise<Song[]> {
  const res = await authFetch(`${BASE_URL}/playlists/${playlistId}/songs`);
  if (!res.ok) throw new Error("Failed to load playlist songs");
  return res.json();
}

export async function deletePlaylist(playlistId: number) {
  const res = await authFetch(`${BASE_URL}/playlists/${playlistId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete playlist");
}

export async function removeSongFromPlaylist(playlistId: number, songId: number) {
  const res = await authFetch(
    `${BASE_URL}/playlists/${playlistId}/songs/${songId}`,
    { method: "DELETE" }
  );
  if (!res.ok) throw new Error("Failed to remove song from playlist");
}