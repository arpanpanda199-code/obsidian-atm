import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  LayoutDashboard,
  LogOut,
  Plus,
  ReceiptText,
  ShieldCheck,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";
import { api, clearToken } from "../api";
import { formatMoney, greeting } from "../lib/format";
import { BrandMark } from "../components/Brand";
import MoneyModal from "../components/MoneyModal";
import TransactionList from "../components/TransactionList";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "transactions", label: "Transactions", icon: ReceiptText },
  { id: "profile", label: "Profile", icon: UserRound },
];

export default function Dashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [tab, setTab] = useState("overview");
  const [action, setAction] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [copied, setCopied] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const logout = useCallback(() => {
    clearToken();
    navigate("/login", { replace: true });
  }, [navigate]);

  const loadAccounts = useCallback(
    async (preferredAccount = null) => {
      try {
        const [me, list] = await Promise.all([api.me(), api.accounts()]);
        setProfile(me);
        setAccounts(list);
        setError("");
        setSelected((current) => {
          const wanted = preferredAccount || current;
          if (wanted && list.some((account) => account.account_number === wanted)) {
            return wanted;
          }
          return list[0]?.account_number ?? null;
        });
      } catch (err) {
        if (err.status === 401) {
          logout();
          return;
        }
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [logout],
  );

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  useEffect(() => {
    if (!selected) {
      setTransactions([]);
      return;
    }

    let active = true;
    api
      .history(selected)
      .then((data) => {
        if (active) setTransactions(data);
      })
      .catch((err) => {
        if (err.status === 401) logout();
      });

    return () => {
      active = false;
    };
  }, [selected, refreshKey, logout]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const account = useMemo(
    () => accounts.find((item) => item.account_number === selected) || null,
    [accounts, selected],
  );

  const totalBalance = useMemo(
    () => accounts.reduce((sum, item) => sum + Number(item.balance), 0),
    [accounts],
  );

  const activeCount = accounts.filter((item) => item.status === "active").length;

  async function handleCreateAccount() {
    setCreating(true);
    try {
      const result = await api.createAccount();
      setToast({ text: result.message || "Account created", tone: "success" });
      await loadAccounts(result.account_number);
      setTab("overview");
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setToast({ text: err.message, tone: "error" });
    } finally {
      setCreating(false);
    }
  }

  function handleMoneyDone(result) {
    setToast({ text: result.message || "Transaction complete", tone: "success" });
    setRefreshKey((key) => key + 1);
    loadAccounts();
  }

  async function copyAccountNumber(number) {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(number);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  function openAction(nextAction) {
    if (!account) return;
    setAction(nextAction);
  }

  const firstName = profile?.full_name?.split(" ")[0] || "there";

  return (
    <div className="relative min-h-screen bg-[#090a0d] text-white">
      <div className="pointer-events-none fixed -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />

      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#090a0d]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <BrandMark size="sm" />

          <nav className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${
                  tab === id
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={logout}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 sm:text-sm"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-5 py-8">
        {error && (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadAccounts()}
              className="cursor-pointer font-medium underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid place-items-center py-24 text-sm text-zinc-500">
            Loading your accounts...
          </div>
        ) : tab === "overview" ? (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-emerald-400">{greeting()}</p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                  Welcome back, {firstName}
                </h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Here is a clear view of your money.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateAccount}
                disabled={creating}
                className="btn-ghost"
              >
                <Plus size={16} />
                {creating ? "Opening..." : "Open new account"}
              </button>
            </div>

            {/* Balance hero */}
            <section className="card relative overflow-hidden p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-emerald-500/15 blur-[90px]" />
              <div className="relative flex flex-wrap items-start justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-zinc-500">
                    Available balance
                    <button
                      type="button"
                      onClick={() => setShowBalance((value) => !value)}
                      className="cursor-pointer text-zinc-500 transition hover:text-white"
                      aria-label={showBalance ? "Hide balance" : "Show balance"}
                    >
                      {showBalance ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                  </div>
                  <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                    {showBalance ? formatMoney(totalBalance) : "₹ ••••••"}
                  </p>
                  <p className="mt-2 text-sm text-zinc-500">
                    Across {accounts.length} {accounts.length === 1 ? "account" : "accounts"} ·{" "}
                    <span className="text-emerald-400">{activeCount} active</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openAction("deposit")}
                    disabled={!account}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/15 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowDownLeft size={16} className="text-emerald-400" />
                    Deposit
                  </button>
                  <button
                    type="button"
                    onClick={() => openAction("withdraw")}
                    disabled={!account}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition hover:border-emerald-500/30 hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowUpRight size={16} className="text-zinc-300" />
                    Withdraw
                  </button>
                  <button
                    type="button"
                    onClick={() => openAction("transfer")}
                    disabled={!account}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/15 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowLeftRight size={16} className="text-emerald-400" />
                    Transfer
                  </button>
                </div>
              </div>
            </section>

            {/* Accounts */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Your accounts</h2>
                <span className="text-xs text-zinc-500">Tap an account to select it</span>
              </div>

              {accounts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                    <Wallet size={20} />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">No bank account yet</h3>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500">
                    Open your first OBSIDIAN account to deposit, withdraw and transfer money.
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateAccount}
                    disabled={creating}
                    className="btn-primary mt-6"
                  >
                    <Plus size={16} />
                    {creating ? "Opening..." : "Open my first account"}
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {accounts.map((item) => {
                    const isSelected = item.account_number === selected;
                    return (
                      <button
                        key={item.account_number}
                        type="button"
                        onClick={() => setSelected(item.account_number)}
                        className={`card group cursor-pointer p-5 text-left transition ${
                          isSelected
                            ? "border-emerald-500/50 bg-emerald-500/[0.05] ring-1 ring-emerald-500/25"
                            : "hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                            Bank account
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                              item.status === "active"
                                ? "border border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                                : "border border-white/10 bg-white/5 text-zinc-400"
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center gap-2">
                          <span className="font-mono text-sm tracking-wide text-zinc-200">
                            {item.account_number}
                          </span>
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(event) => {
                              event.stopPropagation();
                              copyAccountNumber(item.account_number);
                            }}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                event.stopPropagation();
                                copyAccountNumber(item.account_number);
                              }
                            }}
                            className="grid h-6 w-6 cursor-pointer place-items-center rounded-md text-zinc-500 transition hover:bg-white/10 hover:text-white"
                            aria-label="Copy account number"
                          >
                            {copied === item.account_number ? (
                              <Check size={13} className="text-emerald-400" />
                            ) : (
                              <Copy size={13} />
                            )}
                          </span>
                        </div>

                        <p className="mt-4 font-mono text-2xl font-semibold tabular-nums">
                          {showBalance ? formatMoney(item.balance) : "₹ ••••••"}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelected(item.account_number);
                              setAction("deposit");
                            }}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.stopPropagation();
                                setSelected(item.account_number);
                                setAction("deposit");
                              }
                            }}
                            className="cursor-pointer rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
                          >
                            Deposit
                          </span>
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelected(item.account_number);
                              setAction("withdraw");
                            }}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.stopPropagation();
                                setSelected(item.account_number);
                                setAction("withdraw");
                              }
                            }}
                            className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-emerald-500/30 hover:text-white"
                          >
                            Withdraw
                          </span>
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelected(item.account_number);
                              setAction("transfer");
                            }}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.stopPropagation();
                                setSelected(item.account_number);
                                setAction("transfer");
                              }
                            }}
                            className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-emerald-500/30 hover:text-white"
                          >
                            Transfer
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Recent activity */}
            {account && (
              <section>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">Recent activity</h2>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Account {account.account_number}
                    </p>
                  </div>
                  {transactions.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setTab("transactions")}
                      className="cursor-pointer text-sm font-medium text-emerald-400 transition hover:text-emerald-300"
                    >
                      View all
                    </button>
                  )}
                </div>
                <div className="card px-5 py-1">
                  <TransactionList transactions={transactions} limit={5} />
                </div>
              </section>
            )}
          </div>
        ) : tab === "transactions" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Transaction history</h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Every deposit, withdrawal and transfer on your account.
                </p>
              </div>
              {accounts.length > 1 && (
                <div>
                  <label className="field-label" htmlFor="account-select">
                    Account
                  </label>
                  <select
                    id="account-select"
                    value={selected || ""}
                    onChange={(event) => setSelected(event.target.value)}
                    className="field-input w-full font-mono sm:w-64"
                  >
                    {accounts.map((item) => (
                      <option key={item.account_number} value={item.account_number}>
                        {item.account_number}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {account ? (
              <div className="card p-5">
                <div className="mb-2 flex items-center justify-between border-b border-white/5 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-zinc-500">Account</p>
                    <p className="mt-1 font-mono text-sm text-zinc-200">
                      {account.account_number}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-widest text-zinc-500">Balance</p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums">
                      {formatMoney(account.balance)}
                    </p>
                  </div>
                </div>
                <TransactionList transactions={transactions} />
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
                <p className="text-sm text-zinc-400">
                  Open a bank account to see your transactions.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-2xl space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Profile & settings</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Your personal details and session.
              </p>
            </div>

            {profile && (
              <div className="card p-6">
                <div className="flex items-center gap-4">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-700 text-xl font-bold text-emerald-950">
                    {profile.full_name?.charAt(0)?.toUpperCase() || "O"}
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold">{profile.full_name}</h2>
                    <p className="text-sm text-zinc-400">{profile.email}</p>
                  </div>
                </div>

                <dl className="mt-6 grid gap-4 border-t border-white/5 pt-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-zinc-500">
                      Customer ID
                    </dt>
                    <dd className="mt-1 font-mono text-sm text-zinc-200">#{profile.id}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-zinc-500">Phone</dt>
                    <dd className="mt-1 text-sm text-zinc-200">
                      {profile.phone || "Not added"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-zinc-500">Role</dt>
                    <dd className="mt-1 text-sm capitalize text-zinc-200">{profile.role}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-zinc-500">
                      Accounts
                    </dt>
                    <dd className="mt-1 text-sm text-zinc-200">{accounts.length}</dd>
                  </div>
                </dl>
              </div>
            )}

            <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">Secure session</h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Your login token expires after 30 minutes. Sign out on shared devices.
                  </p>
                </div>
              </div>
              <button type="button" onClick={logout} className="btn-ghost">
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </div>
        )}
      </main>

      {action && account && (
        <MoneyModal
          action={action}
          account={account}
          onClose={() => setAction(null)}
          onDone={handleMoneyDone}
        />
      )}

      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-2xl ${
            toast.tone === "error"
              ? "border-rose-500/30 bg-rose-950/90 text-rose-100"
              : "border-emerald-500/30 bg-emerald-950/90 text-emerald-100"
          }`}
          role="status"
        >
          {toast.tone === "error" ? (
            <XCircle size={16} className="text-rose-300" />
          ) : (
            <CheckCircle2 size={16} className="text-emerald-400" />
          )}
          {toast.text}
        </div>
      )}
    </div>
  );
}
