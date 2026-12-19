import { lesson1 } from "./lesson1";
import { lesson2 } from "./lesson2";
import { lesson3 } from "./lesson3";
import { lesson4 } from "./lesson4";
import { lesson5 } from "./lesson5";
import { lesson6 } from "./lesson6";
import { lesson10 } from "./lesson10";
import type { Lesson } from "./types";

/** Every lesson, by its number (the /lesson/<n> page). */
export const lessons: Record<number, Lesson> = { 1: lesson1, 2: lesson2, 3: lesson3, 4: lesson4, 5: lesson5, 6: lesson6, 10: lesson10 };
