
import { useEffect, useState } from "react";
import { Wallet as WalletIcon, Plus, ArrowUpRight, X } from "lucide-react";
import { getWalletBalance, depositMoney } from "../services/walletService";
import { useNavigate } from "react-router-dom";
export default function Wallet() {
  const navigate = useNavigate();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState("");
  const [depositLoading, setDepositLoading] = useState(false);
  const [message, setMessage] = useState("");

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(value);

  const fetchBalance = async () => {
    try {
      setError("");
      const data = await getWalletBalance();
      setBalance(data.balance);
    } catch (err) {
      setError("Unable to load wallet balance.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalance();
  }, []);

  const handleAddMoney = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const depositAmount = Number(amount);

    if (!Number.isFinite(depositAmount) || depositAmount <= 0) {
      setMessage("Enter a valid amount greater than zero.");
      return;
    }

    try {
      setDepositLoading(true);
      setMessage("");

      const data = await depositMoney(depositAmount);

      setBalance(data.balance);
      setAmount("");
      setShowForm(false);
      setMessage("Deposit successful!");
    } catch (err) {
      setMessage("Deposit failed. Please try again.");
    } finally {
      setDepositLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-slate-500">Loading wallet...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">My Wallet</h1>
        <p className="text-slate-500 mt-1">
          Manage your wallet and transactions.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          {error}
          <button onClick={fetchBalance} className="ml-3 underline">
            Retry
          </button>
        </div>
      )}

      {balance !== null && (
        <div className="max-w-xl rounded-2xl bg-indigo-600 p-8 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <WalletIcon size={24} />
            <span className="text-indigo-100">Available Balance</span>
          </div>

          <h2 className="mt-5 text-4xl font-bold">
            {formatCurrency(balance)}
          </h2>

          <p className="mt-2 text-sm text-indigo-200">
            Your current wallet balance
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => {
                setMessage("");
                setShowForm(true);
              }}
              className="flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              <Plus size={18} />
              Add Money
            </button>


			<button
			  onClick={() => navigate("/transfers")}
			  className="flex items-center gap-2 rounded-lg border border-indigo-300 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500"
			>
			  <ArrowUpRight size={18} />
			  Send Money
			</button>

          </div>
        </div>
      )}

      {message && (
        <p className="text-sm text-slate-700">{message}</p>
      )}

      <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-semibold text-slate-900">Wallet Information</h3>
        <p className="mt-2 text-sm text-slate-500">
          Your wallet balance is retrieved securely using your
          authenticated account.
        </p>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Add Money</h2>

              <button
                onClick={() => setShowForm(false)}
                disabled={depositLoading}
                aria-label="Close deposit form"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleAddMoney}>
              <label className="mb-2 block text-sm font-medium">
                Amount (INR)
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />

              <button
                type="submit"
                disabled={depositLoading}
                className="mt-5 w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {depositLoading ? "Processing..." : "Confirm Deposit"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
