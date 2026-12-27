package com.aryanmouli.quiethours;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;

class QuietEngineTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 27);
    private static final LocalDateTime NOW = TODAY.atTime(19, 30);

    private static QuietBlock block(String id, LocalDate date, int start, int duration, boolean done) {
        return new QuietBlock(id, id, date, start, duration,
                List.of("Alex", "Sam"), "Tea and a card game", done);
    }

    @Test
    void clockLabels() {
        assertEquals("8:00 PM", QuietEngine.clockLabel(20 * 60));
        assertEquals("12:00 AM", QuietEngine.clockLabel(0));
        assertEquals("12:30 PM", QuietEngine.clockLabel(12 * 60 + 30));
    }

    @Test
    void phasesAroundTonight() {
        assertEquals(QuietEngine.Phase.UPCOMING, QuietEngine.phaseFor(block("a", TODAY, 20 * 60, 60, false), NOW));
        assertEquals(QuietEngine.Phase.LIVE, QuietEngine.phaseFor(block("a", TODAY, 19 * 60, 60, false), NOW));
        assertEquals(QuietEngine.Phase.PAST, QuietEngine.phaseFor(block("a", TODAY, 17 * 60, 60, false), NOW));
        assertEquals(QuietEngine.Phase.DONE, QuietEngine.phaseFor(block("a", TODAY, 20 * 60, 60, true), NOW));
        assertEquals(0.5, QuietEngine.progressFor(block("a", TODAY, 19 * 60, 60, false), NOW));
    }

    @Test
    void tonightPicksTodayFirst() {
        List<QuietBlock> blocks = List.of(
                block("tomorrow", TODAY.plusDays(1), 18 * 60, 60, false),
                block("tonight", TODAY, 20 * 60, 60, false),
                block("done", TODAY, 18 * 60, 60, true));
        assertEquals("tonight", QuietEngine.tonightBlock(blocks, TODAY).id());
    }

    @Test
    void gentleStreak() {
        List<QuietBlock> blocks = List.of(
                block("a", TODAY, 20 * 60, 60, true),
                block("b", TODAY.minusDays(1), 20 * 60, 45, true),
                block("c", TODAY.minusDays(2), 20 * 60, 30, true));
        assertEquals(3, QuietEngine.streakDays(blocks, TODAY));
        assertEquals(2, QuietEngine.streakDays(blocks.subList(1, 3), TODAY));
        assertEquals(0, QuietEngine.streakDays(List.of(), TODAY));
        assertEquals(135, QuietEngine.totalQuietMinutes(blocks));
    }

    @Test
    void validationAndRitualSteps() {
        assertTrue(QuietEngine.validate(block("ok", TODAY, 20 * 60, 60, false)).isEmpty());
        assertTrue(!QuietEngine.validate(block("x", TODAY, 20 * 60, 5, false)).isEmpty());
        List<String> steps = QuietEngine.ritualSteps(block("a", TODAY, 20 * 60, 60, false));
        assertEquals(4, steps.size());
        assertTrue(steps.get(0).contains("Alex, Sam"));
        assertTrue(steps.get(1).contains("Tea and a card game"));
    }
}
