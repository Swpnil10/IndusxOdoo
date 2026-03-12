import { User, IdentificationCard, ShieldCheck, SignOut } from '@phosphor-icons/react';
import { useAuthStore } from '../../store/authStore';
import Button from '../../components/ui/Button';

export default function ProfilePage() {
  const { user, logout } = useAuthStore();

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto h-full pb-10">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-primary tracking-tight flex items-center gap-3">
            <User size={28} className="text-blue" />
            My Profile
          </h1>
          <p className="text-sm text-secondary mt-1">Manage your account settings and credentials.</p>
        </div>
        <Button variant="danger" size="sm" leftIcon={<SignOut size={18} />} onClick={logout}>
          Sign Out
        </Button>
      </div>

      <div className="bg-surface border border-border rounded-lg shadow-sm divide-y divide-border/50">
        <div className="p-8 flex flex-col items-center gap-4">
          <div className="w-24 h-24 rounded-full bg-blue flex items-center justify-center text-3xl font-display font-bold text-white shadow-xl border-4 border-surface">
            {user.name.charAt(0)}
          </div>
          <div className="text-center">
            <h2 className="text-xl font-display font-bold text-primary">{user.name}</h2>
            <p className="text-sm text-secondary">{user.email}</p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-blue-muted text-blue text-[10px] uppercase font-bold tracking-widest rounded-full border border-blue/20">
              {user.role}
            </span>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-base flex items-center justify-center text-secondary border border-border">
              <IdentificationCard size={20} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-primary">Account Security</h3>
              <p className="text-xs text-secondary mt-1">Multi-factor authentication is currently managed by central IT.</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-base flex items-center justify-center text-secondary border border-border">
              <ShieldCheck size={20} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-primary">Role Permissions</h3>
              <p className="text-xs text-secondary mt-1">You have full Administrative access to all warehouse locations and telemetry logs.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
