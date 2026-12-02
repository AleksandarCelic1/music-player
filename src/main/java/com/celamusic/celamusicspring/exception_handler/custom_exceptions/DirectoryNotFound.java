package com.celamusic.celamusicspring.exception_handler.custom_exceptions;

public class DirectoryNotFound extends RuntimeException {
    public DirectoryNotFound(String message) {
        super(message);
    }
}
