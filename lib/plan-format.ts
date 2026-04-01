export type PlanSection = {
  title: string;
  bullets: string[];
  paragraphs: string[];
};

export type FormattedPlan = {
  title: string;
  intro: string[];
  sections: PlanSection[];
};

function cleanLine(input: string) {
  return input
    .replace(/^\s*#+\s*/, "")
    .replace(/^\s*[-*]\s+/, "")
    .replace(/^\s*\d+\.\s+/, "")
    .replace(/\*\*/g, "")
    .replace(/\t/g, " ")
    .trim();
}

function isHeading(raw: string) {
  return /^#{1,4}\s+/.test(raw) || /^\*\*[^*]+\*\*:?\s*$/.test(raw);
}

function headingFromRaw(raw: string) {
  return cleanLine(raw).replace(/:$/, "");
}

export function formatPlanText(rawPlan: string): FormattedPlan {
  const lines = rawPlan
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);

  const sections: PlanSection[] = [];
  const intro: string[] = [];
  let title = "Your 30-Day AI Plan";
  let current: PlanSection | null = null;

  lines.forEach((rawLine) => {
    const line = rawLine.trim();

    if (!line) return;

    if (isHeading(line)) {
      const heading = headingFromRaw(line);

      if (/30-day|workout plan/i.test(heading)) {
        title = heading;
      } else {
        current = { title: heading, bullets: [], paragraphs: [] };
        sections.push(current);
      }
      return;
    }

    const cleaned = cleanLine(line);
    if (!cleaned) return;

    const isBullet =
      /^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line) || /^\s*\+\s+/.test(line);

    if (!current) {
      intro.push(cleaned);
      return;
    }

    if (isBullet) {
      current.bullets.push(cleaned);
    } else {
      current.paragraphs.push(cleaned);
    }
  });

  return { title, intro, sections };
}

export function humanizeGoal(goal: string) {
  return goal
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
