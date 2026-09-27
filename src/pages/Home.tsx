import { Hero } from "../components/Hero";
import { Navbar } from "../components/Navbar";

/** Homepage: exactly one viewport, no scroll on desktop. */
export function HomePage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--bg)] lg:h-dvh lg:overflow-hidden">
      <Navbar />
      <Hero />
    </div>
  );
}
