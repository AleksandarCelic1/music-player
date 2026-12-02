package service;

import jakarta.annotation.PostConstruct;
import model.Song;
import org.springframework.stereotype.Service;
import repository.MockSongRepository;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

@Service
public class SongService {

    private final MockSongRepository mockSongRepository;
    private final SongLibraryParser songLibraryParser;

    public SongService(
            MockSongRepository mockSongRepository,
            SongLibraryParser songLibraryParser) {

        this.mockSongRepository = mockSongRepository;
        this.songLibraryParser = songLibraryParser;
    }

    @PostConstruct
    public void load() {

        List<Path> files = songLibraryParser.findMp3Files();

        List<Song> songs = new ArrayList<>();

        for (Path file : files) {

            Song newSong = this.songLibraryParser.parseSong(file);

            if (newSong != null) {
                songs.add(newSong);
            }
        }

        this.mockSongRepository.setSongs(songs);
    }








}
