package com.celamusic.celamusicspring.model.dto.response;

import java.util.List;

public record ArtistGroupResponse(
        String artist,
        List<SongMetadataResponse> songs
) {}
