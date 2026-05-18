import { SignIn } from "@clerk/nextjs";

const clerkAppearance = {
  variables: {
    colorBackground: "#000000",
    colorText: "#ffffff",
    colorInputBackground: "#111111",
    colorInputText: "#ffffff",
  },
};

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black">
      <SignIn routing="path" path="/sign-in" appearance={clerkAppearance} />
    </main>
  );
}
