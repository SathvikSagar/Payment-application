
import { useState } from "react";
import { ArrowRightLeft, CheckCircle, AlertCircle } from "lucide-react";
import { transferMoney } from "../services/transferService";

export default function Transfers() {
  const [receiverEmail, setReceiverEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);

  const handleTransfer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const transferAmount = Number(amount);

    if (!Number.isFinite(transferAmount) || transferAmount <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }

    if (!receiverEmail.trim()) {
      setError("Receiver email is required.");
      return;
    }

    // Keep the same key if the same request is retried.
    const requestKey = idempotencyKey ?? crypto.randomUUID();
    setIdempotencyKey(requestKey);

    try {
      setLoading(true);

      const response = await transferMoney({
        receiverEmail: receiverEmail.trim(),
        amount: transferAmount,
        idempotencyKey: requestKey,
      });

      setSuccess(
        `Transfer successful! Transaction ID: ${response.id}`
      );

      setReceiverEmail("");
      setAmount("");
      setIdempotencyKey(null);

    } catch (err) {
      setError(
        "Transfer failed. Check the receiver, balance and transaction status. You can retry the same request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Send Money
        </h1>
        <p className="mt-1 text-slate-500">
          Transfer money securely to another PayFlow user.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3">
            <ArrowRightLeft className="text-indigo-600" size={24} />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              New Transfer
            </h2>
            <p className="text-sm text-slate-500">
              Enter the recipient details.
            </p>
          </div>
        </div>

        <form onSubmit={handleTransfer} className="space-y-6">

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Receiver email
            </label>

            <input
              type="email"
              value={receiverEmail}
              onChange={(e) => setReceiverEmail(e.target.value)}
              placeholder="receiver@example.com"
              required
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Amount (INR)
            </label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              required
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <div className="flex gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          {success && (
            <div className="flex gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle size={20} />
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Processing transfer..." : "Confirm Transfer"}
          </button>

        </form>
      </div>

      <div className="rounded-xl bg-indigo-50 p-5">
        <h3 className="font-semibold text-indigo-900">
          Secure transfers
        </h3>
        <p className="mt-2 text-sm text-indigo-700">
          Transfers are processed through your authenticated account.
          Your backend uses database transactions, wallet locking and
          idempotency protection.
        </p>
      </div>
    </div>
  );
}
