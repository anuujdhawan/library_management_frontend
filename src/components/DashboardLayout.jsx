import { useContext, useState } from 'react';
import axios from 'axios';
import { Outlet, Navigate, NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Book, Users, LogOut, FileText } from 'lucide-react';

const normalizeRole = (role) => String(role || '').trim().toLowerCase();
const formatLabel = (value) => {
    const normalized = normalizeRole(value);
    return normalized ? normalized.charAt(0).toUpperCase() + normalized.slice(1) : '';
};

const inputClass = 'w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition placeholder:text-text-secondary focus:border-primary focus:ring-4 focus:ring-primary/10';
const primaryButtonClass = 'inline-flex items-center justify-center rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60';
const secondaryButtonClass = 'inline-flex items-center justify-center rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-text-primary transition hover:bg-background';
const surfacePanelClass = 'rounded-[28px] border border-border bg-surface shadow-lg shadow-slate-950/5';
const getNavItemClass = ({ isActive }) => `inline-flex min-w-max items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
    isActive
        ? 'bg-primary text-white shadow-lg shadow-primary/20'
        : 'text-text-secondary hover:bg-background hover:text-text-primary'
}`;

const DashboardLayout = () => {
    const { user, logout } = useContext(AuthContext);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const isStaff = ['admin', 'librarian'].includes(normalizeRole(user?.role));

    if (!user) {
        return <Navigate to="/login" />;
    }

    const firstName = user.name?.split(' ')[0] || 'User';

    const closePasswordModal = () => {
        setShowPasswordModal(false);
        setPasswordForm({
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
        });
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            alert('New password and confirm password do not match.');
            return;
        }

        try {
            setIsUpdatingPassword(true);
            const res = await axios.post('/api/auth/change-password', {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            alert(res.data.message || 'Password updated successfully.');
            closePasswordModal();
        } catch (error) {
            alert(error.response?.data?.message || 'Error updating password');
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 text-text-primary">
            <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col md:flex-row">
                <aside className="border-b border-border bg-surface md:sticky md:top-0 md:h-screen md:w-80 md:flex-shrink-0 md:border-b-0 md:border-r">
                    <div className="flex h-full flex-col gap-6 p-4 sm:p-6">
                        <div className={`${surfacePanelClass} overflow-hidden bg-gradient-to-br from-primary to-primary-hover p-6 text-white shadow-xl shadow-primary/20`}>
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    {/* <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/75">LibraryMS</p> */}
                                    <h2 className="mt-3 text-2xl font-semibold">Operations Hub</h2>
                                    <p className="mt-2 text-sm text-white/80">Manage access, catalog records, and circulation from one workspace.</p>
                                </div>
                                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
                                    {formatLabel(user.role)}
                                </span>
                            </div>
                        </div>

                        <nav className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible">
                            <NavLink to="/dashboard" end className={getNavItemClass}>
                                <LayoutDashboard size={20} />
                                <span>Overview</span>
                            </NavLink>

                            <NavLink to="/dashboard/books" className={getNavItemClass}>
                                <Book size={20} />
                                <span>Catalog</span>
                            </NavLink>

                            {isStaff && (
                                <>
                                    <NavLink to="/dashboard/transactions" className={getNavItemClass}>
                                        <FileText size={20} />
                                        <span>Circulation</span>
                                    </NavLink>
                                    <NavLink to="/dashboard/members" className={getNavItemClass}>
                                        <Users size={20} />
                                        <span>Users</span>
                                    </NavLink>
                                </>
                            )}
                        </nav>

                        <div className={`${surfacePanelClass} md:mt-auto`}>
                            <div className="space-y-5 p-5">
                                <div>
                                    <p className="text-lg font-semibold text-text-primary">{user.name}</p>
                                    <p className="mt-1 break-all text-sm text-text-secondary">{user.email}</p>
                                </div>

                                <div className="flex flex-col gap-3">
                                    <button onClick={() => setShowPasswordModal(true)} className={secondaryButtonClass}>
                                        Change Password
                                    </button>
                                    <button onClick={logout} className={`${primaryButtonClass} gap-2`}>
                                        <LogOut size={18} />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                <main className="flex-1">
                    <div className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
                        <header className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8 xl:flex-row xl:items-center xl:justify-between">
                            <div>
                                <p className="text-sm font-medium text-text-secondary">Dashboard</p>
                                <h3 className="mt-1 text-2xl font-semibold text-text-primary">Welcome back, {firstName}</h3>
                            </div>
                            <div className="rounded-2xl border border-border bg-surface px-4 py-3 shadow-sm shadow-slate-950/5">
                                <p className="text-sm text-text-secondary">Signed in as</p>
                                <p className="text-sm font-semibold text-text-primary">{formatLabel(user.role)}</p>
                            </div>
                        </header>
                    </div>

                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        <Outlet />
                    </div>
                </main>
            </div>

            {showPasswordModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/45 px-4 py-6 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-[28px] border border-border bg-surface p-6 shadow-2xl shadow-slate-950/15 sm:p-8">
                        <div className="mb-6">
                            <h3 className="text-2xl font-semibold text-text-primary">Change Password</h3>
                            <p className="mt-2 text-sm text-text-secondary">Update your account password securely.</p>
                        </div>

                        <form onSubmit={handlePasswordChange} className="space-y-4">
                            <input
                                type="password"
                                required
                                placeholder="Current password"
                                className={inputClass}
                                value={passwordForm.currentPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                            />
                            <input
                                type="password"
                                required
                                minLength="6"
                                placeholder="New password"
                                className={inputClass}
                                value={passwordForm.newPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                            />
                            <input
                                type="password"
                                required
                                minLength="6"
                                placeholder="Confirm new password"
                                className={inputClass}
                                value={passwordForm.confirmPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                            />

                            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
                                <button type="button" className={secondaryButtonClass} onClick={closePasswordModal}>
                                    Cancel
                                </button>
                                <button type="submit" className={primaryButtonClass} disabled={isUpdatingPassword}>
                                    {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardLayout;
