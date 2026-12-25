import { currentUser } from "@clerk/nextjs/server";
/** The initial community owner is the Clerk user named exactly `administrator`. */
export async function isAdministrator() {
  const user = await currentUser();
  return user?.username?.toLowerCase() === "administrator";
}
