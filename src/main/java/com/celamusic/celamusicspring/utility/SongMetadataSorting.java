package com.celamusic.celamusicspring.utility;

import com.celamusic.celamusicspring.model.dto.response.ArtistGroupResponse;
import com.celamusic.celamusicspring.model.dto.response.SongMetadataResponse;

import java.util.Comparator;
import java.util.List;

public class SongMetadataSorting {

    public static List<ArtistGroupResponse> sortGroupsByArtist(List<ArtistGroupResponse> groups) {
        groups.sort(Comparator.comparing(
                ArtistGroupResponse::artist,
                Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)));
        return groups;
    }

    public static List<SongMetadataResponse> sortSongsByTitle(List<SongMetadataResponse> songs) {
        songs.sort(Comparator.comparing(
                SongMetadataResponse::title,
                Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)));
        return songs;
    }
}
