package com.celamusic.celamusicspring.model.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.NonNull;

public record AlbumAddSongRequest (
        @NonNull @Min(1) Integer songId,
        @NonNull @Min(1) Integer albumId,
        @NotBlank @Size(max = 64) String title,
        @NotBlank @Size(max = 64) String artist) {


    public AlbumAddSongRequest {
        title  = title  == null ? null : title.strip();
        artist = artist == null ? null : artist.strip();
    }
}
