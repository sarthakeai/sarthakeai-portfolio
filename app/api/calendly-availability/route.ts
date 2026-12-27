import { env } from "cloudflare:workers";
import { countSlotsForLocalToday, resolveValidTimeZone } from "../../calendly-day.mjs";

const CALENDLY_API_BASE = "https://api.calendly.com";
const CALENDLY_SCHEDULING_URL = "https://calendly.com/sarthakeai/30min";
const CACHE_TTL_MS = 60 * 1000;
const MIN_REFRESH_INTERVAL_MS = 10_000;
const AVAILABILITY_LOOKAHEAD_MS = 48 * 60 * 60 * 1000;

type CalendlyUserResponse = {
  resource?: { uri?: string };
};

type CalendlyEventType = {
  active?: boolean;
  name?: string;
  scheduling_url?: string;
  slug?: string;
  uri?: string;
};

type CalendlyEventTypesResponse = {
  collection?: CalendlyEventType[];
};

type CalendlyAvailableTimesResponse = {
  collection?: Array<{ start_time?: string; status?: string }>;
};

type AvailabilityCache = {
  startTimes: string[];
  expiresAt: number;
};

let availabilityCache: AvailabilityCache | null = null;
let cachedEventTypeUri: string | null = null;
let lastAvailabilityAttempt = -Infinity;

function getServerEnvironment(name: "CALENDLY_ACCESS_TOKEN" | "CALENDLY_EVENT_TYPE_URI") {
  const value = env[name];
  return typeof value === "string" ? value.trim() : undefined;
}

async function calendlyGet<T>(path: string, token: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${CALENDLY_API_BASE}${path}`, {
    method: "GET",
    signal,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Calendly ${path.split("?")[0]} returned ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function normalizeSchedulingUrl(value: string | undefined) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}`.toLowerCase();
  } catch {
    return value.replace(/\/+$/, "").toLowerCase();
  }
}

async function resolveEventTypeUri(token: string, signal: AbortSignal) {
  const configuredUri = getServerEnvironment("CALENDLY_EVENT_TYPE_URI");
  if (configuredUri) return configuredUri;
  if (cachedEventTypeUri) return cachedEventTypeUri;

  const user = await calendlyGet<CalendlyUserResponse>("/users/me", token, signal);
  const userUri = user.resource?.uri;
  if (!userUri) throw new Error("Calendly current user did not include a URI");

  const query = new URLSearchParams({ user: userUri, active: "true", count: "100" });
  const eventTypes = await calendlyGet<CalendlyEventTypesResponse>(`/event_types?${query}`, token, signal);
  const targetUrl = normalizeSchedulingUrl(CALENDLY_SCHEDULING_URL);
  const activeEventTypes = eventTypes.collection?.filter((eventType) => eventType.active !== false) ?? [];
  const match = activeEventTypes.find((eventType) => normalizeSchedulingUrl(eventType.scheduling_url) === targetUrl)
    ?? activeEventTypes.find((eventType) => eventType.slug === "30min");

  if (!match?.uri) {
    throw new Error("Calendly 30-minute event type could not be resolved");
  }

  cachedEventTypeUri = match.uri;
  return match.uri;
}

async function requestAvailableStartTimes(token: string) {
  // One deadline for the entire cold lookup, below the client's 10s budget.
  const signal = AbortSignal.timeout(8_000);
  const eventTypeUri = await resolveEventTypeUri(token, signal);
  const startTime = new Date(Date.now() + 5_000);
  const endTime = new Date(startTime.getTime() + AVAILABILITY_LOOKAHEAD_MS);
  const query = new URLSearchParams({
    event_type: eventTypeUri,
    start_time: startTime.toISOString(),
    end_time: endTime.toISOString(),
  });
  const availableTimes = await calendlyGet<CalendlyAvailableTimesResponse>(`/event_type_available_times?${query}`, token, signal);
  if (!Array.isArray(availableTimes.collection)) {
    throw new Error("Calendly availability response did not include a collection");
  }
  return availableTimes.collection
    .map((slot) => slot.start_time)
    .filter((startTime): startTime is string => typeof startTime === "string");
}

async function getAvailableStartTimes(token: string, forceRefresh: boolean) {
  const now = Date.now();
  // Refresh is a public hint, not permission to bypass upstream protection.
  const recentlyRequested = now - lastAvailabilityAttempt < MIN_REFRESH_INTERVAL_MS;
  if (availabilityCache && availabilityCache.expiresAt > now && (!forceRefresh || recentlyRequested)) {
    return availabilityCache.startTimes;
  }
  if (recentlyRequested) throw new Error("Calendly availability retry cooldown");

  lastAvailabilityAttempt = now;
  // Cache resolved data only. A pending fetch belongs to its Worker request;
  // sharing it globally can strand later visitors after that request is canceled.
  const startTimes = await requestAvailableStartTimes(token);
  availabilityCache = { startTimes, expiresAt: Date.now() + CACHE_TTL_MS };
  return startTimes;
}

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const timeZone = resolveValidTimeZone(requestUrl.searchParams.get("timeZone"));
  if (!timeZone) {
    return Response.json(
      { availableSlots: null },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const token = getServerEnvironment("CALENDLY_ACCESS_TOKEN");
  if (!token) {
    console.error("[calendly-availability] CALENDLY_ACCESS_TOKEN is not configured");
    return Response.json(
      { availableSlots: null },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const forceRefresh = requestUrl.searchParams.get("refresh") === "1";

  try {
    const startTimes = await getAvailableStartTimes(token, forceRefresh);
    const availableSlots = countSlotsForLocalToday(startTimes, timeZone);
    return Response.json(
      { availableSlots },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Calendly availability error";
    console.error(`[calendly-availability] ${message}`);
    return Response.json(
      { availableSlots: null },
      { status: message.includes("retry cooldown") ? 503 : 502,
        headers: { "Cache-Control": "private, no-store", "Retry-After": "10" } },
    );
  }
}
