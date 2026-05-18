import { currentUser } from "@clerk/nextjs/server";
import { getUserEmail } from "@/lib/get-user-email";
import { SignOutButton } from "./components/sign-out-button";

export default async function HomePage() {
  const user = await currentUser();
  const email = user ? getUserEmail(user) : undefined;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-black px-6 text-white">
      <h1 className="text-3xl font-semibold tracking-tight">
        Welcome to KONSTRUKT
      </h1>
      {email ? <p className="text-sm text-zinc-400">{email}</p> : null}
      <SignOutButton />
    </main>
  );
}
