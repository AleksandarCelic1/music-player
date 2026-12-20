package com.celamusic.celamusicspring.model.records;

import com.celamusic.celamusicspring.model.entity.Song;

import java.util.List;

public record ArtistGroup(
        String artist,
        List<Song> songs
) {}
