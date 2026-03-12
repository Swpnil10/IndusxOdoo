import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/ui/Button';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Mock registration
    setTimeout(() => {
      setIsLoading(false);
      navigate('/login');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-base flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-body">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="mx-auto h-12 w-12 rounded-lg bg-blue flex items-center justify-center">
          <span className="text-xl font-display font-bold text-white">CI</span>
        </div>
        <h2 className="mt-6 text-center text-3xl font-display tracking-tight text-primary">
          Create account
        </h2>
        <p className="mt-2 text-center text-sm text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-blue hover:text-blue-muted transition-colors">
            Sign in
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-4 shadow-lg sm:rounded-lg sm:px-10 border border-border">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-secondary">Full Name</label>
              <input
                type="text"
                required
                className="mt-1 block w-full rounded-md border border-border px-3 py-2 bg-base text-primary focus:border-blue outline-none"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary">Email</label>
              <input
                type="email"
                required
                className="mt-1 block w-full rounded-md border border-border px-3 py-2 bg-base text-primary focus:border-blue outline-none"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary">Password</label>
              <input
                type="password"
                required
                className="mt-1 block w-full rounded-md border border-border px-3 py-2 bg-base text-primary focus:border-blue outline-none"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary">Confirm Password</label>
              <input
                type="password"
                required
                className="mt-1 block w-full rounded-md border border-border px-3 py-2 bg-base text-primary focus:border-blue outline-none"
                value={formData.confirmPassword}
                onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
              />
            </div>

            <Button type="submit" variant="primary" className="w-full" loading={isLoading}>
              Register
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
