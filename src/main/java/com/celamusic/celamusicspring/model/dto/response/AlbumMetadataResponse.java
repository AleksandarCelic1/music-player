package com.celamusic.celamusicspring.model.dto.response;

import java.util.List;

public record AlbumMetadataResponse(
        Integer id,
        String title,
        List<SongMetadataResponse> songs
) {}
