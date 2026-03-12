import { useNotificationStore } from '../../store/notificationStore';
import Toast from '../ui/Toast';
import { AnimatePresence } from 'framer-motion';

export default function NotificationManager() {
  const { notifications, removeNotification } = useNotificationStore();

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {notifications.map((n) => (
          <div key={n.id} className="pointer-events-auto">
            <Toast
              id={n.id}
              type={n.type}
              title={n.title}
              message={n.message}
              onClose={(id) => removeNotification(id)}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
