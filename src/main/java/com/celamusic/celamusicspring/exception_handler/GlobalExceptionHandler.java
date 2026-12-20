package com.celamusic.celamusicspring.exception_handler;

import com.celamusic.celamusicspring.enums.ResponseMessages;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.*;
import com.celamusic.celamusicspring.model.dto.response.ErrorResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.io.IOException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(SongIdAlreadyExists.class)
    public ResponseEntity<ErrorResponse> handleSongIdAlreadyExist(SongIdAlreadyExists exception) {

        ErrorResponse response = new ErrorResponse(exception.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(SongAlreadyExists.class)
    public ResponseEntity<ErrorResponse> handleSongAlreadyExists(SongAlreadyExists exception) {

        ErrorResponse response = new ErrorResponse(exception.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
    }

    @ExceptionHandler(IOException.class)
    public ResponseEntity<ErrorResponse> handleIOException(IOException exception) {

        ErrorResponse response = new ErrorResponse(ResponseMessages.SONG_UPLOAD_FAILED.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler({
            DirectoryNotFound.class,
            SongNotFound.class,
            AlbumNotFound.class,
            SongsUnavailable.class,
            AlbumsUnavailable.class
    })
    public ResponseEntity<ErrorResponse> handleDirectoryNotFound(RuntimeException exception) {

        ErrorResponse response = new ErrorResponse(exception.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler({
            SongInvalidId.class,
            SongUploadInvalid.class,
            AlbumInvalidTitle.class,
            AlbumAlreadyHasSong.class,
            AlbumAlreadyExists.class
    })
    public ResponseEntity<ErrorResponse> handleSongInvalidId(RuntimeException exception) {

        ErrorResponse response = new ErrorResponse(exception.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleMethodArgumentException(Exception exception) {

        ErrorResponse response = new ErrorResponse(exception.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }
}
