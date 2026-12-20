package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class AlbumAlreadyExists extends RuntimeException {
    public AlbumAlreadyExists(String message) {
        super(message);
    }
}
