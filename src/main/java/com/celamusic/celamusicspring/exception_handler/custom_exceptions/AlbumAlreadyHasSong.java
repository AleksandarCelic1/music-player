package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class AlbumAlreadyHasSong extends RuntimeException {
    public AlbumAlreadyHasSong(String message) {
        super(message);
    }
}
