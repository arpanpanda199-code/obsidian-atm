export function BrandMark({ size = "md" }) {
  const small = size === "sm";

  return (
    <div className="flex items-center gap-3">
      <span
        className={`grid shrink-0 place-items-center bg-gradient-to-br from-emerald-300 via-emerald-500 to-emerald-700 shadow-lg shadow-emerald-500/25 ${
          small ? "h-8 w-8 rounded-lg" : "h-10 w-10 rounded-xl"
        }`}
      >
        <span
          className={`rotate-45 rounded-[3px] border-2 border-[#090a0d] ${
            small ? "h-3 w-3" : "h-4 w-4"
          }`}
        />
      </span>
      <span className="flex items-center gap-2">
        <span
          className={`font-bold tracking-[0.22em] text-white ${
            small ? "text-sm" : "text-lg"
          }`}
        >
          OBSIDIAN
        </span>
        {!small && (
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-widest text-emerald-300">
            BANKING
          </span>
        )}
      </span>
    </div>
  );
}
