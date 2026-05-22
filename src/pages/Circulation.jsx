import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { RefreshCw, CheckCircle, RotateCw } from 'lucide-react';

const normalizeValue = (value) => String(value || '').trim().toLowerCase();
const inputClass = 'w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10';
const primaryButtonClass = 'inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60';

const getStatusBadgeClass = (transaction) => {
    if (transaction.isOverdue) return 'border border-error/20 bg-error/10 text-error';
    return 'border border-success/20 bg-success/10 text-success';
};

const Circulation = () => {
    const { user } = useContext(AuthContext);
    const [books, setBooks] = useState([]);
    const [members, setMembers] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [issueData, setIssueData] = useState({ bookId: '', memberId: '', daysToReturn: 14 });
    const [processingId, setProcessingId] = useState('');

    useEffect(() => {
        if (user?.token) {
            fetchData();
        }
    }, [user?.token]);

    const authConfig = {
        headers: { Authorization: `Bearer ${user.token}` }
    };

    const fetchData = async () => {
        try {
            setLoading(true);
            const [booksRes, membersRes, transactionsRes] = await Promise.all([
                axios.get('/api/books', authConfig),
                axios.get('/api/users?role=Member', authConfig),
                axios.get('/api/transactions?activeOnly=true', authConfig),
            ]);

            setBooks(booksRes.data);
            setMembers(membersRes.data.filter((member) => normalizeValue(member.status) === 'active'));
            setTransactions(transactionsRes.data);
        } catch (error) {
            console.error('Failed to load circulation data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleIssueBook = async (e) => {
        e.preventDefault();

        try {
            await axios.post('/api/transactions/issue', issueData, authConfig);
            setIssueData({ bookId: '', memberId: '', daysToReturn: 14 });
            await fetchData();
            alert('Book issued successfully.');
        } catch (error) {
            alert(error.response?.data?.message || 'Error issuing book');
        }
    };

    const handleReturnBook = async (transactionId) => {
        try {
            setProcessingId(transactionId);
            const res = await axios.post('/api/transactions/return', { transactionId }, authConfig);
            const msg = res.data.fineAmount > 0
                ? `Book returned successfully. Late fine applied: $${res.data.fineAmount}`
                : 'Book returned successfully with no fines.';
            await fetchData();
            alert(msg);
        } catch (error) {
            alert(error.response?.data?.message || 'Error returning book');
        } finally {
            setProcessingId('');
        }
    };

    const handleRenewBook = async (transactionId) => {
        try {
            setProcessingId(transactionId);
            await axios.post('/api/transactions/renew', { transactionId, extraDays: 7 }, authConfig);
            await fetchData();
            alert('Book renewed successfully.');
        } catch (error) {
            alert(error.response?.data?.message || 'Error renewing book');
        } finally {
            setProcessingId('');
        }
    };

    const availableBooks = books.filter((book) => book.availableCopies > 0);

    return (
        <div className="space-y-6">
            <div className="rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5">
                <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                    Circulation
                </span>
                <h2 className="mt-4 text-2xl font-semibold text-text-primary">Circulation Desk</h2>
                <p className="mt-2 text-sm text-text-secondary">Issue, renew, and return books from live records.</p>
            </div>

            {loading ? (
                <div className="rounded-[28px] border border-border bg-surface p-10 text-center text-sm text-text-secondary shadow-lg shadow-slate-950/5">
                    Loading circulation data...
                </div>
            ) : (
                <>
                    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                        <div className="rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5">
                            <div className="flex items-start gap-3">
                                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                                    <RefreshCw size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-text-primary">Issue Book</h3>
                                    <p className="mt-1 text-sm text-text-secondary">Assign an available book to an active member.</p>
                                </div>
                            </div>

                            <form onSubmit={handleIssueBook} className="mt-6 grid gap-4">
                                <label className="block">
                                    <span className="mb-2 block text-sm font-medium text-text-primary">Book</span>
                                    <select
                                        required
                                        className={inputClass}
                                        value={issueData.bookId}
                                        onChange={(e) => setIssueData({ ...issueData, bookId: e.target.value })}
                                    >
                                        <option value="">Select a book</option>
                                        {availableBooks.map((book) => (
                                            <option key={book._id} value={book._id}>
                                                {book.title} ({book.availableCopies} available)
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-sm font-medium text-text-primary">Member</span>
                                    <select
                                        required
                                        className={inputClass}
                                        value={issueData.memberId}
                                        onChange={(e) => setIssueData({ ...issueData, memberId: e.target.value })}
                                    >
                                        <option value="">Select a member</option>
                                        {members.map((member) => (
                                            <option key={member._id} value={member._id}>
                                                {member.name} ({member.email})
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-sm font-medium text-text-primary">Days to Return</span>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        max="30"
                                        className={inputClass}
                                        value={issueData.daysToReturn}
                                        onChange={(e) => setIssueData({ ...issueData, daysToReturn: Number(e.target.value) })}
                                    />
                                </label>

                                <button type="submit" className={primaryButtonClass} disabled={!availableBooks.length || !members.length}>
                                    Process Issue
                                </button>

                                {(!availableBooks.length || !members.length) && (
                                    <div className="rounded-2xl border border-warning/20 bg-warning/10 px-4 py-3 text-sm text-text-secondary">
                                        {!availableBooks.length
                                            ? 'No books are currently available for issuing.'
                                            : 'No active members are available for issuing.'}
                                    </div>
                                )}
                            </form>
                        </div>

                        <div className="rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5">
                            <div className="flex items-start gap-3">
                                <div className="rounded-2xl bg-secondary/10 p-3 text-secondary">
                                    <CheckCircle size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-text-primary">Live Status</h3>
                                    <p className="mt-1 text-sm text-text-secondary">Operational summary for the current circulation queue.</p>
                                </div>
                            </div>

                            <div className="mt-6 grid gap-3">
                                <div className="flex items-center justify-between rounded-2xl bg-background px-4 py-4">
                                    <span className="text-sm text-text-secondary">Available books</span>
                                    <strong className="text-lg text-text-primary">{availableBooks.length}</strong>
                                </div>
                                <div className="flex items-center justify-between rounded-2xl bg-background px-4 py-4">
                                    <span className="text-sm text-text-secondary">Active members</span>
                                    <strong className="text-lg text-text-primary">{members.length}</strong>
                                </div>
                                <div className="flex items-center justify-between rounded-2xl bg-background px-4 py-4">
                                    <span className="text-sm text-text-secondary">Open loans</span>
                                    <strong className="text-lg text-text-primary">{transactions.length}</strong>
                                </div>
                                <div className="flex items-center justify-between rounded-2xl bg-background px-4 py-4">
                                    <span className="text-sm text-text-secondary">Overdue loans</span>
                                    <strong className="text-lg text-text-primary">{transactions.filter((transaction) => transaction.isOverdue).length}</strong>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h3 className="text-xl font-semibold text-text-primary">Active Loans</h3>
                                <p className="mt-1 text-sm text-text-secondary">Return or renew current issues without using manual IDs.</p>
                            </div>
                        </div>

                        <div className="mt-6 overflow-x-auto">
                            <table className="min-w-full divide-y divide-border text-left">
                                <thead>
                                    <tr className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">
                                        <th className="px-4 py-3">Book</th>
                                        <th className="px-4 py-3">Member</th>
                                        <th className="px-4 py-3">Issued</th>
                                        <th className="px-4 py-3">Due</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Fine</th>
                                        <th className="px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {transactions.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="px-4 py-10 text-center text-sm text-text-secondary">No active loans.</td>
                                        </tr>
                                    ) : (
                                        transactions.map((transaction) => (
                                            <tr key={transaction._id} className="align-top">
                                                <td className="px-4 py-4 text-sm font-medium text-text-primary">{transaction.book?.title || 'Unknown book'}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{transaction.member?.name || 'Unknown member'}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{new Date(transaction.issueDate).toLocaleDateString()}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{new Date(transaction.dueDate).toLocaleDateString()}</td>
                                                <td className="px-4 py-4 text-sm">
                                                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(transaction)}`}>
                                                        {transaction.isOverdue ? 'Overdue' : transaction.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">${transaction.currentFineAmount || 0}</td>
                                                <td className="px-4 py-4">
                                                    <div className="flex flex-col gap-2 sm:flex-row">
                                                        <button
                                                            type="button"
                                                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-secondary px-3 py-2 text-xs font-semibold text-white transition hover:bg-success disabled:cursor-not-allowed disabled:opacity-60"
                                                            onClick={() => handleReturnBook(transaction._id)}
                                                            disabled={processingId === transaction._id}
                                                        >
                                                            <CheckCircle size={14} /> Return
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-background px-3 py-2 text-xs font-semibold text-text-primary transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
                                                            onClick={() => handleRenewBook(transaction._id)}
                                                            disabled={processingId === transaction._id || transaction.isOverdue}
                                                        >
                                                            <RotateCw size={14} /> Renew
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Circulation;
