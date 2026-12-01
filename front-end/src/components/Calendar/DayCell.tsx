import { Sparkles } from "@/components/icons";

interface CalendarEvent {
  id: string;
  title: string;
  color?: string;
  allDay: boolean;
  startDate: string;
}

interface DayCellData {
  date: Date;
  events: CalendarEvent[];
  isToday: boolean;
  isCurrentMonth: boolean;
  isSelected: boolean;
}

interface DayCellProps {
  data: DayCellData;
  onClick?: (date: Date) => void;
  onEventClick?: (eventId: string) => void;
}

export const DayCell = ({ data, onClick, onEventClick }: DayCellProps) => {
  const { date, events, isToday, isCurrentMonth, isSelected } = data;
  
  return (
    <div
      onClick={() => onClick?.(date)}
      className={`
        relative h-full p-2 cursor-pointer transition-all duration-150 flex flex-col
        ${!isCurrentMonth && 'opacity-40'}
        ${isSelected ? 'bg-purple-50/60 ring-1 ring-purple-200/50' : 'hover:bg-slate-50/30'}
      `}
    >
      {/* Date Display */}
      <div className="flex items-center justify-between mb-1 relative z-10">
        <div className="relative">
          {isToday ? (
            <div className="relative">
              <div className="relative flex items-center justify-center w-7 h-7 bg-purple-500/80 text-white rounded-lg font-semibold text-sm">
                <span>{date.getDate()}</span>
                <Sparkles size={8} className="absolute -top-0.5 -right-0.5" />
              </div>
            </div>
          ) : (
            <div 
              className={`
                flex items-center justify-center w-7 h-7 rounded-lg font-medium text-sm transition-colors
                ${isCurrentMonth 
                  ? 'text-slate-600' 
                  : 'text-slate-300'
                }
                ${isSelected ? 'text-purple-600 font-semibold' : ''}
              `}
            >
              {date.getDate()}
            </div>
          )}
        </div>
        
        {events.length > 0 && !isToday && (
          <div className="flex items-center justify-center w-5 h-5 bg-slate-400/60 text-white rounded-full text-xs font-medium">
            {events.length}
          </div>
        )}
      </div>

      {/* Event List */}
      <div className="space-y-1 flex-1 overflow-hidden relative z-10">
        {events.slice(0, 3).map((event) => {
          const eventColor = event.color || '#8b5cf6';
          
          return (
            <div
              key={event.id}
              onClick={(e) => { e.stopPropagation(); onEventClick?.(event.id); }}
              className="group/event relative w-full text-left px-2 py-1 rounded text-[11px] truncate font-medium transition-colors cursor-pointer hover:shadow-sm"
              style={{ 
                background: `linear-gradient(135deg, ${eventColor}10, ${eventColor}18)`,
                borderLeft: `2px solid ${eventColor}80`,
              }}
            >
              <span className="text-slate-700 font-semibold">{event.title}</span>
            </div>
          );
        })}
        
        {/* More events indicator */}
        {events.length > 3 && (
          <div className="text-[10px] text-slate-400 font-medium px-2 py-0.5 bg-slate-100/50 rounded inline-block">
            +{events.length - 3} more
          </div>
        )}
      </div>
    </div>
  );
};