package com.expense.smartexpense.service;
import com.expense.smartexpense.dto.*;
import com.expense.smartexpense.entity.*;
import com.expense.smartexpense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service @Transactional
public class ExpenseService {
    private final ExpenseRepository expenses;private final CategoryRepository categories;private final UserRepository users;
    public ExpenseService(ExpenseRepository e,CategoryRepository c,UserRepository u){expenses=e;categories=c;users=u;}
    public ExpenseResponse create(ExpenseRequest r){
        String email=CurrentUser.email();Expense e=new Expense();apply(e,r,getCategory(r.categoryId(),email));
        e.setUser(users.findByEmailIgnoreCase(email).orElseThrow());return response(expenses.save(e));
    }
    @Transactional(readOnly=true) public List<ExpenseResponse> findAll(){return expenses.findAllByUser_EmailOrderByExpenseDateDesc(CurrentUser.email()).stream().map(this::response).toList();}
    @Transactional(readOnly=true) public ExpenseResponse findById(Long id){return response(getExpense(id,CurrentUser.email()));}
    public ExpenseResponse update(Long id,ExpenseRequest r){Expense e=getExpense(id,CurrentUser.email());apply(e,r,getCategory(r.categoryId(),CurrentUser.email()));return response(expenses.save(e));}
    public void delete(Long id){expenses.delete(getExpense(id,CurrentUser.email()));}
    private Expense getExpense(Long id,String email){return expenses.findByIdAndUser_Email(id,email).orElseThrow(()->new IllegalArgumentException("Expense not found"));}
    private Category getCategory(Long id,String email){return categories.findByIdAndUser_Email(id,email).orElseThrow(()->new IllegalArgumentException("Category not found"));}
    private void apply(Expense e,ExpenseRequest r,Category c){e.setDescription(r.description().trim());e.setAmount(r.amount());e.setExpenseDate(r.expenseDate());e.setCategory(c);}
    private ExpenseResponse response(Expense e){return new ExpenseResponse(e.getId(),e.getDescription(),e.getAmount(),e.getExpenseDate(),e.getCategory().getId(),e.getCategory().getName());}
}
