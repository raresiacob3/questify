package com.cbi.questify;

import com.cbi.questify.quest.Difficulty;
import com.cbi.questify.quest.Quest;
import com.cbi.questify.quest.QuestRepository;
import com.cbi.questify.quest.QuestStatus;
import com.cbi.questify.user.UserProfile;
import com.cbi.questify.user.UserProfileRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class QuestifyApplication {

    public static void main(String[] args) {
        SpringApplication.run(QuestifyApplication.class, args);
    }

    @Bean
    CommandLineRunner initData(QuestRepository questRepository, UserProfileRepository userProfileRepository) {
        return args -> {
            if (userProfileRepository.count() == 0) {
                userProfileRepository.save(new UserProfile("Player One", 0, 1));
            }

            if (questRepository.count() == 0) {
                questRepository.save(new Quest(
                        "Learn Spring Boot",
                        "Build a REST API with Spring Boot",
                        Difficulty.MEDIUM,
                        150,
                        QuestStatus.TODO
                ));
                questRepository.save(new Quest(
                        "Create React Frontend",
                        "Build a React app that consumes the Questify API",
                        Difficulty.HARD,
                        200,
                        QuestStatus.IN_PROGRESS
                ));
                questRepository.save(new Quest(
                        "Demo Questify at CBI",
                        "Prepare slides and demo the app",
                        Difficulty.EASY,
                        100,
                        QuestStatus.TODO
                ));
            }
        };
    }
}
