import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <SignIn
      fallbackRedirectUrl="/dashboard"
      appearance={{
        variables: {
          colorBackground: "#18181b",
          colorForeground: "#fafafa",
          colorPrimary: "#00c29a",
          colorInput: "#101012",
          colorInputForeground: "#fafafa",
        },
        elements: {
          cardBox: "shadow-2xl shadow-black/40 border border-[#27272a]",
          formButtonPrimary: "bg-[#00c29a] hover:bg-[#00a58a] text-[#101012] font-semibold",
        },
      }}
    />
  );
}
