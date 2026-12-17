import { db, usersTable } from "@workspace/db";
import { count, eq } from "drizzle-orm";

export function adminEmailMatches(email: string): boolean {
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  return !!adminEmail && email.toLowerCase().trim() === adminEmail;
}

/**
 * Grant admin to the ADMIN_EMAIL account while the site has no admin yet.
 * (Previously this also required an empty database, so a site with other users could never get an admin.)
 */
export async function shouldBootstrapAdmin(email: string): Promise<boolean> {
  if (!adminEmailMatches(email)) return false;
  const [{ total }] = await db
    .select({ total: count() })
    .from(usersTable)
    .where(eq(usersTable.isAdmin, true));
  return Number(total) === 0;
}
