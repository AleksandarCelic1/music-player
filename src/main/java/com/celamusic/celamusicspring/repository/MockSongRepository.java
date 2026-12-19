package com.celamusic.celamusicspring.repository;

import com.celamusic.celamusicspring.enums.ResponseMessages;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongIdAlreadyExists;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongInvalidId;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongNotFound;
import com.celamusic.celamusicspring.model.Song;
import com.celamusic.celamusicspring.model.records.ArtistGroup;
import com.celamusic.celamusicspring.utility.SongRegexUtility;
import org.springframework.stereotype.Repository;

import java.text.Normalizer;
import java.util.*;

@Repository
public class MockSongRepository {

    private final HashMap<Integer, Song> songsById;
    private final HashMap<String, List<Song>> songsByArtist;
    private final HashMap<String, String> displayNames;
    private Integer nextId = 1;

    public MockSongRepository() {
        this.songsById     = new HashMap<>();
        this.songsByArtist = new HashMap<>();
        this.displayNames  = new HashMap<>();
    }

    public synchronized List<ArtistGroup> getSongs() {
        return songsByArtist.entrySet().stream()
                .map(iterator -> new ArtistGroup(
                        displayNames.get(
                                iterator.getKey()),
                                List.copyOf(iterator.getValue())))
                .sorted(Comparator.comparing(ArtistGroup::artist, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    public synchronized Song getSongById(Integer id) {

        if (id <= 0) {
            throw new SongInvalidId(ResponseMessages.SONG_NOT_FOUND.getMessage());
        }

        Song song = this.songsById.get(id);

        if (song == null) {
            throw new SongNotFound(ResponseMessages.SONG_NOT_FOUND.getMessage());
        }

        return song;
    }

    public synchronized void createSong(
            String fileName,
            String artist,
            String title,
            List<String> features,
            Integer duration) {

        Integer id = this.nextId++;

        Song song = new Song(
                id,
                fileName,
                artist,
                title,
                features,
                duration
        );

        this.insertSong(id, song);

        String key = this.getArtistKey(artist);
        songsByArtist.computeIfAbsent(key, k -> new ArrayList<>()).add(song);

        String current = displayNames.get(key);

        if (current == null ||
           (isAllCaps(current) && !isAllCaps(artist))) {

            displayNames.put(key, artist);
        }
    }

    private boolean isAllCaps(String source) {
        return source.equals(source.toUpperCase(Locale.ROOT));
    }

    private void insertSong(Integer id, Song song) {
        if (this.songsById.get(id) != null) {
            throw new SongIdAlreadyExists(ResponseMessages.SONG_ID_ALREADY_EXIST.getMessage());
        }

        this.songsById.put(id, song);
    }

    /*
        This function removes language specific annotations
        e.g. "š" becomes "s", then the string is turned into
        a lowercase version to generate a key
    */
    private String getArtistKey(String cleanedArtist) {
        String tmp = Normalizer.normalize(cleanedArtist, Normalizer.Form.NFD);
        return SongRegexUtility.removeAccent(tmp).toLowerCase(Locale.ROOT);
    }
}
