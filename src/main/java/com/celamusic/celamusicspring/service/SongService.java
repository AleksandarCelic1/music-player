package com.celamusic.celamusicspring.service;

import com.celamusic.celamusicspring.enums.ResponseMessages;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.DirectoryNotFound;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongAlreadyExists;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongNotFound;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongUploadInvalid;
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
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.FileAlreadyExistsException;
import java.nio.file.Files;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

@Service
public class SongService {

    private final SongLibraryParser songLibraryParser;
    private final MockSongRepository mockSongRepository;
    private final Path songDirectory;

    public SongService(
            SongLibraryParser songLibraryParser,
            MockSongRepository mockSongRepository,
            @Value("${app.songs-directory-path}") String directoryPath) {

        this.songLibraryParser  = songLibraryParser;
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

    public void save(MultipartFile song) throws IOException {

        if(song.isEmpty()) {
            throw new SongUploadInvalid(ResponseMessages.SONG_UPLOAD_INVALID.getMessage());
        }

        Path target = this.resolveUploadTarget(song.getOriginalFilename());

        try (InputStream input = song.getInputStream()) {
            Files.copy(input, target);

        } catch (FileAlreadyExistsException exception) {
            throw new SongAlreadyExists(ResponseMessages.SONG_ALREADY_EXISTS.getMessage());

        } catch (IOException exception) {
            Files.deleteIfExists(target);
            throw exception;

        }

        if (!this.songLibraryParser.parseSong(target)) {
            Files.deleteIfExists(target);
            throw new SongUploadInvalid(ResponseMessages.SONG_UPLOAD_INVALID.getMessage());
        }
    }

    private Path resolveUploadTarget(String originalFilename) {

        if (originalFilename == null || originalFilename.isBlank()) {
            throw new SongUploadInvalid(ResponseMessages.SONG_UPLOAD_INVALID.getMessage());
        }

        String fileName = StringUtils.getFilename(StringUtils.cleanPath(originalFilename));

        if (!songLibraryParser.ensureFileExtensionMP3(fileName)) {
            throw new SongUploadInvalid(ResponseMessages.SONG_UPLOAD_INVALID.getMessage());
        }

        Path directory = this.songDirectory.toAbsolutePath().normalize();
        Path target;

        try {
            target = directory.resolve(fileName).normalize();
        } catch (InvalidPathException exception) {
            throw new SongUploadInvalid(ResponseMessages.SONG_UPLOAD_INVALID.getMessage());
        }

        if (!directory.equals(target.getParent())) {
            throw new SongUploadInvalid(ResponseMessages.SONG_UPLOAD_INVALID.getMessage());
        }

        return target;
    }







}
