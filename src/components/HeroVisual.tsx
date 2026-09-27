import { GenesisPoolPanel } from "./GenesisPoolPanel";

/**
 * Lower hero visual: the single Genesis Pool module, centered.
 * No cards, no coins, no chips, no glow. Fully static.
 */
export function HeroVisual() {
  return (
    <div className="relative mt-4 sm:mt-8 flex w-full justify-center pb-2">
      <GenesisPoolPanel />
    </div>
  );
}
