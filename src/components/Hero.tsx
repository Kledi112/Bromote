import { Link } from "react-router-dom";
import { ConnectXButton } from "./ConnectXButton";
import { HeroVisual } from "./HeroVisual";
import { TrustRow } from "./TrustRow";

export function Hero() {
  return (
    <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1240px] flex-1 flex-col items-center justify-center px-6 sm:px-10">
      <div className="flex w-full flex-col items-center text-center">
        <p className="mt-3 text-[12px] font-medium uppercase tracking-[0.24em] text-[var(--ink)]/60 sm:mt-0">
          Genesis Pool now open
        </p>

        <h1 className="hero-headline mt-4 sm:mt-6 text-[var(--ink)]">
          <span className="block sm:inline">The founder-to-founder</span>
          <br className="hidden sm:block" />{" "}
          <span className="block sm:inline">
            <span style={{ color: "var(--accent)" }}>distribution</span> layer on X.
          </span>
        </h1>

        <p className="mx-auto mt-2 sm:mt-4 max-w-[700px] text-[13px] leading-[1.55] text-[var(--ink)]/70 sm:text-[14px] md:text-[14.5px]">
          Share products you genuinely like on your X. Earn credits. Use them whenever your own
          project needs distribution, for a new launch, an existing product, an update, or an
          important announcement.
        </p>

        <div className="mt-4 sm:mt-7 flex w-full justify-center">
          <ConnectXButton />
        </div>

        <p className="mt-3 text-[9.6px] leading-relaxed text-[var(--ink)]/50 sm:whitespace-nowrap">
          By continuing, you agree to the{" "}
          <Link to="/terms" className="underline underline-offset-4 hover:text-[var(--ink)]/80">
            Terms of Service
          </Link>{" "}
          and acknowledge the{" "}
          <Link to="/privacy" className="underline underline-offset-4 hover:text-[var(--ink)]/80">
            Privacy Policy
          </Link>
          .
        </p>

        <TrustRow />
      </div>

      <HeroVisual />
    </main>
  );
}
