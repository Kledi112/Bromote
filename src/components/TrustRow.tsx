import { Ban, ShieldCheck, Wallet } from "lucide-react";

const ITEMS = [
  { icon: ShieldCheck, label: "Real X accounts only" },
  { icon: Ban, label: "No likes, reposts, replies farming" },
  { icon: Wallet, label: "Credits cannot be bought" },
];

export function TrustRow() {
  return (
    <div className="mt-2 sm:mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-[var(--ink)]/70 sm:text-[12.5px]">
      {ITEMS.map((item, i) => (
        <span key={item.label} className="flex items-center gap-5">
          {i > 0 && (
            <span aria-hidden="true" className="hidden h-4 w-px bg-[var(--ink)]/20 sm:block" />
          )}
          <span className="flex items-center gap-2">
            <item.icon className="h-[15px] w-[15px] text-[var(--ink)]" aria-hidden="true" />
            {item.label}
          </span>
        </span>
      ))}
    </div>
  );
}
