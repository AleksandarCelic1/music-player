package com.celamusic.celamusicspring.enums;

public enum ResponseMessages {

    DIRECTORY_NOT_FOUND   ("Directory not found"),
    SONG_NOT_FOUND        ("Song not found"),
    SONG_INVALID_ID       ("Song ID invalid"),
    SONG_UPLOAD_INVALID   ("Song file invalid"),
    SONG_ALREADY_EXISTS   ("Song already exists"),
    SONG_UPLOAD_FAILED    ("Song upload failed"),
    SONG_ID_ALREADY_EXIST ("Song ID already exist"),
    SONGS_UNAVAILABLE     ("Songs unavailable"),
    ALBUM_TITLE_INVALID   ("Album Title Invalid"),
    ALBUM_NOT_FOUND       ("Album not found"),
    ALBUM_ALREADY_HAS_SONG("Album already has this specific song"),
    ALBUMS_UNAVAILABLE    ("No albums available"),
    ALBUM_ALREADY_EXISTS  ("Album already exists");

    private final String message;

    private ResponseMessages(String message) {
        this.message = message;
    }

    public String getMessage() {
        return this.message;
    }
}
