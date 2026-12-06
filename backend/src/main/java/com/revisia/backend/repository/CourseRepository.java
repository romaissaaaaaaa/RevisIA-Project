
package com.revisia.backend.repository;

import com.revisia.backend.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {

    List<Course> findByTeacher_Id(Long teacherId);

    Optional<Course> findByIdAndTeacher_Id(Long id, Long teacherId);

    boolean existsByIdAndTeacher_Id(Long id, Long teacherId);
}
