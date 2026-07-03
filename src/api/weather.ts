import axios from 'axios';

export interface WeatherData {
  current: {
    temperature: number;
    weatherCode: number;
    windSpeed: number;
    humidity: number;
    isDay: number;
  };
  daily: {
    time: string;
    weatherCode: number;
    temperatureMax: number;
    temperatureMin: number;
  }[];
  hourly: {
    time: string;
    temperature: number;
    weatherCode: number;
  }[];
}

export interface CityResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

// Map WMO weather codes to readable descriptions and icon names
export const getWeatherDescription = (code: number): string => {
  const codes: Record<number, string> = {
    0: 'آسمان صاف',
    1: 'کمی ابری',
    2: 'نیمه ابری',
    3: 'ابری',
    45: 'مه‌آلود',
    48: 'مه یخی',
    51: 'باران ریز',
    53: 'باران ملایم',
    55: 'باران شدید',
    61: 'باران پراکنده',
    63: 'باران',
    65: 'باران سیل‌آسا',
    71: 'برف سبک',
    73: 'برف',
    75: 'برف سنگین',
    77: 'دانه برف',
    80: 'رگبار خفیف',
    81: 'رگبار',
    82: 'رگبار شدید',
    95: 'رعد و برق',
    96: 'تگرگ خفیف',
    99: 'تگرگ شدید',
  };
  return codes[code] || 'نامشخص';
};

export const searchCity = async (query: string): Promise<CityResult[]> => {
  try {
    const response = await axios.get(
      `https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=5&language=en&format=json`
    );
    return response.data.results || [];
  } catch (error) {
    console.error('Error searching city:', error);
    return [];
  }
};

export const getWeather = async (lat: number, lon: number): Promise<WeatherData | null> => {
  try {
    const response = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
    );

    const data = response.data;
    
    return {
      current: {
        temperature: data.current.temperature_2m,
        weatherCode: data.current.weather_code,
        windSpeed: data.current.wind_speed_10m,
        humidity: data.current.relative_humidity_2m,
        isDay: data.current.is_day,
      },
      daily: data.daily.time.map((time: string, index: number) => ({
        time: time,
        weatherCode: data.daily.weather_code[index],
        temperatureMax: data.daily.temperature_2m_max[index],
        temperatureMin: data.daily.temperature_2m_min[index],
      })),
      hourly: data.hourly.time.slice(0, 24).map((time: string, index: number) => ({
        time: time,
        temperature: data.hourly.temperature_2m[index],
        weatherCode: data.hourly.weather_code[index],
      }))
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    return null;
  }
};
