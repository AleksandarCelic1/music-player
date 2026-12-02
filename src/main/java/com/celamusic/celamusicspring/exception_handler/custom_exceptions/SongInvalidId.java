package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class SongInvalidId extends RuntimeException {
    public SongInvalidId(String message) {
        super(message);
    }
}
