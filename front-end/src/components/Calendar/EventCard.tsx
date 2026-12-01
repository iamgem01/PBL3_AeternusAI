import { Calendar, Clock, MapPin, FileText, Sparkles, Zap } from "@/components/icons";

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

interface EventCardProps {
  event: CalendarEvent;
  onClick?: () => void;
  compact?: boolean;
}

const formatDate = (date: Date | string, format: 'short' | 'time' = 'short'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (format === 'short') {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } else {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }
};

const formatEventDuration = (event: CalendarEvent): string => {
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);
  const duration = Math.round((end.getTime() - start.getTime()) / (1000 * 60));
  
  if (duration < 60) return `${duration}m`;
  if (duration < 1440) {
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${Math.floor(duration / 1440)}d`;
};

const isEventNow = (event: CalendarEvent): boolean => {
  const now = new Date();
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);
  return now >= start && now <= end;
};

const isEventUpcoming = (event: CalendarEvent): boolean => {
  const now = new Date();
  const start = new Date(event.startDate);
  const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
  return start > now && start <= oneHourLater;
};

export const EventCard = ({ event, onClick, compact = false }: EventCardProps) => {
  const isNow = isEventNow(event);
  const isUpcoming = isEventUpcoming(event);
  const eventColor = event.color || '#8b5cf6';
  
  if (compact) {
    return (
      <button
        onClick={onClick}
        className="group relative w-full text-left px-3 py-2 rounded-xl text-xs truncate font-medium overflow-hidden transition-all duration-300 transform hover:scale-105 hover:shadow-md"
        style={{ 
          background: `linear-gradient(135deg, ${eventColor}10, ${eventColor}20)`,
          borderLeft: `3px solid ${eventColor}80`
        }}
        type="button"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
        <span className="relative z-10 text-slate-700 font-semibold">{event.title}</span>
      </button>
    );
  }

  return (
    <div
      onClick={onClick}
      className="group relative bg-white/60 backdrop-blur-lg border border-slate-100/60 rounded-2xl p-6 hover:shadow-lg hover:bg-white/75 transition-all duration-500 cursor-pointer overflow-hidden"
    >
      {/* Animated gradient background */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity duration-500"
        style={{
          background: `linear-gradient(135deg, ${eventColor}05, ${eventColor}10)`
        }}
      />
      
      {/* Decorative gradient border */}
      <div 
        className="absolute left-0 top-0 bottom-0 w-1 transition-all duration-300 group-hover:w-1.5"
        style={{ 
          background: `linear-gradient(180deg, ${eventColor}80, ${eventColor}40)`,
        }}
      />
      
      {/* Premium Status Badge */}
      {(isNow || isUpcoming) && (
        <div className="absolute top-5 right-5 z-20">
          <div className="relative">
            <div className={`absolute inset-0 ${isNow ? 'bg-emerald-300/50' : 'bg-purple-300/50'} rounded-2xl blur-md opacity-40 animate-pulse`}></div>
            <div className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl font-bold text-xs shadow-sm backdrop-blur-sm ${
              isNow 
                ? 'bg-emerald-400/70 text-white' 
                : 'bg-purple-400/70 text-white'
            }`}>
              {isNow ? <Zap size={13} className="animate-pulse" /> : <Sparkles size={13} />}
              {isNow ? 'Live Now' : 'Coming Soon'}
            </div>
          </div>
        </div>
      )}
      
      <div className="relative pl-5">
        {/* Premium Title with gradient on hover */}
        <h3 className="font-semibold text-lg font-medium text-slate-800 mb-4 pr-32 group-hover:text-slate-900 transition-all duration-300">
          {event.title}
        </h3>
        
        {/* Premium Metadata Pills */}
        <div className="flex items-center gap-3 text-sm mb-4 flex-wrap">
          {/* Date */}
          <div className="group/pill relative overflow-hidden">
            <div className="absolute inset-0 bg-blue-400 opacity-0 group-hover/pill:opacity-20 transition-opacity"></div>
            <div className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50/60 group-hover/pill:bg-blue-100/60 transition-colors">
              <Calendar size={14} className="text-blue-500/70" />
              <span className="font-medium text-slate-700 text-xs">{formatDate(event.startDate, 'short')}</span>
            </div>
          </div>
          
          {/* Time */}
          {!event.allDay && (
            <>
              <div className="group/pill relative overflow-hidden">
                <div className="absolute inset-0 bg-purple-400 opacity-0 group-hover/pill:opacity-20 transition-opacity"></div>
                <div className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-50/60 group-hover/pill:bg-purple-100/60 transition-colors">
                  <Clock size={14} className="text-purple-500/70" />
                  <span className="font-medium text-slate-700 text-xs">{formatDate(event.startDate, 'time')}</span>
                </div>
              </div>
              
              {/* Duration Badge */}
              <div className="px-3 py-1.5 rounded-lg bg-pink-50/60 font-medium text-xs text-pink-700/70 shadow-none">
                {formatEventDuration(event)}
              </div>
            </>
          )}
        </div>
        
        {/* Location */}
        {event.location && (
          <div className="group/pill relative overflow-hidden mb-4 inline-block">
            <div className="absolute inset-0 bg-pink-400 opacity-0 group-hover/pill:opacity-20 transition-opacity"></div>
            <div className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg bg-pink-50/60 group-hover/pill:bg-pink-100/60 transition-colors">
              <MapPin size={14} className="text-pink-500/70" />
              <span className="font-medium text-sm text-slate-700 truncate max-w-xs">{event.location}</span>
            </div>
          </div>
        )}
        
        {/* Linked Note Badge */}
        {event.noteId && (
          <div className="mb-4 inline-block">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50/60 border border-indigo-100/40">
              <FileText size={14} className="text-indigo-500/70" />
              <span className="font-medium text-xs text-indigo-700/70">Linked to note</span>
            </div>
          </div>
        )}
        
        {/* Description */}
        {event.description && (
          <div className="mt-4 p-3 rounded-xl bg-slate-50/60 border border-slate-100/40">
            <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
              {event.description}
            </p>
          </div>
        )}
      </div>

      {/* Subtle shine effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-50 transition-opacity duration-700 pointer-events-none overflow-hidden rounded-2xl">
        <div 
          className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.3) 50%, transparent 100%)'
          }}
        />
      </div>
    </div>
  );
};