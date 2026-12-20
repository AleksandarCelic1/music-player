package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class AlbumsUnavailable extends RuntimeException {
    public AlbumsUnavailable(String message) {
        super(message);
    }
}
