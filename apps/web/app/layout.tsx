import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: {
    default: "IdeaGPT — AI-Powered Product Validation & Technical Planning",
    template: "%s",
  },
  description:
    "Evaluate startup concepts with evidence-backed research, compare ideas side-by-side, and generate architecture blueprints, PRDs, pitch decks, and roadmaps.",
  openGraph: {
    title: "IdeaGPT — AI-Powered Product Validation & Technical Planning",
    description:
      "Transform raw startup ideas into structured evaluations, technical architectures, PRDs, and roadmaps.",
    type: "website",
    siteName: "IdeaGPT",
  },
  twitter: {
    card: "summary_large_image",
    title: "IdeaGPT — AI-Powered Product Validation & Technical Planning",
    description:
      "Transform raw startup ideas into structured evaluations, technical architectures, PRDs, and roadmaps.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const publishableKey =
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    process.env.CLERK_PUBLISHABLE_KEY;

  return (
    <html
      lang="en"
      className={`${jakarta.variable} dark`}
      suppressHydrationWarning
    >
      <body
        className="font-sans antialiased bg-background text-foreground min-h-screen selection:bg-primary/30 selection:text-white"
        suppressHydrationWarning
      >
        <ClerkProvider
          publishableKey={publishableKey || undefined}
          afterSignOutUrl="/"
        >
          <Providers>{children}</Providers>
        </ClerkProvider>
      </body>
    </html>
  );
}
