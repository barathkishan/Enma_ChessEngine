package com.chess.repository;

import com.chess.entity.SavedGame;
import com.chess.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SavedGameRepository extends JpaRepository<SavedGame, Long> {

    List<SavedGame> findByUserOrderByPlayedAtDesc(User user);

    Page<SavedGame> findByUserOrderByPlayedAtDesc(User user, Pageable pageable);

    @Query("SELECT COUNT(g) FROM SavedGame g WHERE g.user = :user")
    long countGamesByUser(User user);

    @Query("SELECT COUNT(g) FROM SavedGame g WHERE g.user = :user AND g.result = :result")
    long countGamesByUserAndResult(User user, String result);
}
