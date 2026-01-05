package com.internship.musicstreaming.repository;

import com.internship.musicstreaming.entity.PlaylistSong;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlaylistSongRepository extends JpaRepository<PlaylistSong, Long> {

    List<PlaylistSong> findByPlaylistId(Long playlistId);

    boolean existsByPlaylistIdAndSongId(Long playlistId, Long songId);
}