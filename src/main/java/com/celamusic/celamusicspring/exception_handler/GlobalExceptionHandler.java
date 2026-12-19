package com.celamusic.celamusicspring.exception_handler;

import com.celamusic.celamusicspring.enums.ResponseMessages;
import com.celamusic.celamusicspring.exception_handler.custom_exceptions.*;
import com.celamusic.celamusicspring.model.dto.response.ErrorResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.io.IOException;

@RestControllerAdvice
public class GlobalExceptionHandler {


    @ExceptionHandler(DirectoryNotFound.class)
    public ResponseEntity<ErrorResponse> handleDirectoryNotFound(DirectoryNotFound exception) {

        ErrorResponse response = new ErrorResponse(exception.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }


    @ExceptionHandler(SongsUnavailable.class)
    public ResponseEntity<ErrorResponse> handleSongsUnavailable(SongsUnavailable exception) {

        ErrorResponse response = new ErrorResponse(exception.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(SongNotFound.class)
    public ResponseEntity<ErrorResponse> handleSongNotFound(SongNotFound exception) {

        ErrorResponse response = new ErrorResponse(exception.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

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
            SongInvalidId.class,
            SongUploadInvalid.class
    })
    public ResponseEntity<ErrorResponse> handleSongInvalidId(RuntimeException exception) {

        ErrorResponse response = new ErrorResponse(exception.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

}
