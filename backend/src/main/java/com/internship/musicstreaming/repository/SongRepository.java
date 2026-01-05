package com.internship.musicstreaming.repository;

import com.internship.musicstreaming.entity.Song;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SongRepository extends JpaRepository<Song, Long> {

    List<Song> findByTitleContainingIgnoreCaseOrArtistContainingIgnoreCase(
            String title, String artist
    );

    boolean existsByTitleAndArtist(String title, String artist);
}