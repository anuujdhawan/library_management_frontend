import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const normalizeValue = (value) => String(value || '').trim().toLowerCase();
const formatCurrency = (value) => `$${Number(value || 0).toFixed(2)}`;
const primaryButtonClass = 'inline-flex items-center justify-center rounded-2xl bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60';

const metricToneClasses = [
    'bg-primary/10 text-primary',
    'bg-secondary/10 text-secondary',
    'bg-warning/10 text-warning',
    'bg-error/10 text-error',
];

const Overview = () => {
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [staffOverview, setStaffOverview] = useState({ books: [], users: [], transactions: [] });
    const [memberHistory, setMemberHistory] = useState([]);

    const currentRole = normalizeValue(user?.role);
    const isStaff = ['admin', 'librarian'].includes(currentRole);

    useEffect(() => {
        if (user?.token) {
            fetchOverview();
        }
    }, [user?.token, isStaff]);

    const authConfig = {
        headers: { Authorization: `Bearer ${user.token}` }
    };

    const fetchOverview = async () => {
        try {
            setLoading(true);

            if (isStaff) {
                const [booksRes, usersRes, transactionsRes] = await Promise.all([
                    axios.get('/api/books', authConfig),
                    axios.get('/api/users', authConfig),
                    axios.get('/api/transactions', authConfig),
                ]);

                setStaffOverview({
                    books: booksRes.data,
                    users: usersRes.data,
                    transactions: transactionsRes.data,
                });
            } else {
                const historyRes = await axios.get('/api/transactions/my-history', authConfig);
                setMemberHistory(historyRes.data);
            }
        } catch (error) {
            console.error('Failed to load overview data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRenew = async (transactionId) => {
        try {
            await axios.post('/api/transactions/renew', { transactionId, extraDays: 7 }, authConfig);
            await fetchOverview();
            alert('Book renewed successfully.');
        } catch (error) {
            alert(error.response?.data?.message || 'Error renewing book');
        }
    };

    if (loading) {
        return (
            <div className="rounded-[28px] border border-border bg-surface p-10 text-center text-sm text-text-secondary shadow-lg shadow-slate-950/5">
                Loading dashboard...
            </div>
        );
    }

    if (isStaff) {
        const managedUsers = staffOverview.users.filter((managedUser) => normalizeValue(managedUser.role) !== 'admin');
        const members = managedUsers.filter((managedUser) => normalizeValue(managedUser.role) === 'member');
        const activeTransactions = staffOverview.transactions.filter((transaction) => normalizeValue(transaction.status) !== 'returned');
        const overdueTransactions = staffOverview.transactions.filter((transaction) => transaction.isOverdue);
        const recentTransactions = staffOverview.transactions.slice(0, 6);

        return (
            <div className="space-y-6">
                <div className="overflow-hidden rounded-[28px] border border-border bg-surface shadow-lg shadow-slate-950/5">
                    <div className="bg-gradient-to-r from-primary via-primary-hover to-primary p-6 text-white sm:p-8">
                        <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]">
                            Staff Overview
                        </span>
                        <h2 className="mt-4 text-3xl font-semibold">Dashboard Overview</h2>
                        <p className="mt-2 max-w-2xl text-sm text-white/80">Operational reporting for books, members, and circulation activity.</p>
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        { label: 'Total Books', value: staffOverview.books.length },
                        { label: 'Registered Members', value: members.length },
                        { label: 'Active Loans', value: activeTransactions.length },
                        { label: 'Overdue Books', value: overdueTransactions.length },
                    ].map((item, index) => (
                        <div key={item.label} className="rounded-[28px] border border-border bg-surface p-5 shadow-lg shadow-slate-950/5">
                            <div className={`inline-flex rounded-2xl px-3 py-2 text-xs font-semibold ${metricToneClasses[index]}`}>
                                {item.label}
                            </div>
                            <strong className="mt-5 block text-3xl font-semibold text-text-primary">{item.value}</strong>
                        </div>
                    ))}
                </div>

                <div className="grid gap-6 2xl:grid-cols-2">
                    <section className="rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5">
                        <div className="mb-6">
                            <h3 className="text-xl font-semibold text-text-primary">Overdue Report</h3>
                            <p className="mt-1 text-sm text-text-secondary">Books that require follow-up and possible fine collection.</p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-border text-left">
                                <thead>
                                    <tr className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">
                                        <th className="px-4 py-3">Book</th>
                                        <th className="px-4 py-3">Member</th>
                                        <th className="px-4 py-3">Due Date</th>
                                        <th className="px-4 py-3">Current Fine</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {overdueTransactions.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="px-4 py-10 text-center text-sm text-text-secondary">No overdue books.</td>
                                        </tr>
                                    ) : (
                                        overdueTransactions.map((transaction) => (
                                            <tr key={transaction._id}>
                                                <td className="px-4 py-4 text-sm font-medium text-text-primary">{transaction.book?.title || 'Unknown book'}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{transaction.member?.name || 'Unknown member'}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{new Date(transaction.dueDate).toLocaleDateString()}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{formatCurrency(transaction.currentFineAmount)}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5">
                        <div className="mb-6">
                            <h3 className="text-xl font-semibold text-text-primary">User Activity Log</h3>
                            <p className="mt-1 text-sm text-text-secondary">Recent issue, renewal, and return events across the library.</p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-border text-left">
                                <thead>
                                    <tr className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">
                                        <th className="px-4 py-3">Book</th>
                                        <th className="px-4 py-3">Member</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Handled By</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {recentTransactions.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="px-4 py-10 text-center text-sm text-text-secondary">No transaction activity yet.</td>
                                        </tr>
                                    ) : (
                                        recentTransactions.map((transaction) => (
                                            <tr key={transaction._id}>
                                                <td className="px-4 py-4 text-sm font-medium text-text-primary">{transaction.book?.title || 'Unknown book'}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{transaction.member?.name || 'Unknown member'}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{transaction.isOverdue ? 'Overdue' : transaction.status}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{transaction.issuedBy?.name || 'System'}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        );
    }

    const activeLoans = memberHistory.filter((transaction) => normalizeValue(transaction.status) !== 'returned');
    const overdueLoans = activeLoans.filter((transaction) => transaction.isOverdue);
    const outstandingFineTotal = memberHistory.reduce((total, transaction) => {
        if (transaction.finePaid) return total;

        const fineAmount = normalizeValue(transaction.status) === 'returned'
            ? transaction.fineAmount
            : transaction.currentFineAmount;

        return total + Number(fineAmount || 0);
    }, 0);

    return (
        <div className="space-y-6">
            <div className="overflow-hidden rounded-[28px] border border-border bg-surface shadow-lg shadow-slate-950/5">
                <div className="bg-gradient-to-r from-secondary via-primary to-primary-hover p-6 text-white sm:p-8">
                    <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]">
                        Member Overview
                    </span>
                    <h2 className="mt-4 text-3xl font-semibold">My Library Overview</h2>
                    <p className="mt-2 max-w-2xl text-sm text-white/80">Track your current loans, renew eligible books, and review fines.</p>
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    { label: 'Total Borrowed', value: memberHistory.length },
                    { label: 'Active Loans', value: activeLoans.length },
                    { label: 'Overdue Loans', value: overdueLoans.length },
                    { label: 'Outstanding Fines', value: formatCurrency(outstandingFineTotal) },
                ].map((item, index) => (
                    <div key={item.label} className="rounded-[28px] border border-border bg-surface p-5 shadow-lg shadow-slate-950/5">
                        <div className={`inline-flex rounded-2xl px-3 py-2 text-xs font-semibold ${metricToneClasses[index]}`}>
                            {item.label}
                        </div>
                        <strong className="mt-5 block text-3xl font-semibold text-text-primary">{item.value}</strong>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 2xl:grid-cols-2">
                <section className="rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5">
                    <div className="mb-6">
                        <h3 className="text-xl font-semibold text-text-primary">Current Loans</h3>
                        <p className="mt-1 text-sm text-text-secondary">Renew eligible books before they become overdue.</p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-border text-left">
                            <thead>
                                <tr className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">
                                    <th className="px-4 py-3">Book</th>
                                    <th className="px-4 py-3">Due Date</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Current Fine</th>
                                    <th className="px-4 py-3">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {activeLoans.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-10 text-center text-sm text-text-secondary">You do not have any active loans.</td>
                                    </tr>
                                ) : (
                                    activeLoans.map((transaction) => (
                                        <tr key={transaction._id}>
                                            <td className="px-4 py-4 text-sm font-medium text-text-primary">{transaction.book?.title || 'Unknown book'}</td>
                                            <td className="px-4 py-4 text-sm text-text-secondary">{new Date(transaction.dueDate).toLocaleDateString()}</td>
                                            <td className="px-4 py-4 text-sm text-text-secondary">{transaction.isOverdue ? 'Overdue' : transaction.status}</td>
                                            <td className="px-4 py-4 text-sm text-text-secondary">{formatCurrency(transaction.currentFineAmount)}</td>
                                            <td className="px-4 py-4">
                                                <button
                                                    type="button"
                                                    className={primaryButtonClass}
                                                    disabled={transaction.isOverdue}
                                                    onClick={() => handleRenew(transaction._id)}
                                                >
                                                    Renew +7 days
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5">
                    <div className="mb-6">
                        <h3 className="text-xl font-semibold text-text-primary">Borrowing History</h3>
                        <p className="mt-1 text-sm text-text-secondary">Review previous borrowing records and returned-book fines.</p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-border text-left">
                            <thead>
                                <tr className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">
                                    <th className="px-4 py-3">Book</th>
                                    <th className="px-4 py-3">Issue Date</th>
                                    <th className="px-4 py-3">Return Date</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Fine</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {memberHistory.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-10 text-center text-sm text-text-secondary">No borrowing history found.</td>
                                    </tr>
                                ) : (
                                    memberHistory.map((transaction) => (
                                        <tr key={transaction._id}>
                                            <td className="px-4 py-4 text-sm font-medium text-text-primary">{transaction.book?.title || 'Unknown book'}</td>
                                            <td className="px-4 py-4 text-sm text-text-secondary">{new Date(transaction.issueDate).toLocaleDateString()}</td>
                                            <td className="px-4 py-4 text-sm text-text-secondary">{transaction.returnDate ? new Date(transaction.returnDate).toLocaleDateString() : 'Not returned'}</td>
                                            <td className="px-4 py-4 text-sm text-text-secondary">{transaction.isOverdue ? 'Overdue' : transaction.status}</td>
                                            <td className="px-4 py-4 text-sm text-text-secondary">{formatCurrency(normalizeValue(transaction.status) === 'returned' ? transaction.fineAmount : transaction.currentFineAmount)}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Overview;
