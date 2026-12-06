/** Project metadata from the Holy Graph's `project_data.json` payload. */

export interface GraphProject {
  slug: string;
  name?: string;
  kind?: string;
  state?: string;
  final_mark?: number | null;
  difficulty?: number;
  duration?: string;
  description?: string;
  rules?: string;
}

/** Maps captured from the page's own request, keyed by `cursus:campus`. */
const captured = new Map<string, Map<string, GraphProject>>();
const inflight = new Map<string, Promise<Map<string, GraphProject>>>();
const waiters = new Map<string, Set<(projects: Map<string, GraphProject>) => void>>();

function buildProjectMap(raw: unknown): Map<string, GraphProject> {
  const projects = new Map<string, GraphProject>();
  if (!raw || typeof raw !== "object") return projects;
  for (const project of Object.values(raw as Record<string, GraphProject>)) {
    if (project && typeof project.slug === "string") {
      projects.set(project.slug, project);
    }
  }
  return projects;
}

function storeCaptured(key: string, raw: unknown): void {
  const projects = buildProjectMap(raw);
  if (projects.size === 0) return;
  captured.set(key, projects);
  const listeners = waiters.get(key);
  if (!listeners) return;
  waiters.delete(key);
  for (const resolve of listeners) resolve(projects);
}

function waitForCaptured(
  key: string,
  timeoutMs: number,
): Promise<Map<string, GraphProject> | null> {
  const existing = findCaptured(key);
  if (existing) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let done = false;
    const listeners = waiters.get(key) ?? new Set();
    waiters.set(key, listeners);

    const cleanup = () => {
      listeners.delete(onProjects);
      if (listeners.size === 0) waiters.delete(key);
    };
    const finish = (projects: Map<string, GraphProject> | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      cleanup();
      resolve(projects);
    };
    const onProjects = (projects: Map<string, GraphProject>) => finish(projects);
    const timer = setTimeout(() => finish(null), timeoutMs);
    listeners.add(onProjects);

    // The page fetched the data before this module loaded: ask the hook to
    // replay whatever it captured.
    document.dispatchEvent(new CustomEvent("42_GRAPH_PROJECT_DATA_REQUEST"));
  });
}

// The page's graph fetch may happen before the projects feature chunk loads,
// so the hook keeps the last payloads and replays them on request.
document.addEventListener("42_GRAPH_PROJECT_DATA", (event) => {
  try {
    const payload = JSON.parse((event as CustomEvent).detail as string) as {
      key?: string;
      data?: unknown;
    };
    if (payload?.key && payload.data) storeCaptured(payload.key, payload.data);
  } catch {
    /* malformed payload */
  }
});

/** The cursus/campus the graph is currently showing. */
function graphKey(): string {
  const cursus =
    (document.getElementById("graph_cursus") as HTMLSelectElement | null)
      ?.value ?? "";
  const campus =
    (document.getElementById("graph_campus") as HTMLInputElement | null)
      ?.value ?? "";
  return `${cursus || "21"}:${campus}`;
}

/** Exact key first, then a campus-less capture for the same cursus. */
function findCaptured(key: string): Map<string, GraphProject> | undefined {
  const exact = captured.get(key);
  if (exact) return exact;
  const cursus = key.split(":")[0];
  return captured.get(`${cursus}:`);
}

/**
 * Returns the graph's project map. Prefers the payload the page already
 * requested; only falls back to a same-origin fetch when the hook missed it.
 */
export async function getGraphProjects(): Promise<Map<string, GraphProject>> {
  const key = graphKey();
  const cached = findCaptured(key);
  if (cached) return cached;

  const pending = inflight.get(key);
  if (pending) return pending;

  const promise = (async () => {
    const fromPage = await waitForCaptured(key, 500);
    if (fromPage) return fromPage;

    try {
      const [cursus, campus] = key.split(":");
      const params = new URLSearchParams({ cursus_id: cursus });
      if (campus) params.set("campus_id", campus);
      const res = await fetch(`/project_data.json?${params}`, {
        credentials: "include",
      });
      if (!res.ok) return new Map<string, GraphProject>();

      const projects = buildProjectMap(await res.json());
      if (projects.size > 0) captured.set(key, projects);
      return projects;
    } catch {
      return new Map<string, GraphProject>();
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return promise;
}
