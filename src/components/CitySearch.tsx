import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin } from 'lucide-react';
import { CityResult, searchCity } from '../api/weather';

interface CitySearchProps {
  onCitySelect: (city: CityResult) => void;
}

export const CitySearch: React.FC<CitySearchProps> = ({ onCitySelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (val: string) => {
    setQuery(val);
    if (val.length > 2) {
      setLoading(true);
      const cities = await searchCity(val);
      setResults(cities);
      setLoading(false);
      setIsOpen(true);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative w-full max-w-md z-50" ref={searchRef}>
      <div className="relative">
        <input
          type="text"
          className="w-full bg-white/20 backdrop-blur-md text-white placeholder-white/70 border border-white/30 rounded-2xl py-3 pl-12 pr-4 outline-none focus:bg-white/30 transition-all text-right rtl shadow-lg"
          placeholder="جستجوی شهر..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          dir="rtl"
        />
        <Search className="absolute left-4 top-3.5 text-white/80 w-5 h-5" />
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute w-full mt-2 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl overflow-hidden text-gray-800 max-h-60 overflow-y-auto">
          {results.map((city) => (
            <button
              key={city.id}
              className="w-full px-4 py-3 text-right hover:bg-blue-50 flex items-center justify-end gap-3 transition-colors border-b border-gray-100 last:border-0"
              onClick={() => {
                onCitySelect(city);
                setQuery(city.name);
                setIsOpen(false);
              }}
            >
              <div className="flex flex-col items-end">
                <span className="font-medium text-gray-900">{city.name}</span>
                <span className="text-xs text-gray-500">{city.country} {city.admin1 ? ` - ${city.admin1}` : ''}</span>
              </div>
              <MapPin className="w-4 h-4 text-blue-500" />
            </button>
          ))}
        </div>
      )}
      
      {isOpen && results.length === 0 && query.length > 2 && !loading && (
        <div className="absolute w-full mt-2 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-4 text-center text-gray-500">
          شهری یافت نشد
        </div>
      )}
    </div>
  );
};
