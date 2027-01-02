import { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, AlertCircle, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext.jsx';

function Register() {
  const { login, isAuthenticated } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const redirectTimeoutRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => { return () => { if (redirectTimeoutRef.current) clearTimeout(redirectTimeoutRef.current); }; }, []);
  useEffect(() => { if (isAuthenticated) navigate('/dashboard'); }, [isAuthenticated, navigate]);

  const validatePassword = (pass) => ({ length: pass.length >= 8, uppercase: /[A-Z]/.test(pass), lowercase: /[a-z]/.test(pass), number: /\d/.test(pass) });
  const passwordChecks = validatePassword(password);
  const passwordsMatch = password === confirmPassword && password.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    if (!Object.values(passwordChecks).every(c => c)) { setError('Password does not meet requirements'); return; }
    setLoading(true); setError('');
    try {
      const response = await axios.post('/api/auth/register', { username, email, password });
      setSuccess(true);
      redirectTimeoutRef.current = setTimeout(() => { login(response.data.token); navigate('/dashboard'); }, 1500);
    } catch (err) { setError(err.response?.data?.message || 'Registration failed. Please try again.'); setSuccess(false); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-12 animate-fade-in-up">
      <div className="card w-full max-w-md p-8">
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="inline-flex p-3 rounded-lg mb-4 bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] transition-transform hover:scale-105"><UserPlus size={28} className="text-white" /></div>
          <h1 className="text-h1 mb-2">Create Account</h1>
          <p className="text-body text-neutral-600 dark:text-neutral-400">Join thousands of developers</p>
        </div>

        {success && <div className="p-3 rounded-lg mb-6 flex items-center gap-2 animate-fade-in bg-green-50 border border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-700 dark:text-green-400"><CheckCircle size={16} /><span className="text-sm">Account created successfully!</span></div>}
        {error && <div className="p-3 rounded-lg mb-6 flex items-center gap-2 animate-fade-in bg-red-50 border border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400"><AlertCircle size={16} /><span className="text-sm">{error}</span></div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.05s' }}><label htmlFor="register-username" className="label">Username</label><div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400"><User size={16} /></div><input id="register-username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="Choose a username" className="input pl-10" /></div></div>

          <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}><label htmlFor="register-email" className="label">Email Address</label><div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400"><Mail size={16} /></div><input id="register-email" type="email" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} required placeholder="Enter your email" className="input pl-10" /></div></div>

          <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <label htmlFor="register-password" className="label">Password</label>
            <div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400"><Lock size={16} /></div><input id="register-password" type={showPassword ? 'text' : 'password'} value={password} autoComplete="new-password" onChange={(e) => setPassword(e.target.value)} required placeholder="Create a strong password" className="input pl-10 pr-12" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-[#FF5F1F] transition-colors">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
            {password && <div className="p-3 rounded-lg bg-neutral-100 dark:bg-neutral-900/30"><p className="text-caption font-medium mb-2 text-neutral-700 dark:text-neutral-300">Requirements:</p><div className="space-y-1">{Object.entries({ '8+ chars': passwordChecks.length, 'Uppercase': passwordChecks.uppercase, 'Lowercase': passwordChecks.lowercase, 'Number': passwordChecks.number }).map(([req, met]) => (<div key={req} className="flex items-center gap-2"><CheckCircle size={12} className={`transition-colors ${met ? 'text-green-500' : 'text-neutral-400'}`} /><span className={`text-caption transition-colors ${met ? 'text-green-500' : 'text-neutral-500 dark:text-neutral-400'}`}>{req}</span></div>))}</div></div>}
          </div>

          <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <label htmlFor="register-confirm-password" className="label">Confirm Password</label>
            <div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400"><Lock size={16} /></div><input id="register-confirm-password" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} autoComplete="new-password" onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="Confirm your password" className="input pl-10 pr-12" /><button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-[#FF5F1F] transition-colors">{showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
            {confirmPassword && <div className="flex items-center gap-2"><CheckCircle size={12} className={`transition-colors ${passwordsMatch ? 'text-green-500' : 'text-red-500'}`} /><span className={`text-caption transition-colors ${passwordsMatch ? 'text-green-500' : 'text-red-500'}`}>{passwordsMatch ? 'Passwords match' : 'Passwords do not match'}</span></div>}</div>

          <button type="submit" disabled={loading || success || !passwordsMatch || !Object.values(passwordChecks).every(c => c) || !username || !email} className="btn btn-primary w-full">
            {loading ? (<><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating Account... </>) : (<><UserPlus size={16} /> Create Account </>)}
          </button>
        </form>

        <p className="mt-6 text-center text-body-sm text-neutral-600 dark:text-neutral-400 animate-fade-in-up" style={{ animationDelay: '0.25s' }}>Already have an account? <Link to="/login" className="font-medium text-[#FF5F1F] hover:text-[#E64D10] dark:text-[#FF854D] dark:hover:text-[#FF5F1F] underline">Sign in</Link></p>
        <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-border-primary animate-fade-in-up" style={{ animationDelay: '0.3s' }}><p className="text-caption text-center text-neutral-500 dark:text-neutral-400">By creating an account, you agree to our Terms of Service</p></div>
      </div>
    </div>
  );
}

export default Register;