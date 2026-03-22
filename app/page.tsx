import Link from "next/link";
import { AnimatedChallengeWord } from "@/components/animated-challenge-word";
import { SolanaCrypto } from "@/components/solana-crypto";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-black">
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        aria-hidden
      >
        <div className="absolute -left-1/4 top-0 h-[50vh] w-[70vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.08),transparent_65%)]" />
        <div className="absolute -right-1/4 bottom-0 h-[40vh] w-[60vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.05),transparent_60%)]" />
      </div>

      <main className="flex flex-1 flex-col">
        <section className="mx-auto flex min-h-[min(88dvh,880px)] w-full max-w-6xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
          <p className="mb-4 inline-flex items-baseline rounded-full border border-lemon/25 bg-lemon/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]">
            <SolanaCrypto />
            <span className="text-lemon">-native challenges</span>
          </p>
          <h1 className="font-display w-full max-w-4xl text-4xl leading-[1.08] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            <span className="flex min-h-[1.15em] w-full flex-col items-center justify-center gap-1 sm:gap-2">
              <span className="block w-full text-center">
                <AnimatedChallengeWord className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl" />
              </span>
              <span className="block w-full text-center font-extrabold text-white">
                Friends,{" "}
                <span className="bg-gradient-to-r from-lemon via-[#ffe44d] to-lemon bg-clip-text text-transparent">
                  Earn
                </span>{" "}
                <SolanaCrypto />
              </span>
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl md:text-2xl">
            Stay accountable, gamify your health and skills, win rewards
          </p>
          <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/create"
              className="group inline-flex h-14 min-w-[200px] items-center justify-center rounded-xl bg-lemon px-8 text-base font-bold text-black shadow-[0_0_0_1px_rgba(255,215,0,0.3),0_8px_32px_rgba(255,215,0,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffe44d] hover:shadow-[0_12px_40px_rgba(255,215,0,0.35)] active:translate-y-0"
            >
              Create Challenge
            </Link>
            <Link
              href="/join"
              className="inline-flex h-14 min-w-[200px] items-center justify-center rounded-xl border-2 border-lemon/40 bg-transparent px-8 text-base font-bold text-lemon shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-lemon hover:bg-lemon/10 hover:shadow-[0_0_28px_rgba(255,215,0,0.2)] active:translate-y-0"
            >
              Join a challenge
            </Link>
          </div>
        </section>
      </main>

      <footer
        id="footer"
        className="mt-auto border-t border-white/[0.06] bg-black/80 backdrop-blur-sm"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-6 sm:justify-start">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-white/60 transition-colors hover:text-lemon"
            >
              Twitter
            </a>
            <a
              href="https://discord.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-white/60 transition-colors hover:text-lemon"
            >
              Discord
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-white/60 transition-colors hover:text-lemon"
            >
              Instagram
            </a>
            <a
              href="https://www.tiktok.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-white/60 transition-colors hover:text-lemon"
            >
              TikTok
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:justify-end">
            <a
              href="#privacy-policy"
              className="text-sm font-medium text-white/60 transition-colors hover:text-lemon"
            >
              Privacy policy
            </a>
            <a
              href="mailto:hello@challenge.app"
              className="text-sm font-medium text-white/60 transition-colors hover:text-lemon"
            >
              Contact
            </a>
          </div>
        </div>
        <p
          id="privacy-policy"
          className="mx-auto max-w-2xl px-4 pb-6 text-center text-xs leading-relaxed text-white/40 sm:px-6"
        >
          Privacy: we only use data needed to run challenges and payouts. Contact us
          for questions or data requests.
        </p>
        <div className="border-t border-white/[0.04] py-4 text-center text-xs text-white/35">
          © {new Date().getFullYear()} Challana. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
