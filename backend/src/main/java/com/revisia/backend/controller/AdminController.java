package com.revisia.backend.controller;

import com.revisia.backend.entity.User;
import com.revisia.backend.entity.enums.UserRole;
import com.revisia.backend.repository.UserRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/teachers")
    public ResponseEntity<UserResponse> createTeacher(
            @AuthenticationPrincipal User admin,
            @Valid @RequestBody TeacherRequest request) {

        if (admin == null || admin.getRole() != UserRole.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acces reserve a l'administrateur"
            );
        }

        String email = request.email().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cette adresse email existe deja"
            );
        }

        User teacher = new User();
        teacher.setFirstName(request.firstName().trim());
        teacher.setLastName(request.lastName().trim());
        teacher.setEmail(email);
        teacher.setPasswordHash(
                passwordEncoder.encode(request.password())
        );
        teacher.setRole(UserRole.TEACHER);

        User saved = userRepository.save(teacher);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                new UserResponse(
                        saved.getId(),
                        saved.getFirstName(),
                        saved.getLastName(),
                        saved.getEmail(),
                        saved.getRole().name(),
                        saved.getCreatedAt()
                )
        );
    }

    public record TeacherRequest(
            @NotBlank @Size(max = 100) String firstName,
            @NotBlank @Size(max = 100) String lastName,
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank @Size(min = 8, max = 72) String password
    ) {}

    public record UserResponse(
            Long id,
            String firstName,
            String lastName,
            String email,
            String role,
            java.time.LocalDateTime createdAt
    ) {}
}
