package com.celamusic.celamusicspring.repository;

import com.celamusic.celamusicspring.model.entity.Song;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SongRepository extends JpaRepository<Song, Integer> {

    @Query("SELECT s FROM Song s WHERE s.id = :id AND s.artist = :artist AND s.title = :title")
    Optional<Song> findByIdAndArtistAndTitle(
            @Param("id")Integer id,
            @Param("artist") String artist,
            @Param("title") String title
    );

    @Query("SELECT s " +
           "FROM Song s " +
           "ORDER BY LOWER(s.artist), LOWER(s.title)")
    List<Song> findAllSortedByArtistAndTitle();

    @Query("SELECT DISTINCT s.artist " +
           "FROM Song s")
    List<String> findDistinctArtists();

    @Modifying
    @Query("UPDATE Song s " +
           "SET s.artist = :newName " +
           "WHERE s.artist = :oldName")
    int renameArtist(@Param("oldName") String oldName, @Param("newName") String newName);
}
