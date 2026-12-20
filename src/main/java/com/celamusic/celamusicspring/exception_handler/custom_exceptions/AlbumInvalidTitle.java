package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class AlbumInvalidTitle extends RuntimeException {
    public AlbumInvalidTitle(String message) {
        super(message);
    }
}
