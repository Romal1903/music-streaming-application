package com.internship.musicstreaming.service;

import com.internship.musicstreaming.entity.*;
import com.internship.musicstreaming.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class PlaylistService {

    private final PlaylistRepository playlistRepo;
    private final PlaylistSongRepository playlistSongRepo;
    private final SongRepository songRepo;

    public PlaylistService(
            PlaylistRepository playlistRepo,
            PlaylistSongRepository playlistSongRepo,
            SongRepository songRepo
    ) {
        this.playlistRepo = playlistRepo;
        this.playlistSongRepo = playlistSongRepo;
        this.songRepo = songRepo;
    }

    public Playlist createPlaylist(String name, UUID userId) {
        Playlist playlist = new Playlist();
        playlist.setName(name);
        playlist.setUserId(userId);
        return playlistRepo.save(playlist);
    }

    public List<Playlist> getUserPlaylists(UUID userId) {
        return playlistRepo.findByUserId(userId);
    }

    public void addSong(Long playlistId, Long songId) {
        if (playlistSongRepo.existsByPlaylistIdAndSongId(playlistId, songId)) return;

        PlaylistSong ps = new PlaylistSong();
        ps.setPlaylistId(playlistId);
        ps.setSongId(songId);
        playlistSongRepo.save(ps);
    }

    public List<Song> getPlaylistSongs(Long playlistId) {
        return playlistSongRepo.findByPlaylistId(playlistId)
                .stream()
                .map(ps -> songRepo.findById(ps.getSongId()).orElse(null))
                .filter(song -> song != null)
                .toList();
    }
}