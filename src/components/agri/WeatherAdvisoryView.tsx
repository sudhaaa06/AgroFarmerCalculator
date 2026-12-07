import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  LocateFixed,
  RefreshCw,
  Sun,
  WifiOff,
  Wind,
} from 'lucide-react';
import {
  buildFarmWeatherAdvisories,
  mapWmoWeatherCode,
} from '../../data/agriServicesData';
import { TAMIL_NADU_DISTRICTS } from '../../data/tamilNaduPlaces';
import { useApp } from '../../context/AppContext';

interface DailyForecastItem {
  date: string;
  maxC: number;
  minC: number;
  rainPct: number;
  precipMm: number;
  weatherCode: number;
}

interface WeatherSnapshot {
  locationLabel: string;
  temperatureC: number;
  apparentC: number;
  humidityPct: number;
  windKmh: number;
  precipMm: number;
  rainProbabilityPct: number;
  weatherCode: number;
  daily: DailyForecastItem[];
  isLive: boolean;
  lastUpdatedLabel: string;
  errorMessage?: string;
}

const WEATHER_CACHE_KEY = 'fc_last_live_weather_v1';

function readCachedWeather(districtId: string): WeatherSnapshot | null {
  try {
    const raw = window.localStorage.getItem(`${WEATHER_CACHE_KEY}_${districtId}`);
    if (!raw) return null;
    return JSON.parse(raw) as WeatherSnapshot;
  } catch {
    return null;
  }
}

function saveCachedWeather(districtId: string, snap: WeatherSnapshot): void {
  try {
    window.localStorage.setItem(`${WEATHER_CACHE_KEY}_${districtId}`, JSON.stringify(snap));
  } catch {
    // ignore storage errors
  }
}

export const WeatherAdvisoryView: React.FC = () => {
  const { showToast } = useApp();
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('thanjavur');
  const [loading, setLoading] = useState(true);
  const [snapshot, setSnapshot] = useState<WeatherSnapshot | null>(null);

  const selectedDistrict = useMemo(
    () =>
      TAMIL_NADU_DISTRICTS.find((d) => d.id === selectedDistrictId) ??
      TAMIL_NADU_DISTRICTS[0],
    [selectedDistrictId]
  );

  const fetchWeather = useCallback(
    async (lat: number, lng: number, label: string, cacheKeyId: string) => {
      setLoading(true);
      try {
        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
          `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max` +
          `&timezone=auto&forecast_days=7`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        const current = data.current ?? {};
        const dailyRaw = data.daily ?? {};
        const dates: string[] = dailyRaw.time ?? [];
        const daily: DailyForecastItem[] = dates.slice(0, 7).map((date, idx) => ({
          date,
          maxC: Number(dailyRaw.temperature_2m_max?.[idx] ?? 0),
          minC: Number(dailyRaw.temperature_2m_min?.[idx] ?? 0),
          rainPct: Number(dailyRaw.precipitation_probability_max?.[idx] ?? 0),
          precipMm: Number(dailyRaw.precipitation_sum?.[idx] ?? 0),
          weatherCode: Number(dailyRaw.weather_code?.[idx] ?? 1),
        }));

        const fresh: WeatherSnapshot = {
          locationLabel: label,
          temperatureC: Number(current.temperature_2m ?? 0),
          apparentC: Number(current.apparent_temperature ?? 0),
          humidityPct: Number(current.relative_humidity_2m ?? 0),
          windKmh: Number(current.wind_speed_10m ?? 0),
          precipMm: Number(current.precipitation ?? 0),
          rainProbabilityPct: daily[0]?.rainPct ?? 0,
          weatherCode: Number(current.weather_code ?? 1),
          daily,
          isLive: true,
          lastUpdatedLabel: new Date().toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }),
        };

        setSnapshot(fresh);
        saveCachedWeather(cacheKeyId, fresh);
      } catch {
        const cached = readCachedWeather(cacheKeyId);
        if (cached) {
          setSnapshot({
            ...cached,
            isLive: false,
            errorMessage:
              'Live weather server unreachable right now. Showing last saved forecast.',
          });
        } else {
          setSnapshot(null);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void fetchWeather(
      selectedDistrict.lat,
      selectedDistrict.lng,
      selectedDistrict.name,
      selectedDistrict.id
    );
  }, [selectedDistrict, fetchWeather]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      showToast('GPS location is not supported in this browser', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void fetchWeather(
          pos.coords.latitude,
          pos.coords.longitude,
          'My Farm GPS Location',
          'gps_last'
        );
      },
      () => {
        showToast('Could not access GPS permission — showing district weather', 'info');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const renderWeatherIcon = (
    kind: ReturnType<typeof mapWmoWeatherCode>['kind'],
    cls = 'w-6 h-6'
  ) => {
    switch (kind) {
      case 'clear':
        return <Sun className={`${cls} text-[#FDE047]`} />;
      case 'rain':
        return <CloudRain className={`${cls} text-sky-300`} />;
      case 'storm':
        return <CloudLightning className={`${cls} text-amber-300`} />;
      default:
        return <CloudSun className={`${cls} text-amber-200`} />;
    }
  };

  const weatherDesc = snapshot ? mapWmoWeatherCode(snapshot.weatherCode) : null;
  const advisories = snapshot
    ? buildFarmWeatherAdvisories({
        temperatureC: snapshot.temperatureC,
        humidityPct: snapshot.humidityPct,
        windKmh: snapshot.windKmh,
        rainProbabilityPct: snapshot.rainProbabilityPct,
        precipMm: snapshot.precipMm,
      })
    : [];

  return (
    <div className="space-y-5">
      {/* Location Picker & Refresh */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <label
            htmlFor="weather-district"
            className="text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-200"
          >
            District Forecast:
          </label>
          <select
            id="weather-district"
            value={selectedDistrictId}
            onChange={(e) => setSelectedDistrictId(e.target.value)}
            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm font-semibold"
          >
            {TAMIL_NADU_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.tamilName})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUseGps}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
          >
            <LocateFixed className="w-4 h-4" />
            <span>My GPS Location</span>
          </button>
          <button
            type="button"
            onClick={() =>
              void fetchWeather(
                selectedDistrict.lat,
                selectedDistrict.lng,
                selectedDistrict.name,
                selectedDistrict.id
              )
            }
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-xs font-bold"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Unavailable State */}
      {!loading && !snapshot && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 p-6 text-center space-y-3">
          <WifiOff className="w-8 h-8 text-amber-600 mx-auto" />
          <p className="font-bold text-gray-900 dark:text-white">
            Live Weather Data Temporarily Unavailable
          </p>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 max-w-md mx-auto">
            Connect to the internet and tap Refresh to load the live 7-day Open-Meteo forecast for {selectedDistrict.name}. No fake forecast numbers are displayed offline.
          </p>
          <button
            type="button"
            onClick={() =>
              void fetchWeather(
                selectedDistrict.lat,
                selectedDistrict.lng,
                selectedDistrict.name,
                selectedDistrict.id
              )
            }
            className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Weather Content */}
      {snapshot && weatherDesc && (
        <>
          {snapshot.errorMessage && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>{snapshot.errorMessage}</span>
            </div>
          )}

          {/* Hero Weather Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#14532D] via-[#15803D] to-sky-800 text-white p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  {renderWeatherIcon(weatherDesc.kind, 'w-8 h-8')}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-extrabold">
                      {snapshot.locationLabel}
                    </h2>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        snapshot.isLive
                          ? 'bg-emerald-400/25 text-emerald-100'
                          : 'bg-amber-400/25 text-amber-100'
                      }`}
                    >
                      {snapshot.isLive ? 'Live Open-Meteo API' : 'Cached Last Sync'}
                    </span>
                  </div>
                  <p className="text-sm text-emerald-100 mt-0.5">
                    {weatherDesc.label} • Feels like {snapshot.apparentC.toFixed(1)}°C • Last updated: {snapshot.lastUpdatedLabel}
                  </p>
                </div>
              </div>

              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                {Math.round(snapshot.temperatureC)}°C
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/15 text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-200 shrink-0" />
                <div>
                  <p className="text-emerald-100 text-[11px]">Humidity</p>
                  <p className="font-bold">{Math.round(snapshot.humidityPct)}%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Wind className="w-4 h-4 text-emerald-200 shrink-0" />
                <div>
                  <p className="text-emerald-100 text-[11px]">Wind Speed</p>
                  <p className="font-bold">{Math.round(snapshot.windKmh)} km/h</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-sky-200 shrink-0" />
                <div>
                  <p className="text-emerald-100 text-[11px]">Rain Chance</p>
                  <p className="font-bold">{snapshot.rainProbabilityPct}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Farm Advisories */}
          <div className="space-y-3">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
              Today&apos;s Farm Work &amp; Spray Advisory
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {advisories.map((adv) => (
                <div
                  key={adv.id}
                  className={`rounded-2xl border p-4 space-y-2 ${
                    adv.level === 'good'
                      ? 'bg-[#DCFCE7]/50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900'
                      : adv.level === 'caution'
                        ? 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900'
                        : 'bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {adv.level === 'good' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
                    ) : (
                      <AlertTriangle
                        className={`w-5 h-5 shrink-0 ${
                          adv.level === 'alert' ? 'text-red-600' : 'text-amber-600'
                        }`}
                      />
                    )}
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                      {adv.title}
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {adv.message}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day Forecast Strip */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
            <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              7-Day Weather Forecast
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {snapshot.daily.map((day, i) => {
                const info = mapWmoWeatherCode(day.weatherCode);
                const label =
                  i === 0
                    ? 'Today'
                    : new Date(day.date).toLocaleDateString('en-IN', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                      });
                return (
                  <div
                    key={day.date}
                    className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/70 border border-gray-100 dark:border-gray-700 p-3 text-center space-y-1.5"
                  >
                    <p className="text-xs font-bold text-gray-800 dark:text-gray-200">{label}</p>
                    <div className="flex justify-center">
                      {info.kind === 'clear' ? (
                        <Sun className="w-6 h-6 text-[#EAB308]" />
                      ) : info.kind === 'rain' ? (
                        <CloudRain className="w-6 h-6 text-sky-500" />
                      ) : (
                        <Cloud className="w-6 h-6 text-gray-400" />
                      )}
                    </div>
                    <p className="text-sm font-extrabold text-gray-900 dark:text-white">
                      {Math.round(day.maxC)}° / {Math.round(day.minC)}°
                    </p>
                    <p className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold">
                      {day.rainPct}% • {day.precipMm.toFixed(1)}mm
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
