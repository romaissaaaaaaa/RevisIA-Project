
package com.revisia.backend.repository;

import com.revisia.backend.entity.Quiz;
import com.revisia.backend.entity.enums.QuizStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface QuizRepository extends JpaRepository<Quiz, Long> {

    List<Quiz> findByTeacher_Id(Long teacherId);

    List<Quiz> findByTeacher_IdAndStatus(
            Long teacherId,
            QuizStatus status);

    List<Quiz> findByStatus(QuizStatus status);

    Optional<Quiz> findByIdAndTeacher_Id(Long id, Long teacherId);

    List<Quiz> findByCourse_IdAndStatus(
            Long courseId,
            QuizStatus status);
}
