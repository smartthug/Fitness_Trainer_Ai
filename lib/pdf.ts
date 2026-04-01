import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { GeneratedSessionPlan } from "@/types/fitness";
import { formatPlanText, humanizeGoal } from "@/lib/plan-format";

function wrapText(text: string, maxChars = 95) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    if (`${current} ${word}`.trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  });

  if (current) lines.push(current);
  return lines;
}

export async function generatePlanPdf(plan: GeneratedSessionPlan) {
  const formatted = formatPlanText(plan.plan);
  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595, 842]);
  const { width, height } = page.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(0.98, 1, 0.98) });

  let cursorY = height - 56;

  page.drawText("Your 30-Day Transformation Plan", {
    x: 44,
    y: cursorY,
    size: 22,
    font: bold,
    color: rgb(0.08, 0.47, 0.2),
  });

  cursorY -= 34;
  const summaryLines = [
    `Name: ${plan.name}`,
    `Height / Weight: ${plan.height} cm / ${plan.weight} kg`,
    `BMI: ${plan.bmi}`,
    `Goal: ${humanizeGoal(plan.goal)}`,
    `Workout Type: ${plan.workoutType} (${plan.level})`,
    `Days per week: ${plan.daysPerWeek}`,
  ];

  summaryLines.forEach((line) => {
    page.drawText(line, { x: 44, y: cursorY, size: 12, font, color: rgb(0.07, 0.09, 0.1) });
    cursorY -= 18;
  });

  cursorY -= 8;
  page.drawText(formatted.title, {
    x: 44,
    y: cursorY,
    size: 15,
    font: bold,
    color: rgb(0.07, 0.09, 0.1),
  });
  cursorY -= 22;

  const drawLine = (text: string, isHeading = false) => {
    if (cursorY < 90) {
      page = pdfDoc.addPage([595, 842]);
      cursorY = height - 54;
    }

    page.drawText(text, {
      x: isHeading ? 44 : 56,
      y: cursorY,
      size: isHeading ? 12 : 10.5,
      font: isHeading ? bold : font,
      color: rgb(0.15, 0.17, 0.2),
    });
    cursorY -= isHeading ? 16 : 13;
  };

  formatted.intro.forEach((line) => {
    wrapText(line, 90).forEach((wrapped) => drawLine(wrapped));
  });

  formatted.sections.forEach((section) => {
    drawLine(section.title, true);
    section.paragraphs.forEach((line) => {
      wrapText(line, 86).forEach((wrapped) => drawLine(wrapped));
    });
    section.bullets.forEach((bullet) => {
      wrapText(`• ${bullet}`, 86).forEach((wrapped) => drawLine(wrapped));
    });
    cursorY -= 4;
  });

  const tipsAnchor = Math.max(70, cursorY - 4);

  page.drawText("Tips", {
    x: 44,
    y: tipsAnchor,
    size: 14,
    font: bold,
    color: rgb(0.08, 0.47, 0.2),
  });

  let tipsY = Math.max(50, tipsAnchor - 18);
  for (const tip of [
    "Drink water consistently throughout the day.",
    "Sleep 7-8 hours to recover properly.",
    "Stay consistent and track your weekly progress.",
  ]) {
    page.drawText(`• ${tip}`, {
      x: 56,
      y: tipsY,
      size: 11,
      font,
      color: rgb(0.15, 0.17, 0.2),
    });
    tipsY -= 14;
  }

  const bytes = await pdfDoc.save();
  const safeBytes = new Uint8Array(bytes.length);
  safeBytes.set(bytes);
  const blob = new Blob([safeBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${plan.name.replace(/\s+/g, "-").toLowerCase()}-plan.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
