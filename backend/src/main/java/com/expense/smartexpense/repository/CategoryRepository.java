package com.expense.smartexpense.repository;
import com.expense.smartexpense.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface CategoryRepository extends JpaRepository<Category,Long> {
    List<Category> findAllByUser_EmailOrderByNameAsc(String email);
    Optional<Category> findByIdAndUser_Email(Long id,String email);
    boolean existsByNameIgnoreCaseAndUser_Email(String name,String email);
    Optional<Category> findByNameIgnoreCaseAndUser_Email(String name,String email);
    boolean existsByIdAndUserIsNull(Long id);
}
