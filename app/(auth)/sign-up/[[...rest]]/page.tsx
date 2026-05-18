import { SignUp } from "@clerk/nextjs";
import { clerkAppearance } from "@/lib/clerk-appearance";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black">
      <SignUp routing="path" path="/sign-up" appearance={clerkAppearance} />
    </main>
  );
}
