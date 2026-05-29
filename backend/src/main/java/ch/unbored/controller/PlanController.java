package ch.unbored.controller;

import ch.unbored.model.DayPlan;
import ch.unbored.model.PlanRequest;
import ch.unbored.service.PlanService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/plan")
public class PlanController {

    private final PlanService planService;

    public PlanController(PlanService planService) {
        this.planService = planService;
    }

    @PostMapping("/generate")
    public ResponseEntity<DayPlan> generatePlan(@RequestBody PlanRequest request) {
        DayPlan plan = planService.generatePlan(request);
        return ResponseEntity.ok(plan);
    }
}
