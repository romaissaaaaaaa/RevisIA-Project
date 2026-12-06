package com.revisia.backend.controller;

import com.revisia.backend.entity.Course;
import com.revisia.backend.entity.Quiz;
import com.revisia.backend.entity.User;
import com.revisia.backend.entity.enums.QuizStatus;
import com.revisia.backend.entity.enums.UserRole;
import com.revisia.backend.repository.CourseRepository;
import com.revisia.backend.repository.QuizRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
@Transactional(readOnly = true)
public class QuizController {

    private final QuizRepository quizRepository;
    private final CourseRepository courseRepository;

    public QuizController(
            QuizRepository quizRepository,
            CourseRepository courseRepository) {
        this.quizRepository = quizRepository;
        this.courseRepository = courseRepository;
    }

    // GET: consulter les quiz de l'enseignant connecte
    @GetMapping
    public ResponseEntity<List<QuizResponse>> getTeacherQuizzes(
            @AuthenticationPrincipal User user) {

        checkRole(user, UserRole.TEACHER);

        List<QuizResponse> quizzes = quizRepository
                .findByTeacher_Id(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(quizzes);
    }

    // POST: creer un quiz associe a un cours de l'enseignant
    @PostMapping
    @Transactional
    public ResponseEntity<QuizResponse> createQuiz(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody QuizRequest request) {

        checkRole(user, UserRole.TEACHER);

        Course course = courseRepository
                .findByIdAndTeacher_Id(request.courseId(), user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cours introuvable ou non autorise"
                ));

        Quiz quiz = new Quiz();
        quiz.setTitle(request.title().trim());
        quiz.setDifficulty(request.difficulty().trim());
        quiz.setNumberOfQuestions(request.numberOfQuestions());
        quiz.setCourse(course);
        quiz.setTeacher(user);
        quiz.setStatus(QuizStatus.PENDING);

        Quiz savedQuiz = quizRepository.save(quiz);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(toResponse(savedQuiz));
    }

    // PUT: valider un quiz en attente
    @PutMapping("/{id}/validate")
    @Transactional
    public ResponseEntity<QuizResponse> validateQuiz(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        checkRole(user, UserRole.TEACHER);

        Quiz quiz = findTeacherQuiz(id, user.getId());
        checkPending(quiz);

        quiz.setStatus(QuizStatus.VALIDATED);

        return ResponseEntity.ok(
                toResponse(quizRepository.save(quiz))
        );
    }

    // PUT: refuser un quiz en attente
    @PutMapping("/{id}/reject")
    @Transactional
    public ResponseEntity<QuizResponse> rejectQuiz(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        checkRole(user, UserRole.TEACHER);

        Quiz quiz = findTeacherQuiz(id, user.getId());
        checkPending(quiz);

        quiz.setStatus(QuizStatus.REJECTED);

        return ResponseEntity.ok(
                toResponse(quizRepository.save(quiz))
        );
    }

    // GET: consulter uniquement les quiz valides en tant qu'etudiant
    @GetMapping("/available")
    public ResponseEntity<List<QuizResponse>> getAvailableQuizzes(
            @AuthenticationPrincipal User user) {

        checkRole(user, UserRole.STUDENT);

        List<QuizResponse> quizzes = quizRepository
                .findByStatus(QuizStatus.VALIDATED)
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(quizzes);
    }

    private Quiz findTeacherQuiz(Long quizId, Long teacherId) {
        return quizRepository
                .findByIdAndTeacher_Id(quizId, teacherId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Quiz introuvable ou non autorise"
                ));
    }

    private void checkPending(Quiz quiz) {
        if (quiz.getStatus() != QuizStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce quiz a deja ete traite"
            );
        }
    }

    private void checkRole(User user, UserRole expectedRole) {
        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentification requise"
            );
        }

        if (user.getRole() != expectedRole) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acces reserve au role : " + expectedRole
            );
        }
    }

    private QuizResponse toResponse(Quiz quiz) {
        return new QuizResponse(
                quiz.getId(),
                quiz.getTitle(),
                quiz.getDifficulty(),
                quiz.getNumberOfQuestions(),
                quiz.getStatus(),
                quiz.getCourse().getId(),
                quiz.getCourse().getTitle(),
                quiz.getTeacher().getId(),
                quiz.getCreatedAt()
        );
    }

    public record QuizRequest(
            @NotBlank
            @Size(max = 200)
            String title,

            @NotBlank
            @Size(max = 30)
            String difficulty,

            @NotNull
            @Min(5)
            @Max(20)
            Integer numberOfQuestions,

            @NotNull
            Long courseId
    ) {}

    public record QuizResponse(
            Long id,
            String title,
            String difficulty,
            Integer numberOfQuestions,
            QuizStatus status,
            Long courseId,
            String courseTitle,
            Long teacherId,
            LocalDateTime createdAt
    ) {}
}