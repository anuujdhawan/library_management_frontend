import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Plus, Search, Trash2, Pencil } from 'lucide-react';

const normalizeRole = (role) => String(role || '').trim().toLowerCase();
const emptyBookForm = {
    title: '',
    author: '',
    isbn: '',
    category: '',
    publishedYear: '',
    totalCopies: 1,
    location: '',
};
const inputClass = 'w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition placeholder:text-text-secondary focus:border-primary focus:ring-4 focus:ring-primary/10';
const primaryButtonClass = 'inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60';
const secondaryButtonClass = 'inline-flex items-center justify-center rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-text-primary transition hover:bg-background';

const getStockBadgeClass = (book) => {
    if (book.availableCopies <= 0) return 'border border-error/20 bg-error/10 text-error';
    if (book.availableCopies < book.totalCopies) return 'border border-warning/20 bg-warning/10 text-warning';
    return 'border border-success/20 bg-success/10 text-success';
};

const Catalog = () => {
    const { user } = useContext(AuthContext);
    const [books, setBooks] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [showBookForm, setShowBookForm] = useState(false);
    const [editingBookId, setEditingBookId] = useState(null);
    const [bookForm, setBookForm] = useState(emptyBookForm);

    const isStaff = ['admin', 'librarian'].includes(normalizeRole(user?.role));

    useEffect(() => {
        if (user?.token) {
            fetchBooks();
        }
    }, [searchQuery, user?.token]);

    const fetchBooks = async () => {
        try {
            setLoading(true);
            const url = searchQuery ? `/api/books?keyword=${encodeURIComponent(searchQuery)}` : '/api/books';
            const res = await axios.get(url, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setBooks(res.data);
        } catch (error) {
            console.error('Failed to fetch books', error);
        } finally {
            setLoading(false);
        }
    };

    const closeBookForm = () => {
        setShowBookForm(false);
        setEditingBookId(null);
        setBookForm(emptyBookForm);
    };

    const openCreateForm = () => {
        setEditingBookId(null);
        setBookForm(emptyBookForm);
        setShowBookForm(true);
    };

    const openEditForm = (book) => {
        setEditingBookId(book._id);
        setBookForm({
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            category: book.category,
            publishedYear: book.publishedYear || '',
            totalCopies: book.totalCopies,
            location: book.location || '',
        });
        setShowBookForm(true);
    };

    const handleSaveBook = async (e) => {
        e.preventDefault();

        const payload = {
            ...bookForm,
            publishedYear: bookForm.publishedYear ? Number(bookForm.publishedYear) : undefined,
            totalCopies: Number(bookForm.totalCopies),
        };

        try {
            if (editingBookId) {
                await axios.put(`/api/books/${editingBookId}`, payload, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
            } else {
                await axios.post('/api/books', payload, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
            }

            closeBookForm();
            await fetchBooks();
        } catch (error) {
            alert(error.response?.data?.message || 'Error saving book');
        }
    };

    const handleDeleteBook = async (id) => {
        if (!window.confirm('Are you sure you want to delete this book?')) return;

        try {
            await axios.delete(`/api/books/${id}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setBooks((currentBooks) => currentBooks.filter((book) => book._id !== id));
        } catch (error) {
            alert(error.response?.data?.message || 'Error deleting book');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                        Catalog
                    </span>
                    <h2 className="mt-4 text-2xl font-semibold text-text-primary">Library Catalog</h2>
                    <p className="mt-2 text-sm text-text-secondary">Search, maintain, and review the current collection.</p>
                </div>

                <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
                    <div className="relative w-full lg:w-[360px]">
                        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                        <input
                            type="text"
                            placeholder="Search title, author, ISBN, category..."
                            className="w-full rounded-2xl border border-border bg-background py-3 pl-11 pr-4 text-sm text-text-primary outline-none transition placeholder:text-text-secondary focus:border-primary focus:ring-4 focus:ring-primary/10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    {isStaff && (
                        <button className={primaryButtonClass} onClick={openCreateForm}>
                            <Plus size={18} /> Add Book
                        </button>
                    )}
                </div>
            </div>

            {loading ? (
                <div className="rounded-[28px] border border-border bg-surface p-10 text-center text-sm text-text-secondary shadow-lg shadow-slate-950/5">
                    Loading books...
                </div>
            ) : books.length === 0 ? (
                <div className="rounded-[28px] border border-dashed border-border bg-surface p-10 text-center shadow-lg shadow-slate-950/5">
                    <h3 className="text-lg font-semibold text-text-primary">No books found</h3>
                    <p className="mt-2 text-sm text-text-secondary">Add the first book or adjust the search term.</p>
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {books.map((book) => (
                        <div
                            key={book._id}
                            className="flex h-full flex-col rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5 transition hover:-translate-y-1 hover:shadow-xl"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                        {book.category}
                                    </span>
                                    <h3 className="mt-4 text-xl font-semibold text-text-primary">{book.title}</h3>
                                    <p className="mt-1 text-sm text-text-secondary">by {book.author}</p>
                                </div>

                                {isStaff && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openEditForm(book)}
                                            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-background text-text-secondary transition hover:border-primary hover:text-primary"
                                            title="Edit Book"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteBook(book._id)}
                                            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-error/20 bg-error/10 text-error transition hover:bg-error hover:text-white"
                                            title="Delete Book"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStockBadgeClass(book)}`}>
                                    {book.availableCopies} / {book.totalCopies} Available
                                </span>
                            </div>

                            <div className="mt-6 grid gap-4 text-sm text-text-secondary sm:grid-cols-2">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">ISBN</p>
                                    <p className="mt-1 text-sm font-medium text-text-primary">{book.isbn}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">Published</p>
                                    <p className="mt-1 text-sm font-medium text-text-primary">{book.publishedYear || 'N/A'}</p>
                                </div>
                                <div className="sm:col-span-2">
                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">Location</p>
                                    <p className="mt-1 text-sm font-medium text-text-primary">{book.location || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showBookForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/45 px-4 py-6 backdrop-blur-sm">
                    <div className="max-h-full w-full max-w-2xl overflow-y-auto rounded-[28px] border border-border bg-surface p-6 shadow-2xl shadow-slate-950/15 sm:p-8">
                        <div className="mb-6">
                            <h3 className="text-2xl font-semibold text-text-primary">{editingBookId ? 'Update Book' : 'Add New Book'}</h3>
                            <p className="mt-2 text-sm text-text-secondary">Maintain accurate catalog records and stock information.</p>
                        </div>

                        <form onSubmit={handleSaveBook} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <input
                                    type="text"
                                    placeholder="Title*"
                                    required
                                    className={inputClass}
                                    value={bookForm.title}
                                    onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="Author*"
                                    required
                                    className={inputClass}
                                    value={bookForm.author}
                                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="ISBN (Unique)*"
                                    required
                                    className={inputClass}
                                    value={bookForm.isbn}
                                    onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="Category*"
                                    required
                                    className={inputClass}
                                    value={bookForm.category}
                                    onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                                />
                                <input
                                    type="number"
                                    placeholder="Published Year"
                                    min="0"
                                    className={inputClass}
                                    value={bookForm.publishedYear}
                                    onChange={(e) => setBookForm({ ...bookForm, publishedYear: e.target.value })}
                                />
                                <input
                                    type="number"
                                    placeholder="Total Copies*"
                                    min="1"
                                    required
                                    className={inputClass}
                                    value={bookForm.totalCopies}
                                    onChange={(e) => setBookForm({ ...bookForm, totalCopies: e.target.value })}
                                />
                            </div>
                            <input
                                type="text"
                                placeholder="Location (e.g., Aisle 4)"
                                className={inputClass}
                                value={bookForm.location}
                                onChange={(e) => setBookForm({ ...bookForm, location: e.target.value })}
                            />

                            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
                                <button type="button" className={secondaryButtonClass} onClick={closeBookForm}>Cancel</button>
                                <button type="submit" className={primaryButtonClass}>{editingBookId ? 'Update Book' : 'Save Book'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Catalog;
