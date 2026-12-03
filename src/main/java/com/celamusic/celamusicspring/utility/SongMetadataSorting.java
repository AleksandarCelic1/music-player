package com.celamusic.celamusicspring.utility;

import com.celamusic.celamusicspring.model.dto.response.SongMetadataResponse;
import org.apache.logging.log4j.util.PropertySource;

import java.util.Comparator;
import java.util.List;

public class SongMetadataSorting {

    public static List<SongMetadataResponse> sortResponsesByArtist(List<SongMetadataResponse> responses) {
        responses.sort(
                Comparator.comparing(
                        SongMetadataResponse::artist,
                        Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER))
                .thenComparing(
                        SongMetadataResponse::title,
                        Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)
                )
        );

        return responses;
    }
}
