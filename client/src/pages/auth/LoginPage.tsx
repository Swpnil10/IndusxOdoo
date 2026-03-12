import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);
  const [email, setEmail] = useState('swpnil@indusx.com');
  const [password, setPassword] = useState('coreinventory2025');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Mock API delay
    setTimeout(() => {
      login({
        id: '1',
        name: 'Swpnil K.',
        email: email,
        role: 'admin'
      }, 'mock-jwt-token');
      
      setIsLoading(false);
      navigate('/dashboard');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-base flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-body">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo Placeholder */}
        <div className="mx-auto h-12 w-12 rounded-lg bg-blue flex items-center justify-center">
          <span className="text-xl font-display font-bold text-white">CI</span>
        </div>
        <h2 className="mt-6 text-center text-3xl font-display tracking-tight text-primary">
          Sign in to CoreInventory
        </h2>
        <p className="mt-2 text-center text-sm text-secondary">
          Don't have an account?{' '}
          <Link to="/signup" className="font-medium text-blue hover:text-blue-muted transition-colors">
            Sign up now
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-4 shadow-lg sm:rounded-lg sm:px-10 border border-border">
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-secondary">
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full appearance-none rounded-md border border-border px-3 py-2 bg-base text-primary placeholder-muted focus:border-blue focus:outline-none focus:ring-1 focus:ring-blue sm:text-sm transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-secondary">
                Password
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full appearance-none rounded-md border border-border px-3 py-2 bg-base text-primary placeholder-muted focus:border-blue focus:outline-none focus:ring-1 focus:ring-blue sm:text-sm transition-colors"
                />
              </div>
            </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 rounded border-border bg-base text-blue focus:ring-blue"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-secondary">
                    Remember me
                  </label>
                </div>
                <Link to="/reset-password" className="text-sm font-medium text-blue hover:text-blue-muted transition-colors">
                  Forgot password?
                </Link>
              </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full justify-center rounded-md border border-transparent bg-blue py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-muted focus:outline-none focus:ring-2 focus:ring-blue focus:ring-offset-2 focus:ring-offset-surface disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
