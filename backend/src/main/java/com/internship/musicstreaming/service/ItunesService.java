package com.internship.musicstreaming.service;

import com.internship.musicstreaming.dto.ItunesSongDTO;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;

@Service
public class ItunesService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<ItunesSongDTO> searchSongs(String term) {
        try {
            String url = "https://itunes.apple.com/search?media=music&limit=20&term=" + term;

            String response = restTemplate.getForObject(url, String.class);

            JsonNode rootNode = objectMapper.readTree(response);
            JsonNode results = rootNode.get("results");

            List<ItunesSongDTO> songs = new ArrayList<>();

            for (JsonNode item : results) {
                ItunesSongDTO dto = new ItunesSongDTO();

                dto.setSongName(item.path("trackName").asText(null));
                dto.setArtistName(item.path("artistName").asText(null));
                dto.setAudioUrl(item.path("previewUrl").asText(null));
                dto.setCoverUrl(item.path("artworkUrl100").asText(null));

                songs.add(dto);
            }

            return songs;

        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch songs from iTunes", e);
        }
    }
}