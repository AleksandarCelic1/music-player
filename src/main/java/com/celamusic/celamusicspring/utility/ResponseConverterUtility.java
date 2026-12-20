package com.celamusic.celamusicspring.utility;

import com.celamusic.celamusicspring.model.dto.response.AlbumMetadataResponse;
import com.celamusic.celamusicspring.model.entity.Album;
import com.celamusic.celamusicspring.model.entity.Song;
import com.celamusic.celamusicspring.model.dto.response.ArtistGroupResponse;
import com.celamusic.celamusicspring.model.dto.response.SongMetadataResponse;
import com.celamusic.celamusicspring.model.records.ArtistGroup;

import java.util.ArrayList;
import java.util.List;

public class ResponseConverterUtility {

    public static ArtistGroupResponse  convertArtistGroupToArtistGroupResponse(ArtistGroup group) {

        List<SongMetadataResponse> responses = convertEachSongToSongMetadata(group.songs());

        return new ArtistGroupResponse(
                group.artist(),
                SongMetadataSorting.sortSongsByTitle(responses)
        );
    }

    public static AlbumMetadataResponse convertAlbumIntoAlbumsMetadataResponse(Album album) {

        List<SongMetadataResponse> responses = convertEachSongToSongMetadata(album.getSongs());

        return new AlbumMetadataResponse(
                album.getId(),
                album.getTitle(),
                responses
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

    private static List<SongMetadataResponse> convertEachSongToSongMetadata(List<Song> songs) {
        List<SongMetadataResponse> responses = new ArrayList<>();

        for (Song song : songs) {
            SongMetadataResponse response = convertSongToSongMetadata(song);
            responses.add(response);
        }

        return responses;
    }

}
