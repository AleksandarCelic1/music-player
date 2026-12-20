package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class AlbumNotFound extends RuntimeException {
    public AlbumNotFound(String message) {
        super(message);
    }
}
