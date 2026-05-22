import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { UserX, UserCheck, UserPlus, Search, KeyRound } from 'lucide-react';

const normalizeValue = (value) => String(value || '').trim().toLowerCase();
const formatLabel = (value) => {
    const normalized = normalizeValue(value);
    return normalized ? normalized.charAt(0).toUpperCase() + normalized.slice(1) : '';
};

const emptyUserForm = {
    name: '',
    email: '',
    password: '',
    role: 'Member',
};
const inputClass = 'w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition placeholder:text-text-secondary focus:border-primary focus:ring-4 focus:ring-primary/10';
const primaryButtonClass = 'inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60';
const secondaryButtonClass = 'inline-flex items-center justify-center rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-text-primary transition hover:bg-background';

const getStatusBadgeClass = (status) => {
    const normalizedStatus = normalizeValue(status);
    if (normalizedStatus === 'active') return 'border border-success/20 bg-success/10 text-success';
    return 'border border-warning/20 bg-warning/10 text-warning';
};

const Members = () => {
    const { user } = useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showCreateUserModal, setShowCreateUserModal] = useState(false);
    const [userForm, setUserForm] = useState(emptyUserForm);
    const [resetPasswordState, setResetPasswordState] = useState({
        userId: '',
        userName: '',
        newPassword: '',
    });

    const currentRole = normalizeValue(user?.role);
    const isStaff = ['admin', 'librarian'].includes(currentRole);
    const isAdmin = currentRole === 'admin';

    useEffect(() => {
        if (isStaff) fetchUsers();
    }, [isStaff]);

    const closeCreateUserModal = () => {
        setShowCreateUserModal(false);
        setUserForm(emptyUserForm);
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/api/users', {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            const managedUsers = res.data.filter((managedUser) => normalizeValue(managedUser.role) !== 'admin');
            setUsers(managedUsers);
        } catch (error) {
            console.error('Failed to fetch users', error);
        } finally {
            setLoading(false);
        }
    };

    const createManagedUser = async (e) => {
        e.preventDefault();

        try {
            await axios.post('/api/users', {
                ...userForm,
                role: isAdmin ? userForm.role : 'Member',
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            closeCreateUserModal();
            await fetchUsers();
            alert('User created successfully.');
        } catch (error) {
            alert(error.response?.data?.message || 'Error creating user');
        }
    };

    const toggleStatus = async (userId, currentStatus) => {
        try {
            const newStatus = normalizeValue(currentStatus) === 'active' ? 'Suspended' : 'Active';
            const res = await axios.put(`/api/users/${userId}`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            setUsers((currentUsers) => currentUsers.map((managedUser) =>
                managedUser._id === userId ? { ...managedUser, ...res.data } : managedUser
            ));
        } catch (error) {
            alert(error.response?.data?.message || 'Error updating user status');
        }
    };

    const openResetPasswordModal = (managedUser) => {
        setResetPasswordState({
            userId: managedUser._id,
            userName: managedUser.name,
            newPassword: '',
        });
    };

    const closeResetPasswordModal = () => {
        setResetPasswordState({
            userId: '',
            userName: '',
            newPassword: '',
        });
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();

        try {
            const res = await axios.put(`/api/users/${resetPasswordState.userId}/password`, {
                newPassword: resetPasswordState.newPassword,
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            alert(res.data.message || 'Password reset successfully.');
            closeResetPasswordModal();
        } catch (error) {
            alert(error.response?.data?.message || 'Error resetting password');
        }
    };

    if (!isStaff) {
        return (
            <div className="rounded-[28px] border border-error/20 bg-error/10 p-6 text-sm font-medium text-error shadow-lg shadow-slate-950/5">
                Access Denied
            </div>
        );
    }

    const filteredUsers = users.filter((managedUser) => {
        const query = normalizeValue(searchQuery);
        if (!query) return true;

        return [
            managedUser.name,
            managedUser.email,
            managedUser.role,
            managedUser.status,
        ].some((value) => normalizeValue(value).includes(query));
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                        Users
                    </span>
                    <h2 className="mt-4 text-2xl font-semibold text-text-primary">User Management</h2>
                    <p className="mt-2 text-sm text-text-secondary">Create, review, and manage Member and Librarian accounts.</p>
                </div>

                <div className="relative w-full lg:w-[360px]">
                    <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                    <input
                        type="text"
                        placeholder="Search name, email, role, status..."
                        className="w-full rounded-2xl border border-border bg-background py-3 pl-11 pr-4 text-sm text-text-primary outline-none transition placeholder:text-text-secondary focus:border-primary focus:ring-4 focus:ring-primary/10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <button
                    type="button"
                    className={`${primaryButtonClass} lg:flex-shrink-0`}
                    onClick={() => setShowCreateUserModal(true)}
                >
                    <UserPlus size={18} />
                    Create User
                </button>
            </div>

            <div className="rounded-[28px] border border-border bg-surface p-6 shadow-lg shadow-slate-950/5">
                {loading ? (
                    <p className="py-10 text-center text-sm text-text-secondary">Loading users...</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-border text-left">
                            <thead>
                                <tr className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Joined</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-10 text-center text-sm text-text-secondary">No users found.</td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((managedUser) => {
                                        const normalizedStatus = normalizeValue(managedUser.status);

                                        return (
                                            <tr key={managedUser._id} className="align-top">
                                                <td className="px-4 py-4 text-sm font-medium text-text-primary">{managedUser.name}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{managedUser.email}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{formatLabel(managedUser.role)}</td>
                                                <td className="px-4 py-4 text-sm text-text-secondary">{new Date(managedUser.createdAt).toLocaleDateString()}</td>
                                                <td className="px-4 py-4 text-sm">
                                                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(managedUser.status)}`}>
                                                        {formatLabel(managedUser.status)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="flex flex-col gap-2 sm:flex-row">
                                                        <button
                                                            type="button"
                                                            className={`inline-flex items-center justify-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold text-white transition ${
                                                                normalizedStatus === 'active'
                                                                    ? 'bg-warning hover:bg-warning/90'
                                                                    : 'bg-secondary hover:bg-success'
                                                            }`}
                                                            onClick={() => toggleStatus(managedUser._id, managedUser.status)}
                                                        >
                                                            {normalizedStatus === 'active' ? <><UserX size={14} /> Suspend</> : <><UserCheck size={14} /> Activate</>}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-background px-3 py-2 text-xs font-semibold text-text-primary transition hover:border-primary hover:text-primary"
                                                            onClick={() => openResetPasswordModal(managedUser)}
                                                        >
                                                            <KeyRound size={14} /> Reset Password
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showCreateUserModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/45 px-4 py-6 backdrop-blur-sm">
                    <div className="w-full max-w-2xl rounded-[28px] border border-border bg-surface p-6 shadow-2xl shadow-slate-950/15 sm:p-8">
                        <div className="flex items-start gap-3">
                            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                                <UserPlus size={18} />
                            </div>
                            <div>
                                <h3 className="text-2xl font-semibold text-text-primary">Create User</h3>
                                <p className="mt-1 text-sm text-text-secondary">Create new library accounts without blocking the user table view.</p>
                            </div>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border border-border bg-background px-4 py-3">
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">Account Scope</p>
                                <p className="mt-2 text-sm font-medium text-text-primary">
                                    {isAdmin ? 'Create Member or Librarian accounts' : 'Create Member accounts'}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-border bg-background px-4 py-3">
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">Password Setup</p>
                                <p className="mt-2 text-sm font-medium text-text-primary">Temporary password must be at least 6 characters.</p>
                            </div>
                        </div>

                        <form onSubmit={createManagedUser} className="mt-6 grid gap-4 sm:grid-cols-2">
                            <label className="block">
                                <span className="mb-2 block text-sm font-medium text-text-primary">Full name</span>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter full name"
                                    className={inputClass}
                                    value={userForm.name}
                                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-2 block text-sm font-medium text-text-primary">Email address</span>
                                <input
                                    type="email"
                                    required
                                    placeholder="Enter email address"
                                    className={inputClass}
                                    value={userForm.email}
                                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                                />
                            </label>
                            <label className="block">
                                <span className="mb-2 block text-sm font-medium text-text-primary">Temporary password</span>
                                <input
                                    type="password"
                                    required
                                    minLength="6"
                                    placeholder="Enter temporary password"
                                    className={inputClass}
                                    value={userForm.password}
                                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                                />
                            </label>

                            {isAdmin ? (
                                <label className="block">
                                    <span className="mb-2 block text-sm font-medium text-text-primary">Role</span>
                                    <select
                                        className={inputClass}
                                        value={userForm.role}
                                        onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                                    >
                                        <option value="Member">Member</option>
                                        <option value="Librarian">Librarian</option>
                                    </select>
                                </label>
                            ) : (
                                <div className="rounded-2xl border border-warning/20 bg-warning/10 px-4 py-3 text-sm text-text-secondary sm:self-end">
                                    Librarians can create Member accounts only.
                                </div>
                            )}

                            <div className="flex flex-col gap-3 pt-2 sm:col-span-2 sm:flex-row sm:justify-end">
                                <button type="button" className={secondaryButtonClass} onClick={closeCreateUserModal}>
                                    Cancel
                                </button>
                                <button type="submit" className={primaryButtonClass}>
                                    Create User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {resetPasswordState.userId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/45 px-4 py-6 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-[28px] border border-border bg-surface p-6 shadow-2xl shadow-slate-950/15 sm:p-8">
                        <div className="mb-6">
                            <h3 className="text-2xl font-semibold text-text-primary">Reset Password</h3>
                            <p className="mt-2 text-sm text-text-secondary">Set a temporary password for {resetPasswordState.userName}.</p>
                        </div>

                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <input
                                type="password"
                                required
                                minLength="6"
                                placeholder="New temporary password"
                                className={inputClass}
                                value={resetPasswordState.newPassword}
                                onChange={(e) => setResetPasswordState({ ...resetPasswordState, newPassword: e.target.value })}
                            />

                            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
                                <button type="button" className={secondaryButtonClass} onClick={closeResetPasswordModal}>
                                    Cancel
                                </button>
                                <button type="submit" className={primaryButtonClass}>Reset Password</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Members;
