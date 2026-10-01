import { useRef, useState, type ComponentProps } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";

export interface ScrollStepItem {
  title: string;
  description: string;
}

interface ScrollStepsProps extends ComponentProps<"div"> {
  items: ScrollStepItem[];
}

function getThresholds(count: number, index: number) {
  const size = 1 / count;
  return {
    thresholdStart: index * size,
    thresholdEnd: (index + 1) * size,
  };
}

function getBarPercentageHeight(
  scrollProgress: number,
  thresholdStart: number,
  thresholdEnd: number,
) {
  if (scrollProgress < thresholdStart) return 0;
  if (scrollProgress > thresholdEnd) return 100;
  return (
    ((scrollProgress - thresholdStart) / (thresholdEnd - thresholdStart)) * 100
  );
}

/**
 * ScrollSteps — scroll-driven stepper ported from Bramsy's HowItWorksSection.
 * Sticky viewport pins the steps while the page scrolls through
 * items.length * 100vh. Each step fills its rail segment and reveals
 * its description only while current. Bromote palette only.
 */
export function ScrollSteps({ items, className = "", ...props }: ScrollStepsProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const ref0 = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: ref0 });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setScrollProgress(latest);
  });

  const scrollHeightVh = Math.max(items.length, 1) * 70;

  return (
    <div ref={ref0} className={`bg-transparent ${className}`} {...props}>
      <div className="relative z-20 mx-auto flex w-full max-w-full">
        <div className="sticky top-16 flex h-[70svh] w-full items-center justify-center md:top-24 md:h-[calc(100vh-6rem)] md:items-center md:pt-0">
          <div className="mx-auto flex h-auto max-h-full w-full max-w-xl flex-col justify-center gap-4 overflow-hidden md:gap-6">
            {items.map((item, index) => {
              const { thresholdStart, thresholdEnd } = getThresholds(
                items.length,
                index,
              );
              return (
                <ScrollStepPoint
                  key={`${item.title}-${index}`}
                  number={String(index + 1).padStart(2, "0")}
                  title={item.title}
                  description={item.description}
                  thresholdStart={thresholdStart}
                  thresholdEnd={thresholdEnd}
                  scrollProgress={scrollProgress}
                />
              );
            })}
          </div>
        </div>
        <div
          aria-hidden
          className="w-0 shrink-0"
          style={{ height: `${scrollHeightVh}vh` }}
        />
      </div>
    </div>
  );
}

function ScrollStepPoint({
  number,
  title,
  description,
  thresholdStart,
  thresholdEnd,
  scrollProgress,
}: {
  number: string;
  title: string;
  description: string;
  thresholdStart: number;
  thresholdEnd: number;
  scrollProgress: number;
}) {
  const barHeightPercentage = getBarPercentageHeight(
    scrollProgress,
    thresholdStart,
    thresholdEnd,
  );
  const isReached = scrollProgress >= thresholdStart;
  const isCurrent =
    scrollProgress >= thresholdStart &&
    (scrollProgress < thresholdEnd || thresholdEnd >= 1);

  const paragraphs = description.split("\n").filter(Boolean);
  const titleLines = title.split("\n").filter(Boolean);

  return (
    <div className="flex w-full flex-col">
      <div className="w-full">
        <h3
          className={`mb-2 ml-5 text-base md:text-lg font-semibold text-[#22396F] ${
            isReached ? "opacity-100" : "opacity-40"
          }`}
        >
          {number}
        </h3>
      </div>
      <div className="relative left-4 flex w-full">
        <div className="relative flex w-12 shrink-0 items-start justify-center md:w-[70px]">
          <div className="absolute top-0 left-1/2 h-full w-[2px] -translate-x-1/2 bg-[#22396F]/10" />
          <div
            className="absolute top-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#00C6C1]"
            style={{ height: `${barHeightPercentage}%` }}
          />
        </div>
        <div className="min-w-0 flex-1 pl-3 md:pl-4">
          <div className="flex flex-col gap-1">
            <h3
              className={`mb-0 text-base md:text-xl font-semibold text-[#22396F] ${
                isReached ? "opacity-100" : "opacity-40"
              }`}
            >
              {titleLines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i < titleLines.length - 1 && <br />}
                </span>
              ))}
            </h3>
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                isCurrent
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="mb-0 flex max-w-[280px] flex-col gap-2 text-sm leading-snug text-[#22396F]/60 md:max-w-[340px] md:text-base md:leading-[130%]">
                  {paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 48)} className="m-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
