import { getSessionFromCookie } from "@/lib/auth";
import LandingClient from "@/components/LandingClient";

/**
 * Landing page (/)
 * Checks session cookie on the server so CTAs seamlessly link to /scan
 * for signed-in users or /register for new visitors.
 */
export default async function HomePage() {
  const user = await getSessionFromCookie();
  return <LandingClient isLoggedIn={Boolean(user)} />;
}
