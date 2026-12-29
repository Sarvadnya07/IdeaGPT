import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { IdeaGPTLogo } from "@/components/brand/IdeaGPTLogo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-[#070709] text-zinc-100 flex flex-col relative overflow-hidden">
      {/* Subtle brand ambient glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-[#00C29A]/5 blur-[160px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-[#0284C7]/5 blur-[160px] pointer-events-none" />

      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between relative z-10">
        <Link href="/" aria-label="IdeaGPT Home" className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00E5FF] rounded-lg">
          <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 relative z-10">
        {children}
      </main>

      <footer className="w-full max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-center gap-6 text-[11px] text-zinc-400 relative z-10">
        <Link href="/privacy" className="hover:text-white transition-colors">
          Privacy Policy
        </Link>
        <Link href="/terms" className="hover:text-white transition-colors">
          Terms of Service
        </Link>
        <Link href="/security" className="hover:text-white transition-colors">
          Security
        </Link>
        <Link href="/docs" className="hover:text-white transition-colors">
          Documentation
        </Link>
      </footer>
    </div>
  );
}
