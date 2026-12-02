package com.celamusic.celamusicspring.model;


import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Setter
@Getter
public class Song {

    private final Integer id;
    private final String fileName;
    private final String title;
    private final String artist;
    private final List<String> features;
    private final Integer duration;

    public Song(
            Integer id,
            String fileName,
            String artist,
            String title,
            List<String> features,
            Integer duration) {

        this.id       = id;
        this.fileName = fileName;
        this.artist   = artist;
        this.title    = title;
        this.features = features;
        this.duration = duration;
    }

}
