package com.aryanmouli.quiethours;

import java.time.LocalDate;
import java.util.List;

/** One household phone free block. */
public record QuietBlock(
        String id,
        String title,
        LocalDate date,
        int startMinutes,
        int durationMin,
        List<String> members,
        String ritual,
        boolean done) {

    public int endMinutes() {
        return startMinutes + durationMin;
    }
}
