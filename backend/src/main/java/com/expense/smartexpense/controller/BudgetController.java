package com.expense.smartexpense.controller;

import com.expense.smartexpense.dto.BudgetRequest;
import com.expense.smartexpense.entity.Budget;
import com.expense.smartexpense.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {
    private final BudgetService service;

    public BudgetController(BudgetService service) { this.service = service; }

    @GetMapping
    public List<Budget> all() { return service.findAll(); }

    @GetMapping("/{year}/{month}")
    public Budget get(@PathVariable int year, @PathVariable int month) {
        return service.findByMonth(year, month);
    }

    @PutMapping("/{year}/{month}")
    public Budget upsert(@PathVariable int year, @PathVariable int month,
                         @Valid @RequestBody BudgetRequest request) {
        return service.upsert(year, month, request);
    }
}
