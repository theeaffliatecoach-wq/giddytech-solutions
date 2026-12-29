import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export async function requireDashboardAdmin() {
  const user = await currentUser();
  const primaryEmail = user?.emailAddresses.find(
    (email) => email.id === user.primaryEmailAddressId
  )?.emailAddress;
  const allowedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!user || !primaryEmail || !allowedEmail || primaryEmail.toLowerCase() !== allowedEmail) {
    redirect("/sign-in");
  }

  return user;
}
