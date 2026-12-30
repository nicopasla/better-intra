/** 42 School Badges derived from a user's validated projects (same definitions
 * as the PWA's library). */
export const SCHOOL_BADGES_REPO_URL =
  "https://github.com/SaraFreitas-dev/42_School_Badges";

const RAW_BASE =
  "https://raw.githubusercontent.com/SaraFreitas-dev/42_School_Badges/main/Badges";

export type SchoolBadgeTier = "project" | "bonus" | "exam";

export interface SchoolBadge {
  id: string;
  label: string;
  milestone: number;
  tier: SchoolBadgeTier;
  url: string;
  completedAt: number;
}

export interface SchoolBadgeProject {
  name: string;
  slug: string | null;
  finalMark: number | null;
  validated: boolean;
  markedAt: string | null;
}

interface SchoolBadgeDef {
  id: string;
  label: string;
  milestone: number;
  file: string;
  bonus?: boolean;
  kind?: "exam";
  aliases: string[];
}

const BADGES: SchoolBadgeDef[] = [
  { id: "libft", label: "Libft", milestone: 0, file: "libft", aliases: ["libft"] },
  { id: "get_next_line", label: "Get Next Line", milestone: 1, file: "get_next_line", bonus: true, aliases: ["get_next_line"] },
  { id: "push_swap", label: "Push Swap", milestone: 1, file: "push_swap", bonus: true, aliases: ["push_swap"] },
  { id: "ft_printf", label: "ft_printf", milestone: 1, file: "ft_printf", bonus: true, aliases: ["ft_printf"] },
  { id: "born2beroot", label: "Born2beroot", milestone: 2, file: "born2beroot", bonus: true, aliases: ["born2beroot"] },
  { id: "a_maze_ing", label: "A-Maze-ing", milestone: 2, file: "a-maze-ing", bonus: true, aliases: ["a_maze_ing"] },
  {
    id: "python_modules",
    label: "Python Modules 00–10",
    milestone: 2,
    file: "python_modules",
    aliases: [
      "python_modules",
      ...Array.from({ length: 11 }, (_, i) => `python_module_${String(i).padStart(2, "0")}`),
    ],
  },
  { id: "exam_rank_02", label: "Exam Rank 02", milestone: 2, file: "exam_rank_02", kind: "exam", aliases: ["exam_rank_02"] },
  { id: "call_me_maybe", label: "Call Me Maybe", milestone: 3, file: "call_me_maybe", bonus: true, aliases: ["call_me_maybe"] },
  { id: "fly_in", label: "Fly-In", milestone: 3, file: "fly-in", bonus: true, aliases: ["fly_in"] },
  { id: "codexion", label: "Codexion", milestone: 3, file: "codexion", aliases: ["codexion"] },
  { id: "exam_rank_03", label: "Exam Rank 03", milestone: 3, file: "exam_rank_03", kind: "exam", aliases: ["exam_rank_03"] },
  { id: "netpractice", label: "NetPractice", milestone: 4, file: "netpractice", aliases: ["netpractice"] },
  { id: "pacman", label: "Pacman", milestone: 4, file: "pacman", aliases: ["pacman"] },
  { id: "rag_against_the_machine", label: "RAG Against the Machine", milestone: 4, file: "rag_against_the_machine", bonus: true, aliases: ["rag_against_the_machine"] },
  { id: "exam_rank_04", label: "Exam Rank 04", milestone: 4, file: "exam_rank_04", kind: "exam", aliases: ["exam_rank_04"] },
  { id: "agent_smith", label: "Agent Smith", milestone: 5, file: "agent_smith", aliases: ["agent_smith"] },
  { id: "inception", label: "Inception", milestone: 5, file: "inception", bonus: true, aliases: ["inception"] },
  { id: "the_answer_protocol", label: "The Answer Protocol", milestone: 5, file: "the_answer_protocol", aliases: ["the_answer_protocol"] },
  { id: "treenity", label: "Treenity", milestone: 5, file: "treenity", aliases: ["treenity"] },
  { id: "exam_rank_05", label: "Exam Rank 05", milestone: 5, file: "exam_rank_05", kind: "exam", aliases: ["exam_rank_05"] },
  { id: "ft_resume", label: "ft_resume", milestone: 6, file: "ft_resume", aliases: ["ft_resume"] },
  { id: "ft_transcendence", label: "ft_transcendence", milestone: 6, file: "ft_transcendence", bonus: true, aliases: ["ft_transcendence"] },
  { id: "exam_rank_06", label: "Exam Rank 06", milestone: 6, file: "exam_rank_06", kind: "exam", aliases: ["exam_rank_06"] },
];

/** Total collectible badges: each definition plus its bonus variant when one
 * exists. */
export const SCHOOL_BADGE_TOTAL = BADGES.reduce(
  (total, def) => total + (def.bonus ? 2 : 1),
  0,
);

function canonical(value: string | null | undefined): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function matches(def: SchoolBadgeDef, keys: string[]): boolean {
  return keys.some((key) =>
    def.aliases.some((alias) => key === alias || key.endsWith(`_${alias}`)),
  );
}

function rawSvgUrl(milestone: number, file: string): string {
  return `${RAW_BASE}/Milestone_${milestone}/svg/${file}.svg`;
}

export function earnedSchoolBadges(projects: SchoolBadgeProject[]): SchoolBadge[] {
  const validated = projects.filter((p) => p.validated === true);
  const earned: SchoolBadge[] = [];

  for (const def of BADGES) {
    const matched = validated.filter((p) => {
      const keys = [canonical(p.slug), canonical(p.name)].filter(Boolean);
      return matches(def, keys);
    });
    if (matched.length === 0) continue;

    const marks = matched
      .map((p) => p.finalMark)
      .filter(
        (mark): mark is number =>
          typeof mark === "number" && Number.isFinite(mark),
      );
    const hasBonus = Boolean(def.bonus && marks.some((mark) => mark > 100));
    const file = hasBonus ? `${def.file}-bonus` : def.file;
    const completedAt = Math.max(
      0,
      ...matched.map((p) => {
        const ts = Date.parse(p.markedAt ?? "");
        return Number.isFinite(ts) ? ts : 0;
      }),
    );
    earned.push({
      id: def.id,
      label: def.label,
      milestone: def.milestone,
      tier: def.kind === "exam" ? "exam" : hasBonus ? "bonus" : "project",
      url: rawSvgUrl(def.milestone, file),
      completedAt,
    });
  }

  return earned.sort(
    (a, b) => b.completedAt - a.completedAt || a.milestone - b.milestone,
  );
}
