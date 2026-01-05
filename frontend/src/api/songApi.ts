import type { Song } from "../types/song";

const BASE_URL = "http://localhost:8080/api";

export async function fetchSongs(): Promise<Song[]> {
  console.log("fetchSongs called");

  const res = await fetch(`${BASE_URL}/songs`);
  console.log("response:", res);

  if (!res.ok) {
    throw new Error("Failed to fetch songs");
  }

  const data = await res.json();
  console.log("songs data:", data);

  return data;
}

export async function searchSongs(query: string): Promise<Song[]> {
  const res = await fetch(`${BASE_URL}/songs/search?q=${query}`);
  if (!res.ok) {
    throw new Error("Search failed");
  }
  return res.json();
}