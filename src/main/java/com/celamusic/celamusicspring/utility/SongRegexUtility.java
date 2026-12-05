package com.celamusic.celamusicspring.utility;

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

    public static String filter(String source) {
        source = removeFeat(source);
        source = removeAmpersand(source);
        source = removeX(source);

        return source;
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

