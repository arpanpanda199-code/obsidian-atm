import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight } from "lucide-react";
import { formatDate, formatMoney } from "../lib/format";

const typeStyles = {
  deposit: {
    label: "Cash deposit",
    icon: ArrowDownLeft,
    tone: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  },
  withdrawal: {
    label: "Cash withdrawal",
    icon: ArrowUpRight,
    tone: "border-rose-500/20 bg-rose-500/10 text-rose-300",
  },
  transfer: {
    label: "Transfer",
    icon: ArrowLeftRight,
    tone: "border-sky-500/20 bg-sky-500/10 text-sky-300",
  },
};

export default function TransactionList({ transactions, limit }) {
  if (!transactions.length) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 px-5 py-10 text-center">
        <p className="text-sm text-zinc-400">No transactions yet.</p>
        <p className="mt-1 text-xs text-zinc-600">
          Your deposits, withdrawals and transfers will show here.
        </p>
      </div>
    );
  }

  const rows = limit ? transactions.slice(0, limit) : transactions;

  return (
    <ul className="divide-y divide-white/5">
      {rows.map((item) => {
        const style = typeStyles[item.type] || typeStyles.transfer;
        const Icon = style.icon;
        const incoming = item.direction === "in";

        let title = style.label;
        if (item.type === "transfer") {
          title = incoming ? "Money received" : "Money sent";
        }

        return (
          <li key={item.transaction_id} className="flex items-center gap-4 py-3.5">
            <span
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${style.tone}`}
            >
              <Icon size={17} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-100">{title}</p>
              <p className="truncate text-xs text-zinc-500">
                {item.description || "Bank transaction"} · {formatDate(item.date)}
              </p>
            </div>

            <p
              className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                incoming ? "text-emerald-400" : "text-zinc-100"
              }`}
            >
              {incoming ? "+" : "-"} {formatMoney(item.amount)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
