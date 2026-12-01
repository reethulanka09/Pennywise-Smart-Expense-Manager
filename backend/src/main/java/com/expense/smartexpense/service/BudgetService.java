package com.expense.smartexpense.service;
import com.expense.smartexpense.dto.BudgetRequest;
import com.expense.smartexpense.entity.*;
import com.expense.smartexpense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service @Transactional
public class BudgetService {
    private final BudgetRepository budgets;private final UserRepository users;
    public BudgetService(BudgetRepository b,UserRepository u){budgets=b;users=u;}
    public Budget upsert(int year, int month, BudgetRequest req) {

        validate(year, month);

        String email = CurrentUser.email();

        System.out.println("Logged in user email: " + email);

        AppUser user = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException(
                        "User not found for email: " + email
                ));

        Budget budget = budgets
                .findByYearAndMonthAndUser_Email(year, month, email)
                .orElseGet(Budget::new);

        budget.setYear(year);
        budget.setMonth(month);
        budget.setAmount(req.amount());
        budget.setUser(user);

        return budgets.save(budget);
    }
    @Transactional(readOnly=true) public List<Budget> findAll(){return budgets.findAllByUser_Email(CurrentUser.email());}
    @Transactional(readOnly=true) public Budget findByMonth(int y,int m){validate(y,m);return budgets.findByYearAndMonthAndUser_Email(y,m,CurrentUser.email()).orElseThrow(()->new IllegalArgumentException("No budget found for this month"));}
    private void validate(int y,int m){if(y<2000||m<1||m>12)throw new IllegalArgumentException("Enter a valid year and month");}
}
