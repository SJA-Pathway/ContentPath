// Deterministic blog outline from a topic, an audience and key points. This is
// the baseline the AI-assisted generator builds on: a human editor always
// writes (or approves) the final prose.

const title = (s) => s.trim().replace(/\s+/g, " ").replace(/^./, (c) => c.toUpperCase());

/**
 * @param {{topic: string, audience?: string, points?: string[] | string, goal?: string}} brief
 * @returns {{title: string, sections: {heading: string, notes: string[]}[]}}
 */
export function buildOutline({ topic, audience = "readers", points = [], goal = "" }) {
  if (!topic || !topic.trim()) throw new Error("A topic is required");
  const seenPoints = new Set();
  const list = (Array.isArray(points) ? points : String(points).split("\n"))
    .map((point) => point.trim())
    .filter(Boolean)
    .filter((point) => {
      const key = point.normalize("NFC").replace(/\s+/g, " ").toLowerCase();
      if (seenPoints.has(key)) return false;
      seenPoints.add(key);
      return true;
    });
  const who = audience.trim() || "readers";
  const sections = [
    {
      heading: "Introduction",
      notes: [`Open with the problem ${who} face around ${topic.trim().toLowerCase()}.`, "State what the reader will be able to do by the end."],
    },
    ...list.map((p, i) => ({
      heading: title(p),
      notes: [
        `Explain why this matters to ${who}.`,
        i === 0 ? "Give one concrete, fictional example." : "Link back to the previous section in one sentence.",
      ],
    })),
    {
      heading: list.length ? "Putting it together" : "The main idea",
      notes: list.length ? ["Summarise the points as a short checklist.", "Name the most common mistake and how to avoid it."] : ["Add at least two key points to get a fuller outline."],
    },
    {
      heading: "Next steps",
      notes: [goal.trim() ? `Close with the call to action: ${goal.trim()}.` : "Close with one clear call to action.", "Point to a related doc or post."],
    },
  ];
  return { title: title(topic), sections };
}

/** Outline as Markdown: one ## heading per section with editor notes as bullets. */
export function outlineToMarkdown(outline) {
  return outline.sections.map((s) => `## ${s.heading}\n\n${s.notes.map((n) => `- ${n}`).join("\n")}`).join("\n\n");
}

/** A fictional sample brief, used by the live demo and the tests. */
export const SAMPLE_BRIEF = {
  topic: "Writing runbooks people actually use",
  audience: "on-call engineers",
  points: ["Start with the symptom, not the system", "One action per step", "Link the dashboard you will need", "Say when to escalate"],
  goal: "copy the runbook template and fill it in for one alert this week",
};
