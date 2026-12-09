package com.unistudent.api.repository;

import com.unistudent.api.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    Optional<User> findByCodeIgnoreCase(String code);
    Optional<User> findByEmailIgnoreCaseOrCodeIgnoreCase(String email, String code);
}
