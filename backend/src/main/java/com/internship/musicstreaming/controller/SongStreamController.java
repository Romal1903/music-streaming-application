package com.internship.musicstreaming.controller;

import com.internship.musicstreaming.entity.Song;
import com.internship.musicstreaming.repository.SongRepository;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

@RestController
@RequestMapping("/api/songs")
public class SongStreamController {

    private final SongRepository songRepository;

    public SongStreamController(SongRepository songRepository) {
        this.songRepository = songRepository;
    }

    @GetMapping("/{id}/stream")
    public ResponseEntity<InputStreamResource> streamSong(
            @PathVariable Long id,
            @RequestHeader(value = "Range", required = false) String range
    ) {
        try {
            Song song = songRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Song not found"));

            URL url = new URL(song.getAudioUrl());
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();

            if (range != null) {
                connection.setRequestProperty("Range", range);
            }

            connection.connect();

            InputStream inputStream = connection.getInputStream();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType("audio/mpeg"));
            headers.set("Accept-Ranges", "bytes");

            if (connection.getHeaderField("Content-Range") != null) {
                headers.set("Content-Range", connection.getHeaderField("Content-Range"));
            }

            if (connection.getContentLengthLong() > 0) {
                headers.setContentLength(connection.getContentLengthLong());
            }

            HttpStatus status = range != null
                    ? HttpStatus.PARTIAL_CONTENT
                    : HttpStatus.OK;

            return new ResponseEntity<>(
                new InputStreamResource(inputStream),
                headers,
                status
            );

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}