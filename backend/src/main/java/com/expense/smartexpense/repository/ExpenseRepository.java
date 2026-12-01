package com.expense.smartexpense.repository;
import com.expense.smartexpense.entity.Expense;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
public interface ExpenseRepository extends JpaRepository<Expense,Long> {
    List<Expense> findAllByUser_EmailOrderByExpenseDateDesc(String email);
    Optional<Expense> findByIdAndUser_Email(Long id,String email);
    boolean existsByCategory_IdAndUser_Email(Long categoryId,String email);
    @Query("select coalesce(sum(e.amount),0) from Expense e where e.user.email=:email and e.expenseDate between :start and :end")
    BigDecimal sumAmountBetween(@Param("email") String email,@Param("start") LocalDate start,@Param("end") LocalDate end);
    @Query("select e.category.name,sum(e.amount) from Expense e where e.user.email=:email and e.expenseDate between :start and :end group by e.category.name order by sum(e.amount) desc")
    List<Object[]> sumByCategoryBetween(@Param("email") String email,@Param("start") LocalDate start,@Param("end") LocalDate end);
    @Query("select year(e.expenseDate),month(e.expenseDate),sum(e.amount) from Expense e where e.user.email=:email and e.expenseDate>=:start group by year(e.expenseDate),month(e.expenseDate) order by year(e.expenseDate),month(e.expenseDate)")
    List<Object[]> monthlyTotalsSince(@Param("email") String email,@Param("start") LocalDate start);
}
