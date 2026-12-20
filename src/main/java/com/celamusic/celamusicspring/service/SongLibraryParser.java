package com.celamusic.celamusicspring.service;

import com.celamusic.celamusicspring.model.entity.Song;
import com.celamusic.celamusicspring.repository.SongRepository;
import com.celamusic.celamusicspring.utility.SongRegexUtility;
import org.jaudiotagger.audio.AudioFile;
import org.jaudiotagger.audio.AudioFileIO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Path;
import java.util.List;
import java.util.Locale;

@Service
public class SongLibraryParser {

    private final SongRepository songRepository;

    public SongLibraryParser(SongRepository songRepository) {
        this.songRepository = songRepository;
    }

    @Transactional
    public boolean parseSong(Path MP3song) {

        String fileName = MP3song.getFileName().toString();
        String base = fileName.substring(0, fileName.lastIndexOf('.'));

        // Arist (Possible feat) - Title (Possible feat) .mp3
        String[] parts = SongRegexUtility.split(base);
        String artist = parts.length == 2 ? parts[0] : "Unknown";
        String title  = parts.length == 2 ? parts[1] : base;

        artist = SongRegexUtility.filter(artist);
        title  = SongRegexUtility.filter(title);

        Integer seconds = this.readDurationInSeconds(MP3song);
        if (seconds == null) {
            return false;
        }

        this.songRepository.save(new Song(
                fileName,
                this.resolveArtistDisplayName(artist),
                title,
                seconds
        ));

        return true;
    }

    public boolean ensureFileExtensionMP3(String source) {
        return source.toLowerCase().endsWith(".mp3");
    }

    private Integer readDurationInSeconds(Path MP3song) {

        try {
            AudioFile audioFile = AudioFileIO.read(MP3song.toFile());
            return audioFile.getAudioHeader().getTrackLength();

        } catch (Exception exception) {
            exception.printStackTrace();
            return null;
        }
    }

    private String resolveArtistDisplayName(String artist) {

        String key = SongRegexUtility.getArtistKey(artist);

        List<String> storedSpellings = this.songRepository.findDistinctArtists().stream()
                .filter(name -> SongRegexUtility.getArtistKey(name).equals(key))
                .toList();

        if (storedSpellings.isEmpty()) {
            return artist;
        }

        String displayName = storedSpellings.stream()
                .filter(name -> !isAllCaps(name))
                .findFirst()
                .orElse(storedSpellings.getFirst());

        if (isAllCaps(displayName) && !isAllCaps(artist)) {
            displayName = artist;
        }

        for (String spelling : storedSpellings) {
            if (!spelling.equals(displayName)) {
                this.songRepository.renameArtist(spelling, displayName);
            }
        }

        return displayName;
    }

    private boolean isAllCaps(String source) {
        return source.equals(source.toUpperCase(Locale.ROOT));
    }
}
