import { describe, test, expect } from "vitest";
import { formatCurrency, formatDate } from "../lib/formatters";

describe("Formatters", () => {
    test("formats cents to USD currency string", () => {
        expect(formatCurrency(1000)).toBe("$10.00");
        expect(formatCurrency(1550)).toBe("$15.50");
        expect(formatCurrency(0)).toBe("$0.00");
    });

    test("formats date strings into readable format", () => {
        const date = "2024-01-01T00:00:00Z";
        expect(formatDate(date)).toContain("Jan 1, 2024");
    });
});
