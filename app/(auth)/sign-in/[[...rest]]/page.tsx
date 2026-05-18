import { SignIn } from "@clerk/nextjs";
import { clerkAppearance } from "@/lib/clerk-appearance";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black">
      <SignIn routing="path" path="/sign-in" appearance={clerkAppearance} />
    </main>
  );
}
