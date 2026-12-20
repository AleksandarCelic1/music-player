package com.celamusic.celamusicspring.repository;

import com.celamusic.celamusicspring.model.entity.Album;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AlbumRepository extends JpaRepository<Album, Integer> {

    @Query("SELECT a FROM Album a LEFT JOIN FETCH a.songs")
    List<Album> findAllWithSongs();

    @Query("SELECT a FROM Album a WHERE a.title = :title")
    Album findByTitle(@Param("title") String title);
}
