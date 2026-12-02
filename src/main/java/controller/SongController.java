package controller;

import org.springframework.stereotype.Controller;
import service.SongService;

@Controller
public class SongController {

    private final SongService songService;

    public SongController(SongService songService) {
        this.songService = songService;
    }





}
