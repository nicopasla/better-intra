import { getConfig } from "../../../config.ts";
import {
  getCampusLocation,
  isDarkAtCampus,
  type CampusLocation,
} from "./campus-coords.ts";

/**
 * Sunrise/sunset resolution for the "schedule" theme mode. Kept in its own
 * module so suncalc (and the campus lookup) stay out of the boot path: it is
 * only imported when the user actually schedules the theme.
 */
export async function currentScheduledMode(): Promise<"dark" | "light"> {
  const campusId = await getConfig("CLUSTERS_CAMPUS");
  const location: CampusLocation | null = await getCampusLocation(campusId);
  const timezone = location?.timezone ?? "Europe/Paris";
  return isDarkAtCampus(location, timezone) ? "dark" : "light";
}
