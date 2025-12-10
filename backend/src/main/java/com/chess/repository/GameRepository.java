package com.chess.repository;

import com.chess.entity.Game;
import com.chess.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GameRepository extends JpaRepository<Game, Long> {

    List<Game> findByUserOrderByPlayedAtDesc(User user);

    Page<Game> findByUserOrderByPlayedAtDesc(User user, Pageable pageable);
}
