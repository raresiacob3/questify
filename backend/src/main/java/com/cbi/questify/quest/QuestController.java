package com.cbi.questify.quest;

import com.cbi.questify.user.UserProfile;
import com.cbi.questify.user.UserProfileRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/quests")
@CrossOrigin(origins = "http://localhost:5173")
public class QuestController {

    private final QuestRepository questRepository;
    private final UserProfileRepository userProfileRepository;

    public QuestController(QuestRepository questRepository, UserProfileRepository userProfileRepository) {
        this.questRepository = questRepository;
        this.userProfileRepository = userProfileRepository;
    }

    @GetMapping
    public List<Quest> getAllQuests(@RequestParam(required = false) QuestStatus status,
                                    @RequestParam(required = false) String search) {
        if (status != null) {
            return questRepository.findByStatus(status);
        } else if (search != null && !search.isBlank()) {
            return questRepository.findByTitleContainingIgnoreCase(search);
        }
        return questRepository.findAll();
    }

    @GetMapping("/{id}")
    public Quest getQuestById(@PathVariable Long id) {
        return questRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Quest not found with id " + id
                ));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Quest createQuest(@RequestBody Quest quest) {
        if (quest.getStatus() == null) {
            quest.setStatus(QuestStatus.TODO);
        }
        if (quest.getDifficulty() == null) {
            quest.setDifficulty(Difficulty.MEDIUM);
        }
        return questRepository.save(quest);
    }

    @PutMapping("/{id}")
    public Quest updateQuest(@PathVariable Long id, @RequestBody Quest updatedQuest) {
        return questRepository.findById(id)
                .map(existing -> {
                    existing.setTitle(updatedQuest.getTitle());
                    existing.setDescription(updatedQuest.getDescription());
                    existing.setDifficulty(updatedQuest.getDifficulty());
                    existing.setXp(updatedQuest.getXp());
                    existing.setStatus(updatedQuest.getStatus());
                    return questRepository.save(existing);
                })
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Quest not found with id " + id
                ));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteQuest(@PathVariable Long id) {
        if (!questRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Quest not found with id " + id);
        }
        questRepository.deleteById(id);
    }

    @PatchMapping("/{id}/status")
    public Quest updateQuestStatus(@PathVariable Long id, @RequestParam QuestStatus status) {
        return questRepository.findById(id)
                .map(existing -> {
                    existing.setStatus(status);
                    Quest saved = questRepository.save(existing);

                    if (status == QuestStatus.DONE) {
                        UserProfile profile = userProfileRepository.findAll()
                                .stream()
                                .findFirst()
                                .orElseThrow(() -> new ResponseStatusException(
                                        HttpStatus.NOT_FOUND, "User profile not initialized"
                                ));

                        int newTotalXp = profile.getTotalXp() + existing.getXp();
                        profile.setTotalXp(newTotalXp);

                        int newLevel = newTotalXp / 500 + 1;
                        profile.setLevel(newLevel);

                        userProfileRepository.save(profile);
                    }

                    return saved;
                })
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Quest not found with id " + id
                ));
    }
}
