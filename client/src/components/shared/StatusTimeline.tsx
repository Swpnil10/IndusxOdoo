import { CheckCircle, CircleDashed } from '@phosphor-icons/react';
import clsx from 'clsx';
import dayjs from 'dayjs';

export interface TimelineEvent {
  label: string;       // "Validated", "Created", "Cancelled"
  user: string;
  timestamp: string;   // ISO string
  active?: boolean;
  isPast?: boolean;
}

export interface StatusTimelineProps {
  events: TimelineEvent[];
}

export default function StatusTimeline({ events }: StatusTimelineProps) {
  return (
    <div className="bg-surface border border-border rounded-lg p-6 flex flex-col w-full h-full shadow-sm">
      <h3 className="font-display font-semibold text-primary uppercase text-sm tracking-wide mb-6">
        Audit Timeline
      </h3>
      
      <div className="flex flex-col gap-6 relative">
        {events.map((event, i) => {
          const isLast = i === events.length - 1;
          const isPast = event.isPast || event.active;
          const isFuture = !event.isPast && !event.active;
          
          return (
            <div key={i} className="flex gap-4 relative">
              {/* Connecting line */}
              {!isLast && (
                <div 
                  className={clsx(
                    "absolute left-2.5 top-6 bottom-[-18px] w-px",
                    isPast && !event.active ? "bg-green" : "bg-border"
                  )}
                />
              )}
              
              {/* Dot */}
              <div className="z-10 bg-surface py-1 shrink-0">
                {event.active ? (
                  <CheckCircle size={20} weight="fill" className="text-blue" />
                ) : isPast ? (
                  <CheckCircle size={20} weight="fill" className="text-green" />
                ) : (
                  <CircleDashed size={20} className="text-muted" />
                )}
              </div>
              
              {/* Content */}
              <div className={clsx("flex flex-col pt-0.5", isFuture && "opacity-50")}>
                <span className={clsx("text-sm font-semibold font-body", isFuture ? "text-secondary" : "text-primary")}>
                  {event.label}
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-data text-secondary">
                    {dayjs(event.timestamp).format('MMM DD, hh:mm A')}
                  </span>
                  <span className="text-xs font-medium text-muted bg-base px-1.5 py-0.5 rounded border border-border">
                    {event.user}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
