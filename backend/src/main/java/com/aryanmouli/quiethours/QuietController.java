package com.aryanmouli.quiethours;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * Small JSON API over QuietEngine. The shipped app runs the same
 * logic on device and calls the serverless coach endpoint; this
 * service is the Java backend for the same rules.
 */
@RestController
public class QuietController {

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok", "service", "quiethours-backend");
    }

    public record SummaryRequest(List<QuietBlock> blocks) {
    }

    @PostMapping("/api/summary")
    public Map<String, Object> summary(@RequestBody SummaryRequest request) {
        List<QuietBlock> blocks = request.blocks() == null ? List.of() : request.blocks();
        LocalDate today = LocalDate.now();
        QuietBlock tonight = QuietEngine.tonightBlock(blocks, today);
        return Map.of(
                "streak", QuietEngine.streakDays(blocks, today),
                "quietMinutes", QuietEngine.totalQuietMinutes(blocks),
                "tonight", tonight == null ? "" : tonight.title(),
                "tonightStarts", tonight == null ? "" : QuietEngine.clockLabel(tonight.startMinutes()));
    }

    @PostMapping("/api/ritual-plan")
    public Map<String, Object> ritualPlan(@RequestBody QuietBlock block) {
        List<String> errors = QuietEngine.validate(block);
        if (!errors.isEmpty()) {
            return Map.of("errors", errors);
        }
        return Map.of(
                "phase", QuietEngine.phaseFor(block, LocalDateTime.now()).name(),
                "steps", QuietEngine.ritualSteps(block));
    }
}
