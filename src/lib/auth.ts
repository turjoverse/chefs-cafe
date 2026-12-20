import type { StaffRole } from "@/types";

/** Where each role lands after signing in. */
export function homeForRole(role: StaffRole): string {
  return role === "admin" ? "/admin" : "/staff";
}

/** Routes each role may open. Admins can also open the staff queue. */
export function canAccessPath(role: StaffRole, path: string): boolean {
  if (path === "/staff" || path.startsWith("/staff/")) return true;
  if (path === "/admin" || path.startsWith("/admin/")) return role === "admin";
  return false;
}

/**
 * Resolve the post-login destination. Only internal portal paths are honoured
 * (prevents open redirects); anything else falls back to the role's home.
 */
export function resolveNextPath(
  next: string | null | undefined,
  role: StaffRole
): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    if (canAccessPath(role, next)) return next;
  }
  return homeForRole(role);
}
