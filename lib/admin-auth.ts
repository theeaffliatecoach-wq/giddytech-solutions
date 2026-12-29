import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

/** Server-side allowlist check. Call from every protected data operation. */
export async function assertDashboardAdmin() {
  const user = await currentUser();
  const primaryEmail = user?.emailAddresses.find(
    (email) => email.id === user.primaryEmailAddressId
  )?.emailAddress;
  const allowedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!user || !primaryEmail || !allowedEmail || primaryEmail.toLowerCase() !== allowedEmail) {
    throw new Error("FORBIDDEN: administrator access required");
  }
  return user;
}

export async function requireDashboardAdmin() {
  try {
    return await assertDashboardAdmin();
  } catch {
    redirect("/sign-in");
  }
}
