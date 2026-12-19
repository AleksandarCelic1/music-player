package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class SongUploadInvalid extends RuntimeException {
    public SongUploadInvalid(String message) {
        super(message);
    }
}
