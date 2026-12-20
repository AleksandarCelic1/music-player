package com.celamusic.celamusicspring.service;

import com.celamusic.celamusicspring.enums.ResponseMessages;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.*;
import com.celamusic.celamusicspring.model.dto.request.AlbumAddSongRequest;
import com.celamusic.celamusicspring.model.dto.request.AlbumCreationRequest;
import com.celamusic.celamusicspring.model.dto.response.AlbumMetadataResponse;
import com.celamusic.celamusicspring.model.entity.Album;
import com.celamusic.celamusicspring.model.entity.Song;
import com.celamusic.celamusicspring.repository.AlbumRepository;
import com.celamusic.celamusicspring.repository.SongRepository;
import com.celamusic.celamusicspring.utility.ResponseConverterUtility;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class AlbumService {

    private final AlbumRepository albumRepository;
    private final SongRepository songRepository;

    public AlbumService(
            AlbumRepository albumRepository,
            SongRepository songRepository) {

        this.albumRepository = albumRepository;
        this.songRepository  = songRepository;

    }

    public void createAlbum(AlbumCreationRequest request) {

        String title = request.title();

        Album album = this.albumRepository.findByTitle(title);
        if(album != null) {
            throw new AlbumAlreadyExists(ResponseMessages.ALBUM_ALREADY_EXISTS.getMessage());
        }

        this.albumRepository.save(new Album(
                request.title()
        ));
    }

    @Transactional
    public void addSongToAlbum(AlbumAddSongRequest request) {

        Integer albumId = request.albumId();
        Integer songId  = request.songId();
        String  title   = request.title();
        String  artist  = request.artist();


        Album album = this.albumRepository.findById(albumId)
                .orElseThrow(() -> new AlbumNotFound(ResponseMessages.ALBUM_NOT_FOUND.getMessage()));

        Song song   = this.songRepository.findByIdAndArtistAndTitle(songId, artist, title)
                .orElseThrow(() -> new SongNotFound(ResponseMessages.SONG_NOT_FOUND.getMessage()));


        if(song.getAlbums().contains(album)) {
            throw new AlbumAlreadyHasSong(ResponseMessages.ALBUM_ALREADY_HAS_SONG.getMessage());
        }

        song.getAlbums().add(album);
        album.getSongs().add(song);

    }


    public List<AlbumMetadataResponse> getAlbums() {

        List<Album> albums = this.albumRepository.findAllWithSongs();

        if(albums.isEmpty()){
            throw new AlbumsUnavailable(ResponseMessages.ALBUMS_UNAVAILABLE.getMessage());
        }

        List<AlbumMetadataResponse> responses = new ArrayList<>();

        for (Album album : albums) {
            responses.add(ResponseConverterUtility.convertAlbumIntoAlbumsMetadataResponse(album));
        }

        return responses;
    }


}