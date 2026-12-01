package com.expense.smartexpense.service;
import com.expense.smartexpense.entity.Budget;
import com.expense.smartexpense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
@Service @Transactional(readOnly=true)
public class DashboardService {
    private final ExpenseRepository expenses;private final BudgetRepository budgets;
    public DashboardService(ExpenseRepository e,BudgetRepository b){expenses=e;budgets=b;}
    public Map<String,Object> summary(){
        String email=CurrentUser.email();YearMonth ym=YearMonth.now();
        BigDecimal month=expenses.sumAmountBetween(email,ym.atDay(1),ym.atEndOfMonth());
        BigDecimal total=expenses.findAllByUser_EmailOrderByExpenseDateDesc(email).stream().map(e->e.getAmount()).reduce(BigDecimal.ZERO,BigDecimal::add);
        BigDecimal limit=budgets.findByYearAndMonthAndUser_Email(ym.getYear(),ym.getMonthValue(),email).map(Budget::getAmount).orElse(BigDecimal.ZERO);
        Map<String,Object> m=new LinkedHashMap<>();m.put("totalExpenses",total);m.put("monthlyExpenses",month);m.put("monthlyBudget",limit);m.put("remainingBudget",limit.subtract(month));m.put("month",ym.toString());return m;
    }
    public List<Map<String,Object>> categoryBreakdown(){
        YearMonth ym=YearMonth.now();List<Map<String,Object>> out=new ArrayList<>();
        for(Object[] row:expenses.sumByCategoryBetween(CurrentUser.email(),ym.atDay(1),ym.atEndOfMonth())){Map<String,Object> x=new LinkedHashMap<>();x.put("category",row[0]);x.put("amount",row[1]);out.add(x);}return out;
    }
    public List<Map<String,Object>> monthlyTotals(){
        List<Map<String,Object>> out=new ArrayList<>();LocalDate start=YearMonth.now().minusMonths(5).atDay(1);
        for(Object[] row:expenses.monthlyTotalsSince(CurrentUser.email(),start)){Map<String,Object>x=new LinkedHashMap<>();x.put("year",row[0]);x.put("month",row[1]);x.put("amount",row[2]);out.add(x);}return out;
    }
}
