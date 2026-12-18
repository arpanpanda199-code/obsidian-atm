import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, X } from "lucide-react";
import { api, clearToken } from "../api";
import { formatMoney } from "../lib/format";

const configs = {
  deposit: {
    title: "Deposit money",
    subtitle: "Add cash to this account",
    button: "Deposit",
    icon: ArrowDownLeft,
    quick: [500, 1000, 2000, 5000],
  },
  withdraw: {
    title: "Withdraw money",
    subtitle: "Take cash out of this account",
    button: "Withdraw",
    icon: ArrowUpRight,
    quick: [500, 1000, 2000, 5000],
  },
  transfer: {
    title: "Transfer money",
    subtitle: "Send money to another OBSIDIAN account",
    button: "Send transfer",
    icon: ArrowLeftRight,
    quick: [],
  },
};

export default function MoneyModal({ action, account, onClose, onDone }) {
  const config = configs[action];
  const Icon = config.icon;

  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const value = Number(amount);
    if (!amount || Number.isNaN(value) || value <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    if (action === "transfer" && !recipient.trim()) {
      setError("Enter the recipient account number.");
      return;
    }

    setLoading(true);
    try {
      let result;
      if (action === "deposit") {
        result = await api.deposit(account.account_number, amount);
      } else if (action === "withdraw") {
        result = await api.withdraw(account.account_number, amount);
      } else {
        result = await api.transfer(account.account_number, recipient.trim(), amount);
      }
      onDone(result);
      onClose();
    } catch (err) {
      if (err.status === 401) {
        clearToken();
        window.location.href = "/login";
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="card w-full max-w-md rounded-2xl p-6 shadow-2xl shadow-black/50"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={config.title}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
              <Icon size={19} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-white">{config.title}</h2>
              <p className="text-xs text-zinc-500">{config.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-zinc-500 transition hover:bg-white/5 hover:text-white"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
          <span className="text-zinc-500">Account</span>
          <span className="font-mono text-zinc-200">{account.account_number}</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {action === "transfer" && (
            <div>
              <label className="field-label" htmlFor="recipient">
                Recipient account number
              </label>
              <input
                id="recipient"
                type="text"
                inputMode="numeric"
                value={recipient}
                onChange={(event) => setRecipient(event.target.value)}
                placeholder="12-digit account number"
                className="field-input font-mono"
                autoComplete="off"
              />
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="field-label mb-0" htmlFor="amount">
                Amount (INR)
              </label>
              <span className="text-xs text-zinc-500">
                Balance: <span className="text-zinc-300">{formatMoney(account.balance)}</span>
              </span>
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">
                ₹
              </span>
              <input
                id="amount"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                className="field-input pl-8 font-mono text-base"
                autoFocus
              />
            </div>
          </div>

          {config.quick.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {config.quick.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAmount(String(value))}
                  className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-300"
                >
                  + {formatMoney(value)}
                </button>
              ))}
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? "Please wait..." : config.button}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
