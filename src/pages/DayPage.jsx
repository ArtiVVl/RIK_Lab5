import { useState, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, parseISO, subDays, addDays } from 'date-fns';
import { uk } from 'date-fns/locale';
import { Save, Camera, Trash2, ArrowLeft, Home, Utensils, Car, ShoppingBag, MoreHorizontal } from 'lucide-react';
import { LightningRating } from '../components/UI/LightningRating';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip as ChartTooltip
} from 'recharts';

const CATEGORY_ICONS = {
  'Housing': <Home size={18} />,
  'Food': <Utensils size={18} />,
  'Leisure': <ShoppingBag size={18} />,
  'Transport': <Car size={18} />,
  'Other': <MoreHorizontal size={18} />
};

const CATEGORY_NAMES_UK = {
  'Housing': 'Житло',
  'Food': 'Їжа',
  'Leisure': 'Дозвілля',
  'Transport': 'Транспорт',
  'Other': 'Інше'
};

export function DayPage({ data, onSave }) {
  const { date } = useParams();
  const navigate = useNavigate();
  const dateObj = useMemo(() => parseISO(date), [date]);

  const [dayData, setDayData] = useState(data[date] || {
    rating: 0,
    expenses: {},
    comment: "",
    strengths: "",
    weaknesses: "",
    image: null
  });

  const fileInputRef = useRef(null);

  const handleExpenseChange = (category, amount) => {
    setDayData({
      ...dayData,
      expenses: { ...dayData.expenses, [category]: parseFloat(amount) || 0 }
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setDayData({ ...dayData, image: imageUrl });
    }
  };

  const handleSave = () => {
    try {
      onSave(date, dayData);
      alert('УСПІХ: День збережено! ⚡');
      navigate('/');
    } catch (err) {
      alert('ПОМИЛКА: Не вдалося зберегти дані');
    }
  };

  const expenseCategories = ['Housing', 'Food', 'Leisure', 'Transport', 'Other'];
  const totalSpent = Object.values(dayData.expenses).reduce((a, b) => a + b, 0);

  const trendData = useMemo(() => {
    const result = [];
    for (let i = -7; i <= 7; i++) {
      const d = i === 0 ? dateObj : (i < 0 ? subDays(dateObj, Math.abs(i)) : addDays(dateObj, i));
      const key = format(d, 'yyyy-MM-dd');
      const r = i === 0 ? dayData.rating : (data[key]?.rating || 0);
      result.push({
        name: format(d, 'dd/MM'),
        rating: r,
        isCurrent: i === 0
      });
    }
    return result;
  }, [dateObj, data, dayData.rating]);

  return (
    <div className="day-container">
      <header className="flex justify-between items-center mb-6">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-white/50 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-lg"
        >
          <ArrowLeft size={20} />
          <span className="font-bold uppercase tracking-widest text-xs hidden sm:inline">Назад</span>
        </button>
        <h2 className="text-xl md:text-2xl font-black italic uppercase tracking-tighter text-center">
          {format(dateObj, 'LLLL', { locale: uk })} <span className="text-accent">{format(dateObj, 'do, yyyy', { locale: uk })}</span>
        </h2>
        <button 
          onClick={handleSave}
          className="flex items-center gap-2 bg-accent text-dark px-6 py-2 rounded-xl font-black uppercase tracking-tighter hover:scale-105 transition-all shadow-glow"
        >
          <Save size={18} />
          <span className="hidden sm:inline">Зберегти</span>
        </button>
      </header>

      {/* RATING */}
      <section className="card">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-accent mb-6">Денний рейтинг ⚡</h3>
        <div className="flex justify-center py-4">
          <LightningRating 
            rating={dayData.rating} 
            setRating={(r) => setDayData({...dayData, rating: r})} 
            size={48} 
          />
        </div>
      </section>

      {/* EXPENSES */}
      <section className="card">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-accent mb-6">Витрати</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            {expenseCategories.map(cat => {
              const amount = dayData.expenses[cat] || 0;
              const progress = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
              return (
                <div key={cat} className="space-y-2">
                  <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="text-accent p-2 bg-accent/10 rounded-lg">
                        {CATEGORY_ICONS[cat]}
                      </div>
                      <span className="text-white font-bold text-sm uppercase tracking-wider">{CATEGORY_NAMES_UK[cat]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-accent font-bold">$</span>
                      <input
                        type="number"
                        value={dayData.expenses[cat] || ''}
                        onChange={(e) => handleExpenseChange(cat, e.target.value)}
                        className="bg-transparent text-right w-20 text-white font-black outline-none focus:text-accent transition-colors"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  {totalSpent > 0 && (
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-accent transition-all duration-500" 
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex flex-col justify-center items-center p-8 bg-white/5 rounded-2xl border border-white/5 shadow-inner">
            <span className="text-white/40 font-black uppercase tracking-widest text-xs mb-2">Всього витрачено</span>
            <span className="text-5xl font-black text-white drop-shadow-glow">
              ${totalSpent.toFixed(2)}
            </span>
          </div>
        </div>
      </section>

      {/* TREND */}
      <section className="card">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-accent mb-6">Тренд Енергії (14 днів)</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <defs>
                <linearGradient id="colorRating" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FEE715" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#FEE715" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
              <XAxis dataKey="name" stroke="#ffffff20" fontSize={10} fontWeight="bold" />
              <YAxis stroke="#ffffff20" fontSize={10} domain={[0, 5]} fontWeight="bold" />
              <ChartTooltip 
                contentStyle={{ backgroundColor: '#101820', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                itemStyle={{ color: '#FEE715', fontWeight: '900' }}
              />
              <Line 
                type="monotone" 
                dataKey="rating" 
                stroke="#FEE715" 
                strokeWidth={4} 
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  if (payload.isCurrent) {
                    return <circle cx={cx} cy={cy} r={6} fill="#FEE715" stroke="white" strokeWidth={2} />;
                  }
                  return <circle cx={cx} cy={cy} r={3} fill="#FEE715" />;
                }}
                animationDuration={1500}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* PHOTO */}
      <section className="card">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-accent mb-6">Фото дня</h3>
        <div 
          onClick={() => fileInputRef.current.click()}
          className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:bg-white/10 transition-all overflow-hidden relative group"
        >
          {dayData.image ? (
            <>
              <img src={dayData.image} alt="День" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-dark/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-sm">
                <Camera size={48} className="text-white" />
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setDayData({...dayData, image: null});
                }}
                className="absolute top-4 right-4 p-3 bg-red-500 rounded-xl text-white hover:scale-110 transition-transform shadow-lg"
              >
                <Trash2 size={24} />
              </button>
            </>
          ) : (
            <>
              <Camera size={48} className="text-white/20 mb-4" />
              <span className="text-white/30 text-sm font-bold uppercase tracking-widest">Завантажити фото</span>
            </>
          )}
        </div>
        <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
      </section>

      {/* NOTES */}
      <section className="card">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-accent mb-6">Щоденник / Нотатки</h3>
        <textarea
          value={dayData.comment}
          onChange={(e) => setDayData({...dayData, comment: e.target.value})}
          placeholder="Як минув ваш день?"
          className="input-base h-32 resize-none"
        />
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="card border-green-500/20">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-green-400 mb-6">Сильні сторони</h3>
          <textarea
            value={dayData.strengths}
            onChange={(e) => setDayData({...dayData, strengths: e.target.value})}
            placeholder="Що вдалося найкраще?"
            className="input-base h-24 resize-none border-green-500/10 focus:border-green-500/50"
          />
        </section>

        <section className="card border-red-500/20">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-red-400 mb-6">Слабкі сторони</h3>
          <textarea
            value={dayData.weaknesses}
            onChange={(e) => setDayData({...dayData, weaknesses: e.target.value})}
            placeholder="Що варто покращити?"
            className="input-base h-24 resize-none border-red-500/10 focus:border-red-500/50"
          />
        </section>
      </div>

      <button 
        onClick={handleSave}
        className="w-full bg-accent text-dark py-5 rounded-2xl font-black uppercase tracking-[0.3em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-glow mt-4 text-lg"
      >
        Зберегти все ⚡
      </button>
    </div>
  );
}
