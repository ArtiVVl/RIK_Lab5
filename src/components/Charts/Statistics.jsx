import {
  LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart
} from 'recharts';
import { format, isWithinInterval, startOfMonth, endOfMonth } from 'date-fns';
import { uk } from 'date-fns/locale';

export function Statistics({ data, currentMonth }) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  const monthData = Object.entries(data)
    .filter(([date]) => {
      const d = new Date(date);
      return isWithinInterval(d, { start: monthStart, end: monthEnd });
    })
    .sort((a, b) => a[0].localeCompare(b[0]));

  const ratingTrend = monthData.map(([date, val]) => ({
    date: format(new Date(date), 'dd'),
    rating: val.rating || 0
  }));

  const expenseByCategory = monthData.reduce((acc, [_, val]) => {
    Object.entries(val.expenses || {}).forEach(([cat, amt]) => {
      acc[cat] = (acc[cat] || 0) + amt;
    });
    return acc;
  }, {});

  const CATEGORY_NAMES_UK = {
    'Housing': 'Житло',
    'Food': 'Їжа',
    'Leisure': 'Дозвілля',
    'Transport': 'Транспорт',
    'Other': 'Інше'
  };

  const pieData = Object.entries(expenseByCategory)
    .filter(([_, val]) => val > 0)
    .map(([name, value]) => ({ name: CATEGORY_NAMES_UK[name] || name, value }));
  
  const COLORS = ['#FEE715', '#4ADE80', '#F87171', '#60A5FA', '#A78BFA'];

  const stats = {
    avgRating: (monthData.reduce((acc, [_, v]) => acc + (v.rating || 0), 0) / (monthData.length || 1)).toFixed(1),
    totalSpent: Object.values(expenseByCategory).reduce((a, b) => a + b, 0).toFixed(2),
    bestDay: monthData.sort((a, b) => (b[1].rating || 0) - (a[1].rating || 0))[0]?.[0] || null
  };

  return (
    <div className="flex flex-col gap-8 animate-fade">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard title="Сер. Енергія" value={stats.avgRating} unit="⚡" />
        <StatCard title="Всього витрачено" value={stats.totalSpent} unit="$" />
        <StatCard title="Піковий день" value={stats.bestDay ? format(new Date(stats.bestDay), 'd MMM', { locale: uk }) : '—'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-accent mb-6">Тренд життєвої енергії</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ratingTrend}>
                <defs>
                  <linearGradient id="colorRatingStat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FEE715" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#FEE715" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="date" stroke="#ffffff20" fontSize={10} fontWeight="bold" />
                <YAxis stroke="#ffffff20" fontSize={10} domain={[0, 5]} fontWeight="bold" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#101820', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                  itemStyle={{ color: '#FEE715', fontWeight: '900' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="rating" 
                  stroke="#FEE715" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorRatingStat)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-accent mb-6">Категорії витрат</h3>
          <div className="chart-container">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={1500}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0.2)" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#101820', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-white/20 font-black uppercase tracking-widest italic">
                Немає даних
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, unit = "" }) {
  return (
    <div className="card text-center sm:text-left group">
      <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em] mb-2 group-hover:text-accent transition-colors">{title}</p>
      <p className="text-3xl md:text-4xl font-black text-white italic tracking-tighter">
        {value} <span className="text-accent text-xl md:text-2xl">{unit}</span>
      </p>
    </div>
  );
}
