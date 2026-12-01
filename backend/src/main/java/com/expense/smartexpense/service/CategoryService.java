package com.expense.smartexpense.service;
import com.expense.smartexpense.entity.*;
import com.expense.smartexpense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service
public class CategoryService {
    private final CategoryRepository categories; private final ExpenseRepository expenses; private final UserRepository users;
    public CategoryService(CategoryRepository c,ExpenseRepository e,UserRepository u){categories=c;expenses=e;users=u;}
    public List<Category> findAll(){return categories.findAllByUser_EmailOrderByNameAsc(CurrentUser.email());}
    public Category findById(Long id){return categories.findByIdAndUser_Email(id,CurrentUser.email()).orElseThrow(()->new IllegalArgumentException("Category not found"));}
    public Category create(Category input){
        String email=CurrentUser.email(), name=input.getName().trim();
        if(categories.existsByNameIgnoreCaseAndUser_Email(name,email))throw new DuplicateResourceException("Category already exists");
        input.setName(name);input.setUser(users.findByEmailIgnoreCase(email).orElseThrow());return categories.save(input);
    }
    public Category update(Long id,Category input){
        Category old=findById(id);String name=input.getName().trim();
        if(categories.findByNameIgnoreCaseAndUser_Email(name,CurrentUser.email()).filter(c->!c.getId().equals(id)).isPresent())throw new DuplicateResourceException("Category already exists");
        old.setName(name);return categories.save(old);
    }
    @Transactional public void delete(Long id){
        Category c=findById(id);
        if(expenses.existsByCategory_IdAndUser_Email(id,CurrentUser.email()))throw new IllegalStateException("This category has expenses. Delete or reassign those expenses first.");
        categories.delete(c);
    }
}
