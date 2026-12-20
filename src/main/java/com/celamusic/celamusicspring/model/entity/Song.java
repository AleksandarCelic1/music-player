package com.celamusic.celamusicspring.model.entity;


import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Entity
@Setter
@Getter
@Table(name = "songs")
public class Song {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true)
    private String fileName;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String artist;

    @Column(nullable = false)
    private Integer duration;

    @ManyToMany
    @JoinTable(
            name               = "songs_albums",                    // Name of the new ASSOCIATION table
            joinColumns        = @JoinColumn(name = "songs_id"),    // Column pointing to THIS entity (Song)
            inverseJoinColumns = @JoinColumn(name = "albums_id")    // Column pointing to OTHER entity (Album)
    )
    private List<Album> albums;


    protected Song() {}

    public Song(
            String fileName,
            String artist,
            String title,
            Integer duration) {

        this.fileName = fileName;
        this.artist   = artist;
        this.title    = title;
        this.duration = duration;
    }

}
