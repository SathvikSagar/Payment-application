
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowDownLeft,
  Send,
  Wallet,
  RefreshCw,
} from "lucide-react";

import StatCard from "../components/StatCard";
import api from "../services/api";
import { getCurrentUser, type CurrentUser } from "../services/userService";

interface WalletResponse {
  balance: number;
}

interface Transaction {
  id: number;
  senderEmail: string;
  receiverEmail: string;
  amount: number;
  status: string;
  createdAt: string;
}

export default function Dashboard() {
	
  const navigate = useNavigate();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [userResponse, walletResponse, transactionResponse] =
        await Promise.all([
          getCurrentUser(),
          api.get<WalletResponse>("/wallet"),
          api.get<Transaction[]>("/wallet/transactions"),
        ]);

      setUser(userResponse);
      setBalance(Number(walletResponse.data.balance));
      setTransactions(transactionResponse.data);
	  } catch (err: any) {
	    console.error("Dashboard API Error:", err);

	    console.error("Failed URL:", err.config?.url);
	    console.error("HTTP Status:", err.response?.status);
	    console.error("Backend Response:", err.response?.data);

	    setError(
	      `Dashboard loading failed: ${
	        err.response?.status || err.message
	      }`
	    );
	  } finally {
	    setLoading(false);
	  }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const currentUserEmail = user?.email.toLowerCase();

  const totalSent = transactions
    .filter(
      (transaction) =>
        transaction.senderEmail.toLowerCase() === currentUserEmail &&
        transaction.status === "SUCCESS"
    )
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const totalReceived = transactions
    .filter(
      (transaction) =>
        transaction.receiverEmail.toLowerCase() === currentUserEmail &&
        transaction.status === "SUCCESS"
    )
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-500">Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="text-red-700">{error}</p>
        <button
          onClick={loadDashboard}
          className="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-8">

      {/* Personalized heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {user?.name}!
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {user?.email} · {user?.role}
          </p>
        </div>

        <button
          onClick={() => navigate("/transfers")}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Send size={17} />
          Send Money
        </button>
      </div>

     

	  {/* Wallet balance */}
	  <div className="w-full min-w-0 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-6 text-white shadow-lg sm:p-7">
	    <div className="flex items-center gap-2 text-blue-100">
	      <Wallet size={20} />
	      <span className="text-sm">Available Balance</span>
	    </div>

	    <h2 className="mt-4 break-words text-3xl font-bold sm:text-4xl">
	      {formatCurrency(balance)}
	    </h2>

	    <p className="mt-3 text-sm text-blue-100">
	      Your current wallet balance
	    </p>
	  </div>


      {/* Real transaction statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Received"
          amount={formatCurrency(totalReceived)}
          description="Successful incoming transfers"
          icon="↙️"
        />

        <StatCard
          title="Total Sent"
          amount={formatCurrency(totalSent)}
          description="Successful outgoing transfers"
          icon="↗️"
        />

        <StatCard
          title="Total Transactions"
          amount={String(transactions.length)}
          description="All wallet transactions"
          icon="↔️"
        />
      </div>

      {/* Recent transactions */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Transactions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your latest wallet activity
            </p>
          </div>

		  <button
		    onClick={() => navigate("/transactions")}
		    className="text-sm font-semibold text-blue-600 hover:text-blue-700"
		  >
		    View all
		  </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Recipient / Sender</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>

            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No transactions yet. Start by sending money!
                  </td>
                </tr>
              ) : (
                [...transactions]
                  .sort(
                    (a, b) =>
                      new Date(b.createdAt).getTime() -
                      new Date(a.createdAt).getTime()
                  )
                  .slice(0, 5)
                  .map((transaction) => {
                    const sent =
                      transaction.senderEmail.toLowerCase() ===
                      currentUserEmail;

                    const counterparty = sent
                      ? transaction.receiverEmail
                      : transaction.senderEmail;

                    return (
                      <tr
                        key={transaction.id}
                        className="border-t border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800">
                            {counterparty}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-slate-600">
                          <span className="flex items-center gap-2">
                            {sent ? (
                              <ArrowUpRight
                                size={17}
                                className="text-red-500"
                              />
                            ) : (
                              <ArrowDownLeft
                                size={17}
                                className="text-green-600"
                              />
                            )}
                            {sent ? "Money sent" : "Money received"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-slate-500">
                          {formatDate(transaction.createdAt)}
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                            {transaction.status}
                          </span>
                        </td>

                        <td
                          className={`px-6 py-4 text-right font-semibold ${
                            sent ? "text-red-500" : "text-green-600"
                          }`}
                        >
                          {sent ? "-" : "+"}
                          {formatCurrency(Number(transaction.amount))}
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>

          </table>
        </div>
      </div>
    </div>
  );
}
