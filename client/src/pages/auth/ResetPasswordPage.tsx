import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { useNotificationStore } from '../../store/notificationStore';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const addNotification = useNotificationStore(state => state.addNotification);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpMode, setIsOtpMode] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSent(true);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-base flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-body">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="mx-auto h-12 w-12 rounded-lg bg-blue flex items-center justify-center">
          <span className="text-xl font-display font-bold text-white">CI</span>
        </div>
        <h2 className="mt-6 text-center text-3xl font-display tracking-tight text-primary">
          Reset password
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-4 shadow-lg sm:rounded-lg sm:px-10 border border-border text-center">
          {!sent ? (
            <div className="space-y-6">
              <div className="flex bg-base rounded-md p-1 border border-border">
                <button
                  className={`flex-1 text-sm font-medium py-1.5 rounded-sm transition-colors ${!isOtpMode ? 'bg-surface shadow-sm text-primary' : 'text-secondary hover:text-primary'}`}
                  onClick={() => setIsOtpMode(false)}
                >
                  Email Link
                </button>
                <button
                  className={`flex-1 text-sm font-medium py-1.5 rounded-sm transition-colors ${isOtpMode ? 'bg-surface shadow-sm text-primary' : 'text-secondary hover:text-primary'}`}
                  onClick={() => setIsOtpMode(true)}
                >
                  Send OTP
                </button>
              </div>
              
              <form className="space-y-6" onSubmit={handleSubmit}>
                <p className="text-sm text-secondary text-left">
                  {isOtpMode 
                    ? "Enter your email address and we'll send you a one-time password."
                    : "Enter your email address and we'll send you a link to reset your password."}
                </p>
                <div>
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    className="block w-full rounded-md border border-border px-3 py-2 bg-base text-primary focus:border-blue outline-none"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>

                <Button type="submit" variant="primary" className="w-full" loading={isLoading}>
                  {isOtpMode ? "Send OTP" : "Send Instructions"}
                </Button>
                <Link to="/login" className="block text-sm font-medium text-blue hover:text-blue-muted transition-colors">
                  Back to Sign in
                </Link>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              {isOtpMode ? (
                <div className="space-y-6">
                  <div className="bg-base border border-blue text-primary px-4 py-4 rounded-md text-sm text-left">
                    <p className="mb-2">We've sent a 6-digit verification code to <strong>{email}</strong>.</p>
                    <input
                      type="text"
                      placeholder="Enter OTP"
                      className="block w-full rounded-md border border-border px-3 py-2 bg-surface font-data tracking-widest text-center text-lg text-primary focus:border-blue outline-none mt-2"
                      maxLength={6}
                    />
                  </div>
                  <Button onClick={() => addNotification({ type: 'success', title: 'Identity Verified', message: 'You may now reset your password.' })} variant="primary" className="w-full">
                    Verify Code
                  </Button>
                  <Button onClick={() => setSent(false)} variant="ghost" className="w-full">
                    Use different email
                  </Button>
                </div>
              ) : (
                <>
                  <div className="bg-green-bg border border-green text-green px-4 py-3 rounded-md text-sm">
                    If an account exists for {email}, you will receive a password reset link shortly.
                  </div>
                  <Button onClick={() => navigate('/login')} variant="secondary" className="w-full">
                    Return to Login
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
