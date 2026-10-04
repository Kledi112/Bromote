import { Link } from "react-router-dom";
import { CreditToken } from "../../components/CreditToken";

const SIZES = [12, 16, 20, 24, 32, 48];

/** Internal reference: official token at UI sizes, on light + dark. */
export function TokenPreviewPage() {
  return (
    <div className="min-h-dvh bg-white px-6 py-10 text-[#22396F]">
      <div className="mx-auto w-full max-w-[880px]">
        <Link to="/app" className="text-[13px] font-bold text-[#00A8A4] hover:underline">
          ← Back to app
        </Link>
        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.22em] text-[#22396F]/45">
          Bromote Credits · official token
        </p>
        <h1 className="mt-2 text-[28px] font-extrabold tracking-tight">The credit token.</h1>
        <p className="mt-1 max-w-[560px] text-[14px] text-[#22396F]/65">
          Used everywhere a credit amount appears. Check 12–16px first: if it reads there, it works
          everywhere.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#22396F]/10 bg-white p-5">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#22396F]/40">On light</p>
            <div className="mt-3 flex items-end gap-5">
              {SIZES.map((s) => (
                <span key={s} className="flex flex-col items-center gap-1.5">
                  <CreditToken size={s} />
                  <span className="text-[10px] tabular-nums text-[#22396F]/45">{s}</span>
                </span>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-4 border-t border-[#22396F]/8 pt-3 text-[13px] font-bold tabular-nums">
              <span className="flex items-center gap-1.5">
                <CreditToken size={16} /> 30
              </span>
              <span className="font-medium text-[#22396F]/50">credits / 1K views</span>
              <span className="flex items-center gap-1.5">
                <CreditToken size={16} /> 10,240
              </span>
            </p>
          </div>

          <div className="rounded-2xl bg-[#101B3D] p-5">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/40">On dark</p>
            <div className="mt-3 flex items-end gap-5">
              {SIZES.map((s) => (
                <span key={s} className="flex flex-col items-center gap-1.5">
                  <CreditToken size={s} />
                  <span className="text-[10px] tabular-nums text-white/40">{s}</span>
                </span>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-4 border-t border-white/10 pt-3 text-[13px] font-bold tabular-nums text-white">
              <span className="flex items-center gap-1.5">
                <CreditToken size={16} /> 30
              </span>
              <span className="font-medium text-white/50">credits / 1K views</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
