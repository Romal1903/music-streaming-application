package com.internship.musicstreaming.service;

import com.internship.musicstreaming.dto.ItunesSongDTO;
import com.internship.musicstreaming.entity.Song;
import com.internship.musicstreaming.repository.SongRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SongService {

    private final SongRepository songRepository;

    public SongService(SongRepository songRepository) {
        this.songRepository = songRepository;
    }

    public Song saveFromItunes(ItunesSongDTO dto) {

        if (dto.getSongName() == null || dto.getArtistName() == null) {
            return null;
        }

        if (songRepository.existsByTitleAndArtist(
                dto.getSongName(),
                dto.getArtistName())) {
            return null;
        }

        Song song = new Song();
        song.setTitle(dto.getSongName());
        song.setArtist(dto.getArtistName());
        song.setAudioUrl(dto.getAudioUrl());
        song.setCoverUrl(dto.getCoverUrl());

        return songRepository.save(song);
    }

    public List<Song> getAllSongs() {
        return songRepository.findAll();
    }

    public List<Song> search(String keyword) {
        return songRepository
                .findByTitleContainingIgnoreCaseOrArtistContainingIgnoreCase(
                        keyword, keyword
                );
    }
}