package com.celamusic.celamusicspring.repository;

import com.celamusic.celamusicspring.enums.ResponseMessages;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongIdAlreadyExists;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongInvalidId;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.SongNotFound;
import com.celamusic.celamusicspring.model.Song;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

@Repository
public class MockSongRepository {

    private HashMap<Integer, Song> songsById;
    private Integer nextId = 1;

    public MockSongRepository() {
        this.songsById = new HashMap<>();
    }

    public List<Song> getSongs() {
        return new ArrayList<>(songsById.values());
    }

    public Song getSongById(Integer id) {

        if (id <= 0) {
            throw new SongInvalidId(ResponseMessages.SONG_NOT_FOUND.getMessage());
        }

        Song song = this.songsById.get(id);

        if (song == null) {
            throw new SongNotFound(ResponseMessages.SONG_NOT_FOUND.getMessage());
        }

        return song;
    }

    public Song createSong(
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

        if (this.songsById.get(id) != null) {
            throw new SongIdAlreadyExists(ResponseMessages.SONG_ID_ALREADY_EXIST.getMessage());
        }

        this.songsById.put(id, song);

        return song;
    }

}
