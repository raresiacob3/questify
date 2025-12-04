package com.cbi.questify.user;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "http://localhost:5173")
public class UserProfileController {

    private final UserProfileRepository repository;

    public UserProfileController(UserProfileRepository repository) {
        this.repository = repository;
    }

    private UserProfile getCurrentProfile() {
        return repository.findAll()
                .stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User profile not initialized"
                ));
    }

    @GetMapping
    public UserProfile getProfile() {
        return getCurrentProfile();
    }

    @PostMapping("/reset")
    public UserProfile resetProfile() {
        UserProfile profile = getCurrentProfile();
        profile.setTotalXp(0);
        profile.setLevel(1);
        return repository.save(profile);
    }
}
