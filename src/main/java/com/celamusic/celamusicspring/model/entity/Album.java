package com.celamusic.celamusicspring.model.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Entity
@Setter
@Getter
@Table(name = "albums")
public class Album {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true)
    private String title;

    @ManyToMany(mappedBy = "albums")
    private List<Song> songs;

    protected Album() {}

    public Album(String title) {
        this.title = title;
    }


}
