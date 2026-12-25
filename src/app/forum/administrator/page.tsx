import { auth } from "@clerk/nextjs/server";
import { isAdministrator } from "@/lib/admin";
import { ForumNav } from "../_components/forum-nav";
import { FlairManager } from "./flair-manager";

export const instant = false;
export default async function AdministratorPage() {
  const session = await auth();
  if (!session.userId) session.redirectToSignIn({ returnBackUrl: "/forum/administrator" });
  const admin = await isAdministrator();
  return <><ForumNav/><main className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-bold">Administrator</h1>{admin ? <><p className="mt-3 rounded-lg border border-indigo-400/20 bg-indigo-400/10 p-4 text-indigo-200">You have administrator access. You can moderate posts and comments across the forum.</p><FlairManager/></> : <p className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/10 p-4 text-amber-100">This account does not have administrator access.</p>}</main></>;
}
