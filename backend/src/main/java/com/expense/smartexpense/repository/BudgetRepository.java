package com.expense.smartexpense.repository;
import com.expense.smartexpense.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface BudgetRepository extends JpaRepository<Budget,Long> {
    Optional<Budget> findByYearAndMonthAndUser_Email(int year,int month,String email);
    List<Budget> findAllByUser_Email(String email);
}
