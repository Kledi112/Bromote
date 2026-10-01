import { ScrollSteps } from "./ui/ScrollSteps";

const STEPS = [
  {
    title: "Create",
    description:
      "Put your credits behind it.\nPublish your launch anywhere, then bring it to Bromote as a campaign so founders can find it.",
  },
  {
    title: "Promote",
    description:
      "Share it with your audience.\nBrowse campaigns from other founders and share only the products you would genuinely recommend.",
  },
  {
    title: "Earn",
    description:
      "Receive credits.\nEach verified promotion earns credits, stored in your account until your own project needs distribution.",
  },
];

/**
 * HOW BROMOTE WORKS — product mechanism section.
 * CREATE → PROMOTE → EARN as a scroll-driven stepper (same pattern
 * as Bramsy HowItWorksSection).
 * White product surface, Bromote palette only.
 */
export function HowBromoteWorks() {
  return (
    <section
      aria-label="How Bromote works"
      className="section-hairline bg-[#F7F8FA]"
    >
      <div className="mx-auto flex w-full max-w-[1120px] flex-col px-6 pb-12 pt-14 sm:px-10 sm:pb-32 sm:pt-20">
        {/* Section label */}
        <p className="how-label text-center text-[11px] font-bold uppercase tracking-[0.24em] sm:text-[12px]">
          How Bromote works
        </p>

        {/* Title + description left, steps right */}
        <div className="mt-6 grid w-full grid-cols-1 gap-4 sm:mt-10 sm:gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
          <div className="text-left lg:sticky lg:top-24 lg:self-start">
            <h2 className="how-headline text-balance text-[clamp(1.65rem,4.2vw,2.4rem)] font-bold leading-[1.1] tracking-[-0.02em]">
              Turn attention
              <br />
              into distribution.
            </h2>
            <p className="mt-4 max-w-[480px] text-[15px] font-normal leading-[1.7] text-black sm:mt-6 sm:text-[16px]">
              Bromote turns the attention of one founder into the distribution
              of another. Founders put credits behind their promotions, while
              others earn those credits by sharing them with their audience.
            </p>
          </div>

          {/* ---- Steps (scroll-driven, Bramsy pattern) ---- */}
          <ScrollSteps items={STEPS} className="mt-0" />
        </div>
      </div>
    </section>
  );
}
