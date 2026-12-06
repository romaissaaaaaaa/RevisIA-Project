package com.revisia.backend.controller;

import com.revisia.backend.entity.Course;
import com.revisia.backend.entity.User;
import com.revisia.backend.entity.enums.UserRole;
import com.revisia.backend.repository.CourseRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseRepository courseRepository;

    public CourseController(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    // GET: récupérer les cours de l'enseignant connecté
    @GetMapping
    public ResponseEntity<List<CourseResponse>> getCourses(
            @AuthenticationPrincipal User user) {

        checkTeacher(user);

        List<CourseResponse> courses = courseRepository
                .findByTeacher_Id(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(courses);
    }

    // POST: créer un cours
    @PostMapping
    public ResponseEntity<CourseResponse> createCourse(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CourseRequest request) {

        checkTeacher(user);

        Course course = new Course();
        course.setTitle(request.title().trim());
        course.setSubject(request.subject().trim());
        course.setDescription(request.description());
        course.setTeacher(user);

        Course savedCourse = courseRepository.save(course);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(toResponse(savedCourse));
    }

    // PUT: modifier un cours
    @PutMapping("/{id}")
    public ResponseEntity<CourseResponse> updateCourse(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CourseRequest request) {

        checkTeacher(user);

        Course course = courseRepository
                .findByIdAndTeacher_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cours introuvable"
                ));

        course.setTitle(request.title().trim());
        course.setSubject(request.subject().trim());
        course.setDescription(request.description());

        Course updatedCourse = courseRepository.save(course);

        return ResponseEntity.ok(toResponse(updatedCourse));
    }

    // DELETE: supprimer un cours
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourse(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        checkTeacher(user);

        Course course = courseRepository
                .findByIdAndTeacher_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cours introuvable"
                ));

        courseRepository.delete(course);

        return ResponseEntity.noContent().build();
    }

    private void checkTeacher(User user) {
        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentification requise"
            );
        }

        if (user.getRole() != UserRole.TEACHER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Accès réservé aux enseignants"
            );
        }
    }

    private CourseResponse toResponse(Course course) {
        return new CourseResponse(
                course.getId(),
                course.getTitle(),
                course.getSubject(),
                0,
                0,
                "purple",
                course.getDescription(),
                course.getCreatedAt()
        );
    }

    public record CourseRequest(
            @NotBlank
            @Size(max = 200)
            String title,

            @NotBlank
            @Size(max = 100)
            String subject,

            @Size(max = 5000)
            String description
    ) {}

    public record CourseResponse(
            Long id,
            String title,
            String subject,
            int students,
            int chapters,
            String color,
            String description,
            LocalDateTime createdAt
    ) {}
}
