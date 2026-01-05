package com.internship.musicstreaming.controller;

import com.internship.musicstreaming.dto.ItunesSongDTO;
import com.internship.musicstreaming.entity.Song;
import com.internship.musicstreaming.service.ItunesService;
import com.internship.musicstreaming.service.SongService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/songs")
public class SongController {

    private final SongService songService;
    private final ItunesService itunesService;

    public SongController(SongService songService, ItunesService itunesService) {
        this.songService = songService;
        this.itunesService = itunesService;
    }

    // Import songs from iTunes
    @PostMapping("/import")
    public String importSongs(@RequestParam String term) {

        List<ItunesSongDTO> results = itunesService.searchSongs(term);
        results.forEach(songService::saveFromItunes);

        return "Songs imported successfully";
    }

    // Get all songs from DB
    @GetMapping
    public List<Song> getAllSongs() {
        return songService.getAllSongs();
    }

    // Search songs from DB
    @GetMapping("/search")
    public List<Song> searchSongs(@RequestParam String q) {
        return songService.search(q);
    }
}