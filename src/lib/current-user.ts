import { DEMO_USER_EMAIL } from "./demo-user";

export type CurrentUserLookup = { id: string } | { email: string };

export function getCurrentUserLookup(request: Request): CurrentUserLookup {
  const userId = request.headers.get("x-user-id")?.trim();

  if (userId) {
    return { id: userId };
  }

  return { email: DEMO_USER_EMAIL };
}
