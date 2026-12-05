package com.celamusic.celamusicspring.controller;

import com.celamusic.celamusicspring.model.dto.response.ArtistGroupResponse;
import com.celamusic.celamusicspring.model.dto.response.SongMetadataResponse;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import com.celamusic.celamusicspring.service.SongService;

import java.util.List;

@Controller
@RequestMapping("/songs")
public class SongController {

    private final SongService songService;

    public SongController(SongService songService) {
        this.songService = songService;
    }


    @GetMapping("/all")
    public ResponseEntity<?> getAllSongsMetaData() {

        List<ArtistGroupResponse> responses = this.songService.fetchSongsMetadata();
        return ResponseEntity.status(HttpStatus.OK).body(responses);
    }


    @GetMapping("/{id}")
    public ResponseEntity<?> getSongById(
            @PathVariable int id) {

        FileSystemResource file = this.songService.fetchSong(id);

        return ResponseEntity.status(HttpStatus.OK)
                .contentType(MediaType.parseMediaType("audio/mpeg"))
                .body(file);

        // application/json -> when your returning JSON
        // audio/mpeg       -> when your returning MP3
    }




}
