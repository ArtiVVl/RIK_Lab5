import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { format, subDays } from 'date-fns';
import { Zap, Download, Upload } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Calendar } from './components/Calendar/Calendar';
import { Statistics } from './components/Charts/Statistics';
import { DayPage } from './pages/DayPage';

function App() {
  const [data, setData] = useLocalStorage('life-energy-tracker', {});
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const handleDaySave = (dateStr, dayData) => {
    setData({ ...data, [dateStr]: dayData });
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-energy-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          setData(imported);
          alert('Дані успішно імпортовано!');
        } catch (err) {
          alert('Помилка при імпорті даних');
        }
      };
      reader.readAsText(file);
    }
  };

  const streak = useMemo(() => {
    let count = 0;
    let checkDate = new Date();
    while (data[format(checkDate, 'yyyy-MM-dd')]) {
      count++;
      checkDate = subDays(checkDate, 1);
    }
    return count;
  }, [data]);

  return (
    <Router>
      <div className="min-h-screen bg-dark text-white selection:bg-accent selection:text-dark">
        <header className="sticky top-0 z-40 glass-nav">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Zap size={32} className="text-accent fill-accent" />
              <h1 className="text-2xl font-black tracking-tighter uppercase italic hidden sm:block">
                Трекер <span className="text-accent">Енергії</span>
              </h1>
            </div>

            <div className="flex items-center gap-4">
               <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5 flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 hidden md:block">Серія</span>
                <Zap size={16} className="text-accent" fill="currentColor" />
                <span className="text-xl font-black">{streak}</span>
              </div>
              
              <div className="flex gap-2">
                <label title="Імпорт" className="p-2 rounded-xl hover:bg-white/5 text-white/40 hover:text-white cursor-pointer transition-all border border-transparent hover:border-white/10">
                  <Upload size={20} />
                  <input type="file" className="hidden" onChange={importData} accept=".json" />
                </label>
                <button title="Експорт" onClick={exportData} className="p-2 rounded-xl hover:bg-white/5 text-white/40 hover:text-white transition-all border border-transparent hover:border-white/10">
                  <Download size={20} />
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="layout-container animate-fade">
          <Routes>
            <Route path="/" element={
              <div className="flex flex-col gap-8 md:gap-12">
                <section>
                  <Calendar 
                    data={data} 
                    currentMonth={currentMonth}
                    setCurrentMonth={setCurrentMonth}
                  />
                </section>
                <section>
                  <Statistics data={data} currentMonth={currentMonth} />
                </section>
              </div>
            } />
            <Route path="/day/:date" element={<DayPage data={data} onSave={handleDaySave} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
