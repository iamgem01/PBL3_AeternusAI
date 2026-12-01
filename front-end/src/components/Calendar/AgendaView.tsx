import { Calendar, Sparkles } from "@/components/icons";
import { motion } from 'framer-motion';
import { EventCard } from './EventCard';
import { cn } from '@/lib/utils';

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  allDay: boolean;
  color?: string;
  location?: string;
  noteId?: string;
}

interface AgendaViewProps {
  events: CalendarEvent[];
  onEventClick: (eventId: string) => void;
}

const sortEventsByDate = (events: CalendarEvent[]): CalendarEvent[] => {
  return [...events].sort((a, b) =>
    new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );
};

const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const AgendaView = ({ events, onEventClick }: AgendaViewProps) => {
  const sortedEvents = sortEventsByDate(events);

  const eventsByDate = sortedEvents.reduce((acc, event) => {
    const dateKey = new Date(event.startDate).toDateString();
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(event);
    return acc;
  }, {} as Record<string, CalendarEvent[]>);

  if (sortedEvents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="relative mb-6">
          <div className="w-24 h-24 rounded-full bg-slate-100/50 flex items-center justify-center">
            <Calendar size={48} className="text-slate-300" />
          </div>
        </div>
        <h3 className="text-2xl font-bold text-slate-600 mb-2">
          No events scheduled
        </h3>
        <p className="text-slate-400 max-w-md font-medium">
          Create your first event to get started organizing your schedule
        </p>
      </div>
    );
  }

  return (
      <div className="h-full overflow-y-auto px-6 py-10 custom-scrollbar">
          <div className="max-w-4xl mx-auto space-y-16">
              {Object.entries(eventsByDate).map(([dateKey, dateEvents], groupIndex) => {
                  const date = new Date(dateKey);
                  const isToday = date.toDateString() === new Date().toDateString();

                  return (
                      <motion.div
                          key={dateKey}
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: groupIndex * 0.1, duration: 0.8 }}
                          className="space-y-8"
                      >
                          <div className="sticky top-0 z-20 py-2">
                              <div className={cn(
                                  "flex items-center justify-between p-6 rounded-[2rem] border shadow-sm backdrop-blur-lg transition-all",
                                  isToday
                                      ? 'bg-white/70 border-purple-100/50'
                                      : 'bg-white/50 border-slate-100/50'
                              )}>
                                  <div className="flex items-center gap-5">
                                      <div className={cn(
                                          "w-14 h-14 rounded-2xl flex items-center justify-center font-sans font-black text-xl transition-all",
                                          isToday ? "bg-purple-500/80 text-white shadow-md shadow-purple-200/30" : "bg-slate-100/60 text-slate-500"
                                      )}>
                                          {date.getDate()}
                                      </div>
                                      <div className="space-y-0.5">
                                          <h3 className={cn(
                                              "text-xl font-bold tracking-tight leading-none",
                                              isToday ? 'text-slate-800' : 'text-slate-600'
                                          )}>
                                              {formatDate(date)}
                                          </h3>
                                          {isToday && (
                                              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-purple-500/70">Scheduled for today</p>
                                          )}
                                      </div>
                                  </div>

                                  <div className="flex items-center gap-4">
                                      <div className="hidden md:flex flex-col items-end">
                      <span className="text-xs font-bold text-slate-400/70 uppercase tracking-widest leading-none">
                        {dateEvents.length} {dateEvents.length === 1 ? 'Engagement' : 'Engagements'}
                      </span>
                                      </div>
                                      {isToday && (
                                          <div className="w-10 h-10 rounded-full bg-purple-50/70 flex items-center justify-center text-purple-400 shadow-sm">
                                              <Sparkles size={18} className="animate-pulse" />
                                          </div>
                                      )}
                                  </div>
                              </div>
                          </div>

                          {/* Grouped Events List */}
                          <div className="grid gap-5 pl-4 md:pl-10 relative">
                              {/* Visual Timeline Link */}
                              <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-slate-200/50 via-slate-200/20 to-transparent rounded-full" />

                              {dateEvents.map((event) => (
                                  <EventCard
                                      key={event.id}
                                      event={event}
                                      onClick={() => onEventClick(event.id)}
                                  />
                              ))}
                          </div>
                      </motion.div>
                  );
              })}
          </div>
      </div>
  );
};