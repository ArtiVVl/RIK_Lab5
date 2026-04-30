import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths 
} from 'date-fns';
import { uk } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Camera, DollarSign, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export function Calendar({ data, currentMonth, setCurrentMonth }) {
  const navigate = useNavigate();
  const [hoveredDay, setHoveredDay] = useState(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getHeatmapStyle = (rating) => {
    if (!rating) return 'bg-white/5 border-white/5';
    // Heatmap effect: brightness depends on rating
    const opacity = 0.2 + (rating / 5) * 0.8;
    return {
      backgroundColor: `rgba(254, 231, 21, ${opacity})`,
      borderColor: `rgba(254, 231, 21, ${opacity + 0.1})`,
      boxShadow: rating >= 4 ? `0 0 15px rgba(254, 231, 21, ${opacity * 0.5})` : 'none'
    };
  };

  const onDayClick = (day) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    navigate(`/day/${dateStr}`);
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 px-2">
        <h2 className="text-3xl md:text-4xl font-black text-white tracking-tighter italic uppercase">
          {format(currentMonth, 'LLLL', { locale: uk })} <span className="text-accent">{format(currentMonth, 'yyyy')}</span>
        </h2>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-3 hover:bg-white/10 rounded-2xl transition-all text-white border border-white/10">
            <ChevronLeft size={24} />
          </button>
          <button onClick={nextMonth} className="p-3 hover:bg-white/10 rounded-2xl transition-all text-white border border-white/10">
            <ChevronRight size={24} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 md:gap-3">
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map(day => (
          <div key={day} className="text-center text-[10px] md:text-xs font-black uppercase tracking-widest text-white/20 pb-2">
            {day}
          </div>
        ))}
        {calendarDays.map((day) => {
          const dayKey = format(day, 'yyyy-MM-dd');
          const dayData = data[dayKey];
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isToday = isSameDay(day, new Date());
          const rating = dayData?.rating || 0;
          const hasPhoto = !!dayData?.image;
          const hStyle = getHeatmapStyle(rating);

          return (
            <div
              key={day.toString()}
              onClick={() => onDayClick(day)}
              onMouseEnter={() => setHoveredDay(dayKey)}
              onMouseLeave={() => setHoveredDay(null)}
              className={`
                aspect-square rounded-xl md:rounded-2xl cursor-pointer relative group transition-all duration-300 overflow-hidden
                ${isCurrentMonth ? 'opacity-100' : 'opacity-10'}
                ${isToday ? 'ring-2 ring-white ring-offset-4 ring-offset-dark z-20' : ''}
                hover:scale-105 hover:z-10 shadow-lg
              `}
              style={typeof hStyle === 'object' ? hStyle : {}}
            >
              {/* Photo Background */}
              {hasPhoto && (
                <div className="absolute inset-0 z-0 overflow-hidden">
                  <img 
                    src={dayData.image} 
                    alt="" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/70" />
                </div>
              )}

              <div className="relative z-10 p-2 md:p-3 h-full flex flex-col justify-between">
                <span className={`text-sm md:text-lg font-black ${!hasPhoto && rating > 0 ? 'text-dark' : 'text-white'}`}>
                  {format(day, 'd')}
                </span>
                
                <div className="flex justify-between items-end">
                  <div className="flex gap-1">
                    {dayData?.expenses && Object.keys(dayData.expenses).length > 0 && (
                      <DollarSign size={12} className={!hasPhoto && rating > 0 ? 'text-dark/60' : 'text-white/60'} />
                    )}
                  </div>
                  {rating > 0 && (
                    <Zap size={14} fill="currentColor" className={!hasPhoto && rating > 0 ? 'text-dark/80' : 'text-accent'} />
                  )}
                </div>
              </div>

              {/* Quick Preview on Hover */}
              {hoveredDay === dayKey && dayData && (
                <div className="absolute inset-0 z-30 bg-dark/90 backdrop-blur-sm flex flex-col items-center justify-center p-1 animate-fade">
                   <div className="flex items-center gap-1 text-accent font-black text-xs">
                     <Zap size={10} fill="currentColor" /> {rating.toFixed(1)}
                   </div>
                   {dayData.expenses && (
                     <div className="text-white font-black text-[10px] mt-1">
                       ${Object.values(dayData.expenses).reduce((a, b) => a + b, 0).toFixed(0)}
                     </div>
                   )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
