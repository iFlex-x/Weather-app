import React from 'react';
import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  Moon,
  CloudMoon
} from 'lucide-react';

interface WeatherIconProps {
  code: number;
  isDay?: number; // 1 for day, 0 for night
  className?: string;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ code, isDay = 1, className }) => {
  // Clear sky
  if (code === 0) {
    return isDay ? <Sun className={className} /> : <Moon className={className} />;
  }

  // Partly cloudy
  if (code === 1 || code === 2) {
    return isDay ? <CloudSun className={className} /> : <CloudMoon className={className} />;
  }

  // Overcast
  if (code === 3) {
    return <Cloud className={className} />;
  }

  // Fog
  if (code === 45 || code === 48) {
    return <CloudFog className={className} />;
  }

  // Drizzle
  if ([51, 53, 55].includes(code)) {
    return <CloudDrizzle className={className} />;
  }

  // Rain
  if ([61, 63, 65, 80, 81, 82].includes(code)) {
    return <CloudRain className={className} />;
  }

  // Snow
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return <CloudSnow className={className} />;
  }

  // Thunderstorm
  if ([95, 96, 99].includes(code)) {
    return <CloudLightning className={className} />;
  }

  return <Sun className={className} />;
};
