package com.celamusic.celamusicspring.utility;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

public class SongRegexUtility {

    private final static Pattern FEAT_REMOVAL = Pattern.compile(
            "\\s*[\\(\\[]?\\s*\\.?\\b(?:feat(?:uring|ure)?|ft)\\b\\.?.*$",
                  Pattern.CASE_INSENSITIVE
    );

    private final static Pattern AMPERSAND_REMOVAL = Pattern.compile(
            "\\s*&.*$"
    );

    private final static Pattern X_REMOVAL = Pattern.compile(
            "\\s+X\\s.*$",
                  Pattern.CASE_INSENSITIVE
    );

    private final static Pattern ACCENT_REMOVAL = Pattern.compile(
            "\\p{M}"
    );

    private static final Pattern ARTIST_TITLE_SEPARATOR = Pattern.compile(
            "\\s+[\\p{Pd}\\u2212]\\s+"
    );

    public static String[] split(String source) {
        return ARTIST_TITLE_SEPARATOR.split(source, 2);
    }

    public static String filter(String source) {
        source = removeFeat(source);
        source = removeAmpersand(source);
        source = removeX(source);

        return source;
    }

    public static String getArtistKey(String artist) {
        String decomposed = Normalizer.normalize(artist, Normalizer.Form.NFD);
        return removeAccent(decomposed).toLowerCase(Locale.ROOT);
    }

    public static String removeAccent(String source) {
        return ACCENT_REMOVAL.matcher(source).replaceAll("").trim();
    }

    private static String removeFeat(String source) {
        return  FEAT_REMOVAL.matcher(source).replaceAll("").trim();
    }

    private static String removeAmpersand(String source) {
        return  AMPERSAND_REMOVAL.matcher(source).replaceAll("").trim();
    }

    private static String removeX(String source){
        return X_REMOVAL.matcher(source).replaceAll("").trim();
    }



}

