import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeFileSync, mkdirSync } from "node:fs";
import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
} from "docx";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputDir = join(__dirname, "..", "public");

mkdirSync(outputDir, { recursive: true });

const makeHeading = (text, level = HeadingLevel.HEADING_2) =>
  new Paragraph({
    text,
    heading: level,
    spacing: { before: 240, after: 120 },
  });

const makeParagraph = (text) =>
  new Paragraph({
    children: [
      new TextRun({
        text,
        size: 22,
        font: "Calibri",
      }),
    ],
    spacing: { after: 180 },
  });

const makeBullet = (text) =>
  new Paragraph({
    text,
    bullet: { level: 0 },
    spacing: { after: 120 },
  });

const weeklyRoutineTable = new Table({
  rows: [
    new TableRow({
      children: [
        new TableCell({ children: [makeParagraph("Time")], shading: { fill: "E2E8F0" } }),
        new TableCell({ children: [makeParagraph("Focus")], shading: { fill: "E2E8F0" } }),
        new TableCell({ children: [makeParagraph("Notes")], shading: { fill: "E2E8F0" } }),
      ],
    }),
    ...[
      ["06:30", "Morning primer", "Hydrate, light mobility, set intention"],
      ["12:30", "Midday movement", "Walk, posture reset, nutrition check"],
      ["18:30", "Training block", "Primary workout focus (strength/cardio)"],
      ["21:30", "Recovery wind-down", "Journal wins, breathwork, lights out"],
    ].map(
      ([time, focus, notes]) =>
        new TableRow({
          children: [
            new TableCell({ children: [makeParagraph(time)] }),
            new TableCell({ children: [makeParagraph(focus)] }),
            new TableCell({ children: [makeParagraph(notes)] }),
          ],
        }),
    ),
  ],
  width: { size: 100, type: "pct" },
});

const document = new Document({
  sections: [
    {
      properties: {},
      children: [
        new Paragraph({
          text: "Daily Flow Fitness Tracker",
          heading: HeadingLevel.TITLE,
          spacing: { after: 320 },
          alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
          text: "A five-page digital workspace designed to align training, nutrition, recovery, and planning.",
          spacing: { after: 320 },
          alignment: AlignmentType.CENTER,
        }),
        makeParagraph(
          "Use this editable template alongside the web app to outline your training intentions and keep a living record of routines. Each section mirrors the app experience for easy weekly reviews.",
        ),
        makeHeading("Page 1 - Dashboard"),
        makeParagraph(
          "Summarize your day with quick metrics covering workouts, recovery, and nutrition so you always know what needs attention next.",
        ),
        makeBullet("Log the date, a quick win, and your key focus for the day."),
        makeBullet("Review hydration, sleep, and energy to judge whether to push or dial back."),
        makeBullet("Highlight one habit and one goal that deserves focus today."),
        makeHeading("Page 2 - Workouts"),
        makeParagraph(
          "Plan and reflect on training sessions. Track the modality, intensity, and insights you want to remember for future cycles.",
        ),
        makeBullet("Outline your primary session, including warm-up, main set, finisher, and cooldown."),
        makeBullet("Record intensity (Low / Moderate / High) and duration to identify load patterns."),
        makeBullet("Capture key notes: pacing cues, technical breakthroughs, or adjustments needed."),
        makeHeading("Page 3 - Nutrition"),
        makeParagraph(
          "Map out meals and macros for the day. Pair pre- and post-workout strategies with hydration checkpoints to support recovery.",
        ),
        makeBullet("List each meal with calories and macro breakdowns."),
        makeBullet("Call out supportive snacks or supplements aligned with session goals."),
        makeBullet("Reflect on how your fueling impacted energy and recovery."),
        makeHeading("Page 4 - Progress"),
        makeParagraph(
          "Review weekly and bi-weekly metrics to ensure you are trending toward event dates or long-term goals.",
        ),
        makeBullet("Track training load totals and rest day spacing."),
        makeBullet("Note PRs, pace improvements, or form milestones."),
        makeBullet("Record recovery highlights: best sleep night, hydration streaks, energy trends."),
        makeHeading("Page 5 - Planner"),
        makeParagraph(
          "Design intentional routines with habits, key goals, and recovery check-ins that support your upcoming training blocks.",
        ),
        makeBullet("Set habit frequency targets and mark completions for each day of the week."),
        makeBullet("Outline priority goals with target dates and checkpoints."),
        makeBullet("Capture daily readiness: sleep, water, mood, and gratitude notes."),
        makeHeading("Sample Daily Rhythm", HeadingLevel.HEADING_3),
        weeklyRoutineTable,
        makeHeading("Reflection Prompts", HeadingLevel.HEADING_3),
        makeBullet("What felt strong today and why?"),
        makeBullet("Where did energy dip, and what can you adjust tomorrow?"),
        makeBullet("Which habit or goal unlocks the biggest impact this week?"),
      ],
    },
  ],
});

const buffer = await Packer.toBuffer(document);
const outputPath = join(outputDir, "daily-flow-fitness-tracker.docx");
writeFileSync(outputPath, buffer);

console.log(`Generated Word document at ${outputPath}`);
