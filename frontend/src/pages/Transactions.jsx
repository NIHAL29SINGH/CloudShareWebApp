import DashboardLayout from "../layout/DashboardLayout.jsx";
import {useEffect, useState} from "react";
import {useAuth} from "@clerk/clerk-react";
import { apiClient } from "../util/apiClient.js";
import {apiEndpoints} from "../util/apiEndpoints.js";
import {AlertCircle, ArrowUpRight, CheckCircle2, Clock3, Receipt} from "lucide-react";
import {Link} from "react-router-dom";

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const {getToken} = useAuth();

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                setLoading(true);
                const token = await getToken();
                const response = await apiClient.get(
                    apiEndpoints.TRANSACTIONS,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                const txList = Array.isArray(response.data)
                    ? response.data
                    : Array.isArray(response.data?.transactions)
                        ? response.data.transactions
                        : [];
                setTransactions(txList);
                setError(null);
            } catch (error) {
                console.error("Error fetching transactions:", error);
                setError(
                    "Failed to load your transaction history. Please try again later."
                );
            } finally {
                setLoading(false);
            }
        };
        fetchTransactions();
    }, [getToken]);

    const formatDate = (dateString) => {
        const options = {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    // Format amount from paise to rupees
    const formatAmount = (amountInPaise) => {
        return `Rs.${(amountInPaise / 100).toFixed(2)}`;
    };

    return (
        <DashboardLayout activeMenu="Transactions">
            <div className="mx-auto max-w-[1200px] space-y-7">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">Account activity</p>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Transactions</h1>
                        <p className="mt-2 text-sm text-slate-500">A clear record of every credit purchase.</p>
                    </div>
                    <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 shadow-sm sm:self-auto">
                        <Receipt size={16} className="text-violet-600" />
                        {transactions.length} {transactions.length === 1 ? "payment" : "payments"}
                    </div>
                </div>

                {error && (
                    <div role="alert" className="flex items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-rose-700">
                        <AlertCircle size={20} />
                        <span>{error}</span>
                    </div>
                )}

                {loading ? (
                    <div className="surface-card flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
                        <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-violet-50"><span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" /></span>
                        <p className="font-semibold text-slate-800">Loading your transactions</p>
                        <p className="mt-1 text-sm text-slate-500">This will just take a moment.</p>
                    </div>
                ): transactions.length === 0 ? (
                    <div className="surface-card flex min-h-[340px] flex-col items-center justify-center px-6 py-12 text-center">
                        <span className="mb-5 grid h-16 w-16 place-items-center rounded-[22px] bg-violet-50 text-violet-600"><Receipt size={28} /></span>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">No transactions yet</h2>
                        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">When you purchase credits, your payment history and receipts will appear here.</p>
                        <Link to="/subscriptions" className="soft-button mt-6 inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/20 hover:-translate-y-0.5 hover:bg-violet-700">
                            Explore credit packs <ArrowUpRight size={16} />
                        </Link>
                    </div>
                ): (
                    <div className="surface-card overflow-hidden">
                        <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead className="border-b border-slate-100 bg-slate-50/80">
                                <tr>
                                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 sm:px-6">
                                        Date
                                    </th>
                                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 sm:px-6">
                                        Plan
                                    </th>
                                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 sm:px-6">
                                        Amount
                                    </th>
                                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 sm:px-6">
                                        Credits Added
                                    </th>
                                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 sm:px-6">
                                        Payment ID
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                            {transactions.map((transaction) => (
                                <tr key={transaction.id} className="file-row">
                                    <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                                        <div className="flex items-center gap-3">
                                            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={17} /></span>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-800">{formatDate(transaction.transactionDate)}</p>
                                                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400"><Clock3 size={11} /> Completed</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-700 sm:px-6">
                                        {transaction.planId === "premium"
                                            ? "Premium Plan"
                                            : transaction.planId === "ultimate"
                                                ? "Ultimate Plan"
                                                : "Basic Plan"}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-slate-900 sm:px-6">
                                        {formatAmount(transaction.amount)}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                                        <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">+{transaction.creditsAdded}</span>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-slate-400 sm:px-6">
                                        <span title={transaction.paymentId || "Not available"}>{transaction.paymentId
                                            ? `${transaction.paymentId.substring(0, 12)}…`
                                            : "N/A"}</span>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    )
}

export default Transactions;
