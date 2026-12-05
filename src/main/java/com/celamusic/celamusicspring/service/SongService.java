package com.celamusic.celamusicspring.service;

import com.celamusic.celamusicspring.enums.ResponseMessages;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.DirectoryNotFound;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongNotFound;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongsUnavailable;
import com.celamusic.celamusicspring.model.Song;
import com.celamusic.celamusicspring.model.dto.response.ArtistGroupResponse;
import com.celamusic.celamusicspring.model.dto.response.SongMetadataResponse;
import com.celamusic.celamusicspring.model.records.ArtistGroup;
import com.celamusic.celamusicspring.utility.SongMetadataSorting;
import org.springframework.core.io.FileSystemResource;
import org.springframework.stereotype.Service;
import com.celamusic.celamusicspring.repository.MockSongRepository;
import com.celamusic.celamusicspring.utility.ResponseConverterUtility;
import org.springframework.beans.factory.annotation.Value;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

@Service
public class SongService {

    private final MockSongRepository mockSongRepository;
    private final Path songDirectory;

    public SongService(
            MockSongRepository mockSongRepository,
            @Value("${app.songs-directory-path}") String directoryPath) {

        this.mockSongRepository = mockSongRepository;
        this.songDirectory      = Paths.get(directoryPath);
    }

    public List<ArtistGroupResponse> fetchSongsMetadata() {
        List<ArtistGroup> groups = this.mockSongRepository.getSongs();

        if (groups.isEmpty()) {
            throw new SongsUnavailable(ResponseMessages.SONGS_UNAVAILABLE.getMessage());
        }

        List<ArtistGroupResponse> responses = new ArrayList<>();

        for (ArtistGroup group : groups) {
            responses.add(ResponseConverterUtility.convertArtistGroupToArtistGroupResponse(group));
        }

        return SongMetadataSorting.sortGroupsByArtist(responses);
    }

    public FileSystemResource fetchSong(Integer id) {

        if(!Files.isDirectory(songDirectory)) {
            throw new DirectoryNotFound(ResponseMessages.DIRECTORY_NOT_FOUND.getMessage());
        }

        Song song = mockSongRepository.getSongById(id);

        Path file = songDirectory.resolve(song.getFileName());

        if(!Files.exists(file)){
            throw new SongNotFound(ResponseMessages.SONG_NOT_FOUND.getMessage());
        }

        return new FileSystemResource(file);
    }







}
