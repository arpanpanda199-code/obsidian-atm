import { LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { BrandMark } from "./Brand";

const highlights = [
  { icon: ShieldCheck, title: "Bank-grade security", text: "Passwords are hashed. Transfers are locked." },
  { icon: Sparkles, title: "Simple by design", text: "Deposit, withdraw and transfer in seconds." },
  { icon: LockKeyhole, title: "Private by default", text: "Your accounts stay under your token only." },
];

export default function AuthLayout({ children }) {
  return (
    <div className="relative flex min-h-screen bg-[#090a0d] text-white">
      {/* Brand panel */}
      <aside className="bg-grid relative hidden w-[46%] flex-col justify-between overflow-hidden border-r border-white/5 p-12 lg:flex">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-emerald-500/10 blur-[100px]" />

        <div className="relative">
          <BrandMark />
        </div>

        <div className="relative max-w-md">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Private banking, reimagined
          </p>
          <h1 className="text-5xl font-bold leading-[1.05] tracking-tight">
            Banking,
            <br />
            <span className="text-emerald-400">reimagined.</span>
          </h1>
          <p className="mt-5 leading-relaxed text-zinc-400">
            A modern digital banking experience built for simplicity, security and control.
          </p>
        </div>

        <div className="relative grid gap-4">
          {highlights.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                <Icon size={15} />
              </span>
              <div>
                <p className="text-sm font-medium text-zinc-100">{title}</p>
                <p className="text-xs text-zinc-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Form panel */}
      <main className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30 lg:hidden" />
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-emerald-500/10 blur-[100px] lg:hidden" />
        <div className="relative w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <BrandMark />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
