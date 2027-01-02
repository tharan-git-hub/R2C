import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { useContext, lazy, Suspense } from 'react';
import { AuthContext, AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { ThemeProvider } from './Theme/ThemeContext.jsx';
import Navbar from './components/Navbar.jsx';
import Home from './components/Landing/Home.jsx';

const Features = lazy(() => import('./components/Landing/Features.jsx'));
const Collection = lazy(() => import('./components/Landing/Collection.jsx'));
const Login = lazy(() => import('./components/Auth/Login.jsx'));
const Register = lazy(() => import('./components/Auth/Register.jsx'));
const Dashboard = lazy(() => import('./components/User/Dashboard.jsx'));
const SnippetList = lazy(() => import('./components/Snippet/SnippetList.jsx'));
const SnippetForm = lazy(() => import('./components/Snippet/SnippetForm.jsx'));
const SnippetView = lazy(() => import('./components/Snippet/SnippetView.jsx'));
const Profile = lazy(() => import('./components/User/Profile.jsx'));

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useContext(AuthContext);
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function PageLoader() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-[#060913] dark:via-[#0b101f] dark:to-[#121a2e]">
      <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <Router>
          <div className="app">
            <Navbar />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/features" element={<Features />} />
                <Route path="/collection" element={<Collection />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/snippets/:id" element={<SnippetView />} />

                {/* Protected Routes */}
                <Route
                  path="/dashboard"
                  element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
                />
                <Route
                  path="/mysnippet"
                  element={<ProtectedRoute><SnippetList /></ProtectedRoute>}
                />
                <Route
                  path="/mysnippet/edit/:id"
                  element={<ProtectedRoute><SnippetForm /></ProtectedRoute>}
                />
                <Route
                  path="/mysnippet/new"
                  element={<ProtectedRoute><SnippetForm /></ProtectedRoute>}
                />
                <Route
                  path="/mysnippet/:id"
                  element={<ProtectedRoute><SnippetView /></ProtectedRoute>}
                />
                <Route
                  path="/profile"
                  element={<ProtectedRoute><Profile /></ProtectedRoute>}
                />
                <Route
                  path="*"
                  element={
                    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-6 text-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-[#060913] dark:via-[#0b101f] dark:to-[#121a2e]">
                      <h1 className="text-6xl font-bold text-orange-500 mb-4">404</h1>
                      <p className="text-xl text-gray-600 dark:text-slate-300 mb-6">
                        Page not found
                      </p>
                      <Link
                        to="/"
                        className="px-6 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-semibold transition-colors"
                      >
                        Go Home
                      </Link>
                    </div>
                  }
                />
              </Routes>
            </Suspense>
          </div>
          </Router>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;