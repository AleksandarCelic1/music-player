package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class SongAlreadyExists extends RuntimeException {
    public SongAlreadyExists(String message) {
        super(message);
    }
}
