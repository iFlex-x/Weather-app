import { useState, useEffect } from 'react';
import { format } from 'date-fns-jalali';
import { faIR } from 'date-fns-jalali/locale';
import { CityResult, getWeather, WeatherData, getWeatherDescription } from './api/weather';
import { CitySearch } from './components/CitySearch';
import { WeatherIcon } from './components/WeatherIcon';
import { Wind, Droplets, Calendar, Clock } from 'lucide-react';

// Default to Tehran
const DEFAULT_CITY: CityResult = {
  id: 112931,
  name: 'Tehran',
  latitude: 35.6944,
  longitude: 51.4215,
  country: 'Iran',
  admin1: 'Tehran'
};

function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [location, setLocation] = useState<CityResult>(DEFAULT_CITY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWeather(location.latitude, location.longitude);
  }, [location]);

  const loadWeather = async (lat: number, lon: number) => {
    setLoading(true);
    const data = await getWeather(lat, lon);
    setWeather(data);
    setLoading(false);
  };

  const formatPersianDate = (dateStr: string, formatStr: string) => {
    return format(new Date(dateStr), formatStr, { locale: faIR });
  };

  const getBackgroundClass = (code?: number, isDay?: number) => {
    if (code === undefined) return 'from-blue-400 to-blue-600';
    if (isDay === 0) return 'from-slate-800 to-slate-900'; // Night
    if (code <= 2) return 'from-blue-400 to-blue-600'; // Clear/Partly Cloudy
    if (code <= 48) return 'from-slate-400 to-slate-600'; // Cloudy/Fog
    if (code >= 51) return 'from-indigo-400 to-indigo-700'; // Rain/Snow
    return 'from-blue-400 to-blue-600';
  };

  return (
    <div className={`min-h-screen transition-colors duration-700 bg-gradient-to-br ${getBackgroundClass(weather?.current.weatherCode, weather?.current.isDay)} text-white p-4 font-sans`}>
      <div className="max-w-md mx-auto space-y-6 pt-4">
        
        {/* Header & Search */}
        <header className="flex flex-col items-center gap-4">
          <CitySearch onCitySelect={setLocation} />
          <div className="text-center mt-2">
            <h1 className="text-3xl font-bold drop-shadow-md">{location.name}</h1>
            <p className="text-white/80 text-sm mt-1 bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm inline-block">
              {format(new Date(), 'EEEE d MMMM', { locale: faIR })}
            </p>
          </div>
        </header>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent"></div>
          </div>
        ) : weather ? (
          <>
            {/* Current Weather */}
            <section className="bg-white/10 backdrop-blur-md rounded-3xl p-6 shadow-xl border border-white/20 text-center relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-3xl"></div>
              
              <div className="flex flex-col items-center">
                <WeatherIcon 
                  code={weather.current.weatherCode} 
                  isDay={weather.current.isDay} 
                  className="w-32 h-32 drop-shadow-lg mb-4 text-white" 
                />
                <h2 className="text-7xl font-bold tracking-tighter drop-shadow-xl">
                  {Math.round(weather.current.temperature)}°
                </h2>
                <p className="text-xl font-medium mt-2 text-white/90">
                  {getWeatherDescription(weather.current.weatherCode)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="bg-white/10 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 backdrop-blur-sm">
                  <Wind className="w-6 h-6 text-white/70" />
                  <span className="text-sm text-white/70">باد</span>
                  <span className="font-semibold">{weather.current.windSpeed} km/h</span>
                </div>
                <div className="bg-white/10 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 backdrop-blur-sm">
                  <Droplets className="w-6 h-6 text-white/70" />
                  <span className="text-sm text-white/70">رطوبت</span>
                  <span className="font-semibold">{weather.current.humidity}%</span>
                </div>
              </div>
            </section>

            {/* Hourly Forecast */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-white/90 px-2" dir="rtl">
                <Clock className="w-5 h-5" />
                <h3 className="font-semibold">پیش‌بینی ساعتی</h3>
              </div>
              <div className="flex overflow-x-auto pb-4 gap-3 no-scrollbar px-1 snap-x" dir="rtl">
                {weather.hourly.map((hour, idx) => (
                  <div key={idx} className="flex-none w-20 snap-start">
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 flex flex-col items-center gap-2 hover:bg-white/20 transition-colors">
                      <span className="text-xs text-white/80">
                        {formatPersianDate(hour.time, 'HH:mm')}
                      </span>
                      <WeatherIcon 
                        code={hour.weatherCode} 
                        // Simple logic for day/night in hourly forecast roughly based on 6am-6pm for visual
                        isDay={parseInt(hour.time.split('T')[1]) > 6 && parseInt(hour.time.split('T')[1]) < 19 ? 1 : 0} 
                        className="w-8 h-8" 
                      />
                      <span className="font-bold">{Math.round(hour.temperature)}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Daily Forecast */}
            <section className="space-y-3 pb-8">
              <div className="flex items-center gap-2 text-white/90 px-2" dir="rtl">
                <Calendar className="w-5 h-5" />
                <h3 className="font-semibold">پیش‌بینی ۷ روزه</h3>
              </div>
              <div className="space-y-2" dir="rtl">
                {weather.daily.map((day, idx) => (
                  <div key={idx} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-white/10 hover:bg-white/20 transition-colors">
                    <span className="font-medium w-24">
                      {idx === 0 ? 'امروز' : formatPersianDate(day.time, 'EEEE')}
                    </span>
                    <div className="flex items-center gap-2">
                       <WeatherIcon code={day.weatherCode} className="w-6 h-6" />
                       <span className="text-sm text-white/70 hidden sm:inline">
                         {getWeatherDescription(day.weatherCode)}
                       </span>
                    </div>
                    <div className="flex gap-4 font-mono">
                      <span className="font-bold">{Math.round(day.temperatureMax)}°</span>
                      <span className="text-white/60">{Math.round(day.temperatureMin)}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default App;
