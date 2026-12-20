package com.celamusic.celamusicspring.model.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AlbumCreationRequest(
        @NotBlank @Size(max = 32) String title) {

        public AlbumCreationRequest {
                title = title == null ? null : title.strip();
        }
}
