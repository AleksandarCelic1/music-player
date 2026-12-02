package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class SongNotFound extends RuntimeException {
    public SongNotFound(String message) {
        super(message);
    }
}
