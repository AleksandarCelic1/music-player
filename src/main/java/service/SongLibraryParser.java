package service;

import enums.ResponseMessages;
import exception_handler.custom_exceptions.DirectoryNotFound;
import model.Song;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.file.DirectoryStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

import org.jaudiotagger.audio.AudioFile;
import org.jaudiotagger.audio.AudioFileIO;

@Service
public class SongLibraryParser {

    private final Path songDirectory;

    public SongLibraryParser(@Value("${app.songs-directory-path}") String directoryPath) {
        this.songDirectory = Paths.get(directoryPath);
    }

    public List<Path> findMp3Files() {
        if(!Files.isDirectory(songDirectory)) {
            throw new DirectoryNotFound(ResponseMessages.DIRECTORY_NOT_FOUND.getMessage());
        }

        List<Path> songs = new ArrayList<>();

        try (DirectoryStream<Path> files = Files.newDirectoryStream(this.songDirectory)){

            for(Path file : files) {
                String name = file.getFileName().toString();
                if(name.toLowerCase().endsWith(".mp3")) {
                    songs.add(file);
                }
            }

        } catch (Exception exception) {
            exception.printStackTrace();
        }


        return songs;
    }

    public Song parseSong(Path MP3song)  {

        String name = MP3song.getFileName().toString();
        String base = name.substring(0, name.lastIndexOf('.'));

        // Arist - Title .mp3
        String[] parts = base.split(" - ", 2);
        String artist = parts.length == 2 ? parts[0] : "Unknown";
        String title  = parts.length == 2 ? parts[1] : base;


        try{
            AudioFile audioFile = AudioFileIO.read(MP3song.toFile());
            int seconds         = audioFile.getAudioHeader().getTrackLength();

            return new Song(
                    artist,
                    title,
                    List.of(),
                    seconds
            );

        } catch (Exception exception) {
            exception.printStackTrace();
        }


        return null;
    }





}
