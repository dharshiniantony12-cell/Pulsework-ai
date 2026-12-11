
import sum from "../demo/sum.js";
import { expect, test, describe } from "@jest/globals";

describe("Sum Function Testing", () => {

    test("Add two positive numbers", () => {
        expect(sum(1, 2)).toBe(3);
    });

    test("Add two negative numbers", () => {
        expect(sum(-2, -3)).toBe(-5);
    });

    test("Add positive and negative numbers", () => {
        expect(sum(10, -5)).toBe(5);
    });

    test("Add zero and a number", () => {
        expect(sum(0, 5)).toBe(5);
    });

    test("Add two zeros", () => {
        expect(sum(0, 0)).toBe(0);
    });

    test("Add decimal numbers", () => {
        expect(sum(1.5, 2.5)).toBe(4);
    });

    test("Add large numbers", () => {
        expect(sum(100000, 200000)).toBe(300000);
    });

    test("Add same numbers", () => {
        expect(sum(5, 5)).toBe(10);
    });

    test("Add negative and zero", () => {
        expect(sum(-10, 0)).toBe(-10);
    });

    test("Add decimal and integer", () => {
        expect(sum(2.5, 3)).toBe(5.5);
    });

});
