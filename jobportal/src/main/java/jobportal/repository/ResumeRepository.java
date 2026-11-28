package jobportal.repository;

import jobportal.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ResumeRepository
        extends JpaRepository<Resume, Long> {

    Optional<Resume>
    findByUserEmail(String email);
}