import { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext.jsx';

function Login() {
  const { login, isAuthenticated } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { if (isAuthenticated) navigate('/dashboard'); }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      login(response.data.token);
      navigate('/dashboard');
    } catch (err) { setError(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-12 animate-fade-in-up">
      <div className="card w-full max-w-md p-8">
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="inline-flex p-3 rounded-lg mb-4 bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] transition-transform hover:scale-105"><LogIn size={28} className="text-white" /></div>
          <h1 className="text-h1 mb-2">Welcome Back</h1>
          <p className="text-body text-neutral-600 dark:text-neutral-400">Sign in to access your snippets</p>
        </div>

        {error && <div className="p-3 rounded-lg mb-6 flex items-center gap-2 animate-fade-in bg-red-50 border border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400"><AlertCircle size={16} /><span className="text-sm">{error}</span></div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
            <label htmlFor="login-email" className="label">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400"><Mail size={16} /></div>
              <input id="login-email" type="email" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} required placeholder="Enter your email" className="input pl-10" />
            </div>
          </div>

          <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <label htmlFor="login-password" className="label">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400"><Lock size={16} /></div>
              <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your password" className="input pl-10 pr-12" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-[#FF5F1F] transition-colors">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? (<><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signing In... </>) : (<><LogIn size={16} /> Sign In </>)}
          </button>
        </form>

        <p className="mt-6 text-center text-body-sm text-neutral-600 dark:text-neutral-400 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>Don't have an account? <Link to="/register" className="font-medium text-[#FF5F1F] hover:text-[#E64D10] dark:text-[#FF854D] dark:hover:text-[#FF5F1F] underline">Sign up</Link></p>

        <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-border-primary animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
          <p className="text-caption text-center text-neutral-500 dark:text-neutral-400">Secure login with JWT authentication</p>
        </div>
      </div>
    </div>
  );
}

export default Login;