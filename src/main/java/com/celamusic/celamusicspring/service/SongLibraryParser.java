package com.celamusic.celamusicspring.service;

import com.celamusic.celamusicspring.enums.ResponseMessages;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.DirectoryNotFound;
import com.celamusic.celamusicspring.utility.SongRegexUtility;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.file.DirectoryStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

import org.jaudiotagger.audio.AudioFile;
import org.jaudiotagger.audio.AudioFileIO;
import com.celamusic.celamusicspring.repository.MockSongRepository;

@Service
public class SongLibraryParser {


    private final Path songDirectory;
    private final MockSongRepository mockSongRepository;


    public SongLibraryParser(
            @Value("${app.songs-directory-path}") String directoryPath,
            MockSongRepository mockSongRepository) {

        this.songDirectory      = Paths.get(directoryPath);
        this.mockSongRepository = mockSongRepository;
    }

    @PostConstruct
    public void load() {

        List<Path> files = this.findMp3Files();
        if (files.isEmpty()) {
            throw new IllegalStateException("No mp3 files found in " + songDirectory);
        }

        for (Path file : files) {
            this.parseSong(file);
        }

        System.out.println("Loaded " + files.size() + " mp3 files from " + songDirectory);
    }


    public List<Path> findMp3Files() {
        if(!Files.isDirectory(songDirectory)) {
            throw new DirectoryNotFound(ResponseMessages.DIRECTORY_NOT_FOUND.getMessage());
        }

        List<Path> songs = new ArrayList<>();

        try (DirectoryStream<Path> files = Files.newDirectoryStream(this.songDirectory)){

            for(Path file : files) {
                String name = file.getFileName().toString();
                if(ensureFileExtensionMP3(name)) {
                    songs.add(file);
                }
            }

        } catch (Exception exception) {
            exception.printStackTrace();
        }


        return songs;
    }

    public boolean parseSong(Path MP3song)  {

        String fileName = MP3song.getFileName().toString();
        String base = fileName.substring(0, fileName.lastIndexOf('.'));

        // Arist (Possible feat) - Title (Possible feat) .mp3
        String[] parts = SongRegexUtility.split(base);
        String artist = parts.length == 2 ? parts[0] : "Unknown";
        String title  = parts.length == 2 ? parts[1] : base;

        artist = SongRegexUtility.filter(artist);
        title  = SongRegexUtility.filter(title);

        try{
            AudioFile audioFile = AudioFileIO.read(MP3song.toFile());
            int seconds         = audioFile.getAudioHeader().getTrackLength();

            this.mockSongRepository.createSong(
                    fileName,
                    artist,
                    title,
                    List.of(),
                    seconds
            );
            return true;

        } catch (Exception exception) {
            exception.printStackTrace();
            return false;
        }
    }

    public boolean ensureFileExtensionMP3(String source) {

        return source.toLowerCase().endsWith(".mp3");
    }
}
