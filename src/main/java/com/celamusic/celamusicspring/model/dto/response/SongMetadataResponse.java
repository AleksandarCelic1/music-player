package com.celamusic.celamusicspring.model.dto.response;

public record SongMetadataResponse(
        Integer id,
        String artist,
        String title,
        String duration
) {}
