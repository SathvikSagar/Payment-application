import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Send,
  Plus,
  Wallet,
} from "lucide-react";

import StatCard from "../components/StatCard";

const transactions = [
  {
    name: "Rahul Sharma",
    email: "rahul@example.com",
    type: "Money sent",
    amount: "-₹1,500.00",
    status: "Completed",
    date: "19 Dec 2026",
    sent: true,
  },
  {
    name: "Priya Reddy",
    email: "priya@example.com",
    type: "Money received",
    amount: "+₹3,000.00",
    status: "Completed",
    date: "18 Dec 2026",
    sent: false,
  },
  {
    name: "Amit Kumar",
    email: "amit@example.com",
    type: "Money sent",
    amount: "-₹750.00",
    status: "Completed",
    date: "17 Dec 2026",
    sent: true,
  },
];

export default function Dashboard() {
	const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here's your financial overview.
          </p>
        </div>

		<button
		  onClick={() => navigate("/transfers")}
		  className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
		>
          Send Money
        </button>
      </div>

      {/* Wallet balance */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white shadow-lg">
        <div className="flex items-center gap-2 text-blue-100">
          <Wallet size={20} />
          <span className="text-sm">Available Balance</span>
        </div>

        <h2 className="mt-4 text-4xl font-bold">
          ₹25,450.00
        </h2>

        <p className="mt-3 text-sm text-blue-100">
          Your current wallet balance
        </p>

		<button
		  onClick={() => navigate("/wallet")}
		  className="mt-6 flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
		>
          Add Money
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <StatCard
          title="Total Received"
          amount="₹42,500"
          description="Total incoming transfers"
          icon="↙️"
        />

        <StatCard
          title="Total Sent"
          amount="₹17,050"
          description="Total outgoing transfers"
          icon="↗️"
        />

        <StatCard
          title="Total Transactions"
          amount="28"
          description="All wallet transactions"
          icon="💳"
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
              {transactions.map((transaction, index) => (
                <tr
                  key={index}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-800">
                      {transaction.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {transaction.email}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    <span className="flex items-center gap-2">
                      {transaction.sent ? (
                        <ArrowUpRight size={17} className="text-red-500" />
                      ) : (
                        <ArrowDownLeft size={17} className="text-green-600" />
                      )}
                      {transaction.type}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-500">
                    {transaction.date}
                  </td>

                  <td className="px-6 py-4">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      {transaction.status}
                    </span>
                  </td>

                  <td
                    className={`px-6 py-4 text-right font-semibold ${
                      transaction.sent
                        ? "text-red-500"
                        : "text-green-600"
                    }`}
                  >
                    {transaction.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
