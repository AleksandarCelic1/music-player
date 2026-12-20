package com.celamusic.celamusicspring.controller;

import com.celamusic.celamusicspring.model.dto.request.AlbumAddSongRequest;
import com.celamusic.celamusicspring.model.dto.request.AlbumCreationRequest;
import com.celamusic.celamusicspring.model.dto.response.AlbumMetadataResponse;
import com.celamusic.celamusicspring.service.AlbumService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

import java.util.List;

@Controller
@RequestMapping("/albums")
public class AlbumController {

    private final AlbumService albumService;

    public AlbumController(
            AlbumService albumService) {

        this.albumService = albumService;
    }

    @GetMapping()
    public ResponseEntity<?> getAlbums() {

        List<AlbumMetadataResponse> albums = this.albumService.getAlbums();
        return ResponseEntity.status(HttpStatus.OK).body(albums);
    }


    @PostMapping("/create-album")
    public ResponseEntity<?> createAlbum(
            @Valid @RequestBody AlbumCreationRequest request) {

        this.albumService.createAlbum(request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/add-song")
    public ResponseEntity<?> addSong(
            @Valid @RequestBody AlbumAddSongRequest request) {


        this.albumService.addSongToAlbum(request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

}
