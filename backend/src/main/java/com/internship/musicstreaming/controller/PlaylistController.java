package com.internship.musicstreaming.controller;

import com.internship.musicstreaming.entity.Playlist;
import com.internship.musicstreaming.entity.Song;
import com.internship.musicstreaming.service.PlaylistService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/playlists")
@CrossOrigin(origins = "http://localhost:5173")
public class PlaylistController {

    private final PlaylistService playlistService;

    public PlaylistController(PlaylistService playlistService) {
        this.playlistService = playlistService;
    }

    @PostMapping
    public Playlist createPlaylist(
            @RequestParam String name,
            @RequestParam String userId
    ) {
        return playlistService.createPlaylist(name, UUID.fromString(userId));
    }

    @GetMapping
    public List<Playlist> getUserPlaylists(@RequestParam UUID userId) {
        return playlistService.getUserPlaylists(userId);
    }

    @PostMapping("/{playlistId}/songs/{songId}")
    public void addSong(
            @PathVariable Long playlistId,
            @PathVariable Long songId
    ) {
        playlistService.addSong(playlistId, songId);
    }

    @GetMapping("/{playlistId}/songs")
    public List<Song> getPlaylistSongs(@PathVariable Long playlistId) {
        return playlistService.getPlaylistSongs(playlistId);
    }
}