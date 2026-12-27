package com.aryanmouli.quiethours;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Pure quiet block logic, mirrored by lib/quiet.ts in the app:
 * phases, tonight selection, gentle streaks, ritual steps, validation.
 */
public final class QuietEngine {

    public enum Phase { UPCOMING, LIVE, PAST, DONE }

    private QuietEngine() {
    }

    public static String clockLabel(int startMinutes) {
        int mins = ((startMinutes % 1440) + 1440) % 1440;
        int h24 = mins / 60;
        int h = h24 % 12 == 0 ? 12 : h24 % 12;
        return h + ":" + String.format("%02d", mins % 60) + " " + (h24 >= 12 ? "PM" : "AM");
    }

    public static Phase phaseFor(QuietBlock block, LocalDateTime now) {
        if (block.done()) {
            return Phase.DONE;
        }
        LocalDateTime start = block.date().atStartOfDay().plusMinutes(block.startMinutes());
        if (now.isBefore(start)) {
            return Phase.UPCOMING;
        }
        if (now.isBefore(start.plusMinutes(block.durationMin()))) {
            return Phase.LIVE;
        }
        return Phase.PAST;
    }

    /** Fraction of the block elapsed, 0 before start and 1 after the end. */
    public static double progressFor(QuietBlock block, LocalDateTime now) {
        if (block.durationMin() <= 0) {
            return 0;
        }
        LocalDateTime start = block.date().atStartOfDay().plusMinutes(block.startMinutes());
        double elapsed = java.time.Duration.between(start, now).toMinutes();
        return Math.max(0, Math.min(1, elapsed / block.durationMin()));
    }

    /** Tonight's block: earliest open block today, else the next upcoming one. */
    public static QuietBlock tonightBlock(List<QuietBlock> blocks, LocalDate today) {
        return blocks.stream()
                .filter(b -> !b.done() && !b.date().isBefore(today))
                .min(Comparator.comparing(QuietBlock::date).thenComparingInt(QuietBlock::startMinutes))
                .orElse(null);
    }

    public static List<QuietBlock> planOrder(List<QuietBlock> blocks) {
        List<QuietBlock> ordered = new ArrayList<>(blocks);
        ordered.sort(Comparator.comparing(QuietBlock::done)
                .thenComparing(QuietBlock::date)
                .thenComparingInt(QuietBlock::startMinutes));
        return ordered;
    }

    /** Gentle streak: consecutive days with a completed block, ending today or yesterday. */
    public static int streakDays(List<QuietBlock> blocks, LocalDate today) {
        Set<LocalDate> doneDays = new HashSet<>();
        for (QuietBlock block : blocks) {
            if (block.done()) {
                doneDays.add(block.date());
            }
        }
        LocalDate cursor = today;
        if (!doneDays.contains(cursor)) {
            cursor = today.minusDays(1);
            if (!doneDays.contains(cursor)) {
                return 0;
            }
        }
        int streak = 0;
        while (doneDays.contains(cursor)) {
            streak++;
            cursor = cursor.minusDays(1);
        }
        return streak;
    }

    public static int totalQuietMinutes(List<QuietBlock> blocks) {
        return blocks.stream().filter(QuietBlock::done).mapToInt(QuietBlock::durationMin).sum();
    }

    public static List<String> validate(QuietBlock block) {
        List<String> errors = new ArrayList<>();
        if (block.title() == null || block.title().isBlank()) {
            errors.add("Give the block a title.");
        }
        if (block.date() == null) {
            errors.add("Pick a valid date.");
        }
        if (block.startMinutes() < 0 || block.startMinutes() > 1439) {
            errors.add("Pick a start time.");
        }
        if (block.durationMin() < 10 || block.durationMin() > 480) {
            errors.add("Duration must be 10 to 480 minutes.");
        }
        if (block.members() == null || block.members().stream().allMatch(m -> m == null || m.isBlank())) {
            errors.add("Add at least one person who joins.");
        }
        return errors;
    }

    public static List<String> ritualSteps(QuietBlock block) {
        String who = block.members() == null || block.members().isEmpty()
                ? "everyone" : String.join(", ", block.members());
        int warm = Math.max(5, Math.round(block.durationMin() * 0.15f));
        int main = Math.max(10, block.durationMin() - warm * 2);
        String ritual = block.ritual() == null || block.ritual().isBlank()
                ? "tea and settling in" : block.ritual();
        return List.of(
                "Phones in the basket, notifications off. " + who + " agree what counts as an emergency.",
                "First " + warm + " minutes: " + ritual + ".",
                "Middle " + main + " minutes: stay with it, no checking the time on a phone.",
                "Last " + warm + " minutes: one good thing from the evening each, then phones back.");
    }
}
