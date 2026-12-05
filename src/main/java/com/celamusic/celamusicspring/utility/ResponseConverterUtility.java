package com.celamusic.celamusicspring.utility;

import com.celamusic.celamusicspring.model.Song;
import com.celamusic.celamusicspring.model.dto.response.ArtistGroupResponse;
import com.celamusic.celamusicspring.model.dto.response.SongMetadataResponse;
import com.celamusic.celamusicspring.model.records.ArtistGroup;

import java.util.ArrayList;
import java.util.List;

public class ResponseConverterUtility {

    public static ArtistGroupResponse  convertArtistGroupToArtistGroupResponse(ArtistGroup group) {

        List<SongMetadataResponse> responses = new ArrayList<>();

        for (Song song : group.songs()) {
            SongMetadataResponse response = convertSongToSongMetadata(song);
            responses.add(response);
        }

        return new ArtistGroupResponse(
                group.artist(),
                SongMetadataSorting.sortSongsByTitle(responses)
        );
    }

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
