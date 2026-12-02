package repository;

import lombok.Getter;
import lombok.Setter;
import model.Song;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

@Repository
@Setter
@Getter
public class MockSongRepository {

    private List<Song> songs;

    public MockSongRepository() {
        this.songs = new ArrayList<>();
    }
}
