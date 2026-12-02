package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class SongsUnavailable extends RuntimeException {
    public SongsUnavailable(String message) {
        super(message);
    }
}
