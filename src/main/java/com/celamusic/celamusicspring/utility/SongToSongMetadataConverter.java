package com.celamusic.celamusicspring.utility;

import com.celamusic.celamusicspring.model.Song;
import com.celamusic.celamusicspring.model.dto.response.SongMetadataResponse;

public class SongToSongMetadataConverter {

    public static SongMetadataResponse convertSongToSongMetadata(Song song) {

        Integer duration = song.getDuration();
        String formattedTime = String.format("%d:%02d", duration / 60, duration % 60);

        return new SongMetadataResponse(
                song.getId(),
                song.getArtist(),
                song.getTitle(),
                formattedTime
        );
    }

}
