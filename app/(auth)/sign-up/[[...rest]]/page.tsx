import { SignUp } from "@clerk/nextjs";

const clerkAppearance = {
  variables: {
    colorBackground: "#000000",
    colorText: "#ffffff",
    colorInputBackground: "#111111",
    colorInputText: "#ffffff",
  },
};

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black">
      <SignUp routing="path" path="/sign-up" appearance={clerkAppearance} />
    </main>
  );
}
