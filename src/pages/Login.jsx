import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Lock, Mail, ShieldCheck, User } from 'lucide-react';

const inputClass = 'w-full rounded-2xl border border-border bg-background py-3.5 pl-11 pr-4 text-sm text-text-primary outline-none transition placeholder:text-text-secondary focus:border-primary focus:ring-4 focus:ring-primary/10';
const primaryButtonClass = 'inline-flex w-full items-center justify-center rounded-2xl bg-primary px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const { login, register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const { name, email, password } = formData;
        let result;

        if (isLogin) {
            result = await login(email, password);
        } else {
            result = await register(name, email, password);
        }

        if (result.success) {
            navigate('/dashboard'); // Standard redirect
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/10 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto flex min-h-full max-w-6xl items-center">
                <div className="grid w-full overflow-hidden rounded-[32px] border border-border bg-surface shadow-2xl shadow-slate-950/10 lg:grid-cols-[1.05fr_0.95fr]">
                    <section className="hidden bg-gradient-to-br from-primary via-primary-hover to-primary p-10 text-white lg:flex lg:flex-col lg:justify-between">
                        <div>
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.24em]">
                                <ShieldCheck size={14} />
                                Secure Access
                            </span>
                            <h1 className="mt-6 max-w-md text-4xl font-semibold leading-tight">
                                Library operations, borrowing, and user access in one professional workspace.
                            </h1>
                            <p className="mt-4 max-w-lg text-sm leading-6 text-white/80">
                                Manage books, circulation, and member activity with role-based access for Admins, Librarians, and Members.
                            </p>
                        </div>

                        <div className="grid gap-4">
                            <div className="rounded-3xl border border-white/15 bg-white/10 p-5">
                                <p className="text-sm font-semibold">Controlled access</p>
                                <p className="mt-2 text-sm text-white/75">Each user sees only the features relevant to their role.</p>
                            </div>
                            <div className="rounded-3xl border border-white/15 bg-white/10 p-5">
                                <p className="text-sm font-semibold">Reliable circulation</p>
                                <p className="mt-2 text-sm text-white/75">Issue, renew, return, and track fines from live transaction records.</p>
                            </div>
                        </div>
                    </section>

                    <section className="p-6 sm:p-10">
                        <div className="mx-auto w-full max-w-md">
                            <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                                LibraryMS
                            </span>
                            <h2 className="mt-5 text-3xl font-semibold text-text-primary">
                                {isLogin ? 'Welcome back' : 'Create account'}
                            </h2>
                            <p className="mt-2 text-sm text-text-secondary">Access the Library Management System securely.</p>

                            {!isLogin && (
                                <div className="mt-5 rounded-2xl border border-warning/20 bg-warning/10 p-4 text-sm text-text-secondary">
                                    Public signup creates a Member account. If no Admin exists yet, the first signup becomes the Admin account.
                                </div>
                            )}

                            {error && (
                                <div className="mt-5 rounded-2xl border border-error/20 bg-error/10 px-4 py-3 text-sm font-medium text-error">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                                {!isLogin && (
                                    <label className="block">
                                        <span className="mb-2 block text-sm font-medium text-text-primary">Full name</span>
                                        <div className="relative">
                                            <User size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                                            <input
                                                type="text"
                                                name="name"
                                                placeholder="Enter your full name"
                                                className={inputClass}
                                                value={formData.name}
                                                onChange={handleChange}
                                                required={!isLogin}
                                            />
                                        </div>
                                    </label>
                                )}

                                <label className="block">
                                    <span className="mb-2 block text-sm font-medium text-text-primary">Email address</span>
                                    <div className="relative">
                                        <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder="Enter your email"
                                            className={inputClass}
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-sm font-medium text-text-primary">Password</span>
                                    <div className="relative">
                                        <Lock size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                                        <input
                                            type="password"
                                            name="password"
                                            placeholder="Enter your password"
                                            className={inputClass}
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </label>

                                <button type="submit" className={primaryButtonClass}>
                                    {isLogin ? 'Sign In' : 'Sign Up'}
                                </button>
                            </form>

                            <p className="mt-6 text-sm text-text-secondary">
                                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                                <button
                                    type="button"
                                    onClick={() => setIsLogin(!isLogin)}
                                    className="font-semibold text-primary transition hover:text-primary-hover"
                                >
                                    {isLogin ? 'Register' : 'Login'}
                                </button>
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Login;
