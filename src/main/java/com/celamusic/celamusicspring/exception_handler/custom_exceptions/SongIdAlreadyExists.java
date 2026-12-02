package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class SongIdAlreadyExists extends RuntimeException {
    public SongIdAlreadyExists(String message) {
        super(message);
    }
}
