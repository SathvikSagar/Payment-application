
import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ReceiptText } from "lucide-react";
import api from "../services/api";
import { getCurrentUser } from "../services/userService";

interface Transaction {
  id: number;
  senderEmail: string;
  receiverEmail: string;
  amount: number;
  status: string;
  createdAt: string;
}

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const [userResponse, transactionResponse] = await Promise.all([
        getCurrentUser(),
        api.get<Transaction[]>("/wallet/transactions"),
      ]);

      setEmail(userResponse.email);
      setTransactions(transactionResponse.data);
    } catch (err) {
      console.error("Failed to load transactions:", err);
      setError("Unable to load transaction history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount);

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  if (loading) {
    return <p className="p-6 text-slate-500">Loading transactions...</p>;
  }

  return (
    <div className="w-full min-w-0 space-y-7">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Transactions
        </h1>
        <p className="mt-1 text-slate-500">
          View all your wallet transactions and payment activity.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          {error}
          <button onClick={fetchTransactions} className="ml-3 underline">
            Retry
          </button>
        </div>
      )}

      {!error && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div className="flex items-center gap-3">
              <ReceiptText className="text-blue-600" size={22} />
              <div>
                <h2 className="font-semibold text-slate-900">
                  All Transactions
                </h2>
                <p className="text-sm text-slate-500">
                  {transactions.length} transaction(s)
                </p>
              </div>
            </div>
          </div>

          {transactions.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No transactions found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Amount</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {transactions.map((transaction) => {
                    const isSent =
                      transaction.senderEmail.toLowerCase() ===
                      email.toLowerCase();

                    const successful =
                      transaction.status.toUpperCase() === "SUCCESS";

                    return (
                      <tr key={transaction.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-900">
                            {isSent ? "Money sent" : "Money received"}
                          </p>
                          <p className="text-xs text-slate-500">
                            ID: #{transaction.id}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm">
                            {isSent ? (
                              <ArrowUpRight size={17} className="text-red-500" />
                            ) : (
                              <ArrowDownLeft size={17} className="text-green-600" />
                            )}
                            {isSent ? "Outgoing" : "Incoming"}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {formatDate(transaction.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              successful
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {transaction.status}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right font-semibold text-slate-900">
                          {formatCurrency(transaction.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
