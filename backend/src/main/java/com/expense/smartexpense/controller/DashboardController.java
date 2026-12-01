package com.expense.smartexpense.controller;

import com.expense.smartexpense.service.DashboardService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final DashboardService service;

    public DashboardController(DashboardService service) { this.service = service; }

    @GetMapping("/summary")
    public Map<String, Object> summary() { return service.summary(); }

    @GetMapping("/categories")
    public List<Map<String, Object>> categories() { return service.categoryBreakdown(); }

    @GetMapping("/monthly")
    public List<Map<String, Object>> monthly() { return service.monthlyTotals(); }
}
