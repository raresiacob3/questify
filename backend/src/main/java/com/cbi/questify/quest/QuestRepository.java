package com.cbi.questify.quest;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestRepository extends JpaRepository<Quest, Long> {

    List<Quest> findByStatus(QuestStatus status);

    List<Quest> findByTitleContainingIgnoreCase(String title);
}
