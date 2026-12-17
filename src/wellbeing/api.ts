import { API_ROUTES } from "../routes/ApiRoute";
import { getToken } from "../operations/authService";
import type {
  Activity,
  Context,
  Entry,
  Guide,
  Options,
  Reminder,
  Target,
  VideoItem,
} from "./model";
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
let requestId = 0;
export async function request<T>(
  url: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const token = await getToken();
  const logPrefix = `[wellbeing api #${++requestId}] ${method} ${url}`;
  const startedAt = Date.now();
  console.log(`${logPrefix} Request`, {
    authenticated: Boolean(token),
    hasBody: body !== undefined,
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    console.log(`${logPrefix} Response`, {
      status: response.status,
      ok: response.ok,
      durationMs: Date.now() - startedAt,
    });
    if (!response.ok)
      throw new ApiError(
        response.status,
        response.status === 401
          ? "Please sign in again to continue."
          : response.status === 404
            ? "This item is no longer available."
            : "Unable to complete this request. Please try again.",
      );
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  } catch (error) {
    console.error(`${logPrefix} Failed`, {
      error,
      timedOut: controller.signal.aborted,
      durationMs: Date.now() - startedAt,
    });
    if (error instanceof ApiError) throw error;
    throw new Error("Unable to connect. Check your connection and try again.");
  } finally {
    clearTimeout(timeout);
  }
}
function query(
  url: string,
  values: Record<string, string | number | undefined>,
) {
  const params = Object.entries(values)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`);
  return url + (params.length ? "?" + params.join("&") : "");
}
export const api = {
  options: () => request<Options>(API_ROUTES.WELLBEING_OPTIONS),
  videos: (helpNeed?: string) =>
    request<VideoItem[]>(query(API_ROUTES.SKILL_VIDEOS(), { helpNeed })),
  activities: (helpNeed?: string) =>
    request<Activity[]>(
      query(API_ROUTES.SimpleActivities, {
        helpNeed,
        typeId: helpNeed ? undefined : 0,
      }),
    ),
  guides: (helpNeed?: string, writingOptionId?: number | null) =>
    request<Guide[]>(
      query(API_ROUTES.WRITING_GUIDES, {
        helpNeed,
        writingOptionId: writingOptionId ?? undefined,
      }),
    ),
  entries: () => request<Entry[]>(API_ROUTES.List_EXPERIENCE),
  entry: (id: number) => request<Entry>(API_ROUTES.EXPERIENCE(id)),
  saveEntry: async (
    message: string,
    context: Context,
    id?: number,
  ): Promise<number> => {
    if (id) {
      await request(API_ROUTES.EXPERIENCE(id), "PUT", { ...context, message });
      return id;
    }
    return request<number>(API_ROUTES.ADD_EXPERIENCE, "POST", {
      ...context,
      message,
    });
  },
  DeleteEntry: async (id: number) => {
    const result = await request(API_ROUTES.Remove_EXPERIENCE(id), "DELETE");
    console.log("DeleteEntry return:", result);
    return result;
  },
  reminders: () =>
    request<Reminder[]>(API_ROUTES.UserCalendarActivities, "POST"),
  addReminder: (target: Target, scTime: string, notificationId: string) =>
    request<number>(API_ROUTES.SaveCalendarAct, "POST", {
      ...target,
      scTime,
      notificationId,
    }),
  notification: (id: number, notifyId: string) =>
    request(API_ROUTES.AddCalendarNotify, "PUT", { id, notifyId }),
};
