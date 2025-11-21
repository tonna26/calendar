import React, { useState, useMemo } from 'react';
import { SchoolEvent, COLORS, EVENT_TYPE_COLORS } from '../types';
import { formatThaiDateTime, getThaiYear, getMonthName, formatEventRange } from '../utils/dateUtils';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, MapPin, User, Clock } from 'lucide-react';

interface CalendarViewProps {
  events: SchoolEvent[];
  onEdit: (event: SchoolEvent) => void;
  onView: (event: SchoolEvent) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ events, onEdit, onView }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const today = new Date();
  
  // Upcoming events logic (Top 20 sorted by date)
  const upcomingEvents = useMemo(() => {
    return [...events]
      .filter(e => new Date(e.end || e.start) >= new Date(new Date().setHours(0,0,0,0))) // Not ended yet
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
      .slice(0, 20);
  }, [events]);

  const renderCalendarGrid = () => {
    const days = [];
    // Empty slots for prev month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="min-h-[7rem] bg-gray-50/50 border-b border-r border-gray-100/50"></div>);
    }

    // Days of month
    for (let i = 1; i <= daysInMonth; i++) {
      const currentDayStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), i, 0, 0, 0);
      const currentDayEnd = new Date(currentDate.getFullYear(), currentDate.getMonth(), i, 23, 59, 59);
      
      // Find events that overlap with this day
      const dayEvents = events.filter(e => {
          const eventStart = new Date(e.start);
          const eventEnd = new Date(e.end || e.start);
          
          // Check if event time range overlaps with the current day
          return eventStart <= currentDayEnd && eventEnd >= currentDayStart;
      });

      const isToday = 
        i === today.getDate() && 
        currentDate.getMonth() === today.getMonth() && 
        currentDate.getFullYear() === today.getFullYear();

      days.push(
        <div key={i} className={`min-h-[7rem] border-b border-r border-gray-100 p-1.5 relative group hover:bg-white transition-all ${isToday ? 'bg-blue-50/30' : 'bg-white/60'}`}>
          <div className="flex justify-between items-start mb-1">
            <span className={`
              text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full
              ${isToday ? 'bg-blue-600 text-white shadow-md' : 'text-gray-700 group-hover:bg-gray-100'}
            `}>
              {i}
            </span>
          </div>
          <div className="space-y-1 overflow-y-auto max-h-[5rem] custom-scrollbar pr-1">
            {dayEvents.map(event => (
              <button
                key={event.id}
                onClick={() => onView(event)}
                className="block w-full text-left text-xs truncate px-2 py-1 rounded-md text-white hover:shadow-md transition-all hover:scale-[1.02] opacity-90 hover:opacity-100"
                style={{ 
                  backgroundColor: EVENT_TYPE_COLORS[event.type],
                  boxShadow: `0 2px 4px ${EVENT_TYPE_COLORS[event.type]}40`
                }}
                title={`${formatEventRange(event.start, event.end)} - ${event.title}`}
              >
                <span className="font-bold mr-1 opacity-75">{new Date(event.start).toLocaleTimeString('th-TH', {hour:'2-digit', minute:'2-digit'})}</span>
                {event.title}
              </button>
            ))}
          </div>
        </div>
      );
    }
    return days;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 animate-[fadeIn_0.4s_ease-out]">
      {/* Main Calendar */}
      <div className="flex-1 bg-white/80 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
            <div className="text-center sm:text-left">
                <h2 className="text-2xl font-bold text-gray-800">
                  {getMonthName(currentDate.getMonth())} <span className="text-[#7F00FF]">{getThaiYear(currentDate)}</span>
                </h2>
                <p className="text-gray-500 text-sm mt-1">ตารางกิจกรรมทั้งหมด</p>
            </div>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            <button onClick={prevMonth} className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-gray-600"><ChevronLeft size={20} /></button>
            <button onClick={() => setCurrentDate(new Date())} className="px-4 py-1.5 text-sm font-medium text-gray-700 hover:bg-white hover:shadow-sm rounded-lg transition-all">วันนี้</button>
            <button onClick={nextMonth} className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-gray-600"><ChevronRight size={20} /></button>
          </div>
        </div>

        <div className="grid grid-cols-7 mb-4 text-center">
          {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map((day, index) => (
            <div key={day} className={`text-sm font-semibold ${index === 0 || index === 6 ? 'text-red-500' : 'text-gray-500'}`}>
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 rounded-xl overflow-hidden border border-gray-200 shadow-inner bg-gray-50">
          {renderCalendarGrid()}
        </div>
      </div>

      {/* Sidebar: Upcoming Events */}
      <div className="w-full lg:w-80 space-y-4">
        <div className="bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-lg border border-gray-100 h-full max-h-[700px] overflow-y-auto flex flex-col">
          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-gray-100">
             <div className="p-2 bg-indigo-50 rounded-lg">
               <CalendarIcon size={20} className="text-indigo-600"/> 
             </div>
             <h3 className="text-lg font-bold text-gray-800">
               กิจกรรมเร็วๆ นี้
             </h3>
          </div>
          
          {upcomingEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <CalendarIcon size={40} className="mb-3 opacity-20" />
              <p>ไม่มีกิจกรรมเร็วๆ นี้</p>
            </div>
          ) : (
            <div className="space-y-3 flex-grow overflow-y-auto pr-1">
              {upcomingEvents.map(event => (
                <div key={event.id} className="group p-4 rounded-xl border border-gray-100 bg-white hover:shadow-md transition-all relative overflow-hidden">
                   {/* Colored Stripe */}
                   <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: EVENT_TYPE_COLORS[event.type] }}></div>
                   
                   <div className="pl-2">
                     <div className="flex justify-between items-start mb-1">
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-medium tracking-wide uppercase" style={{ backgroundColor: `${EVENT_TYPE_COLORS[event.type]}15`, color: EVENT_TYPE_COLORS[event.type] }}>
                          {event.type}
                        </span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-2">
                          <button onClick={() => onView(event)} className="p-1.5 bg-gray-50 text-blue-600 rounded-md hover:bg-blue-50"><CalendarIcon size={14}/></button>
                        </div>
                     </div>

                     <h4 className="font-bold text-gray-800 text-sm line-clamp-2 mb-2 leading-relaxed">{event.title}</h4>
                     
                     <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                           <Clock size={13} className="text-gray-400" />
                           <span style={{ color: EVENT_TYPE_COLORS[event.type] }} className="font-medium">
                              {formatEventRange(event.start, event.end)}
                           </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <MapPin size={13} className="text-gray-400" /> 
                            <span className="truncate">{event.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                             <User size={13} className="text-gray-400" /> 
                             <span className="truncate">{event.responsiblePerson}</span>
                        </div>
                     </div>
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};