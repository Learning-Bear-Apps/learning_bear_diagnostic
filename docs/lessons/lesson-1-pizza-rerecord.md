# Lesson 1: re-record the 14 pizza lines

Lesson 1 switched from roti to pizza on 19 Dec 2026. These 14 lines said
"roti", so their old clips were removed; until they're re-recorded the
computer voice reads them. Every other line keeps your recording.

**How:** quiet room, fan and AC off, voice memo app. Start recording, stay
silent for 5 seconds, then read down the table: say the label, pause, say the
line, pause. If a line goes wrong, pause and say it again (the last take wins).
About 2 minutes. Then send me the file, or run:

```
node scripts/split-recording.mjs <file> fractions-above-1 --only 1.1,2.1,2.2,2.5,2.6,2.7-stuck,4.1,4.1-stuck,5.1,5.2,6.1,6.2,9.2,9.3
```

| Label | Line |
|---|---|
| 1.1 | Here is a puzzle. A pizza is cut into 4 equal pieces. You eat 5 pieces. So, how much pizza did you eat? |
| 2.1 | Here is a pizza. Cut it into 4 equal pieces. Swipe down across it, then across again. |
| 2.2 | Each piece is one quarter of a pizza. Tap a piece. |
| 2.5 | Four quarters. That's the whole pizza! |
| 2.6 | Still hungry? Tap the plate for another pizza. |
| 2.7-stuck | Tap a piece of the new pizza. |
| 4.1 | Lots of children say five over eight, because there are 8 pieces on the plates. So, is each piece an eighth? Here is a pizza cut into 8. Drag one of your pieces onto it. |
| 4.1-stuck | Drag your piece onto the pizza. |
| 5.1 | Now put your five quarters back into pizzas. Drag them onto the plates. |
| 5.2 | One whole pizza, and one quarter more. Five over four is more than one whole! |
| 6.1 | Your turn. Choose seven quarters of a pizza. Tap the pieces. |
| 6.2 | Seven quarters. How many whole pizzas is that? Drag them into pizzas. |
| 9.2 | Each piece is one sixth of a pizza. How much pizza is there? |
| 9.3 | Can nine over four of a pizza be real? |
