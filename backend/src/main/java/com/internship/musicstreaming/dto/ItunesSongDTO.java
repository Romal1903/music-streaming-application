package com.internship.musicstreaming.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ItunesSongDTO {

    private String songName;
    private String artistName;
    private String audioUrl;
    private String coverUrl;
}