import type { MapWeatherForecast, MapWeatherForecastHour } from '../../dataLayer/model/map-weather/map-weather';
import { refreshLabel, updatedText, dayLabel, forecastErrorText, glyphOf, hourLabel, hourPrecipText, isNightIcon, next24Hours, nextHours, percentText, precipText, rainSoonText, tempText, visibilityText, windText, windRangeText, startsDay, weekdayShort, forecastHourAt } from './weather-forecast';

const NOW = Date.UTC(2026, 11, 18, 14, 25) / 1000;
const hour = (offset: number, extra: Partial<MapWeatherForecastHour> = {}): MapWeatherForecastHour => ({ Time: Date.UTC(2026, 11, 18, 14) / 1000 + offset * 3600, ...extra });
const forecastOf = (hourly: MapWeatherForecastHour[]): MapWeatherForecast => ({ Timezone: 'America/Chicago', TimezoneOffsetSeconds: -21600, Time: NOW, Attribution: '', Current: { Time: NOW }, Hourly: hourly, Daily: [] });

describe('glyphOf', () => {
  it('maps OpenWeather condition ids to icon families', () => {
    expect(glyphOf(211)).toBe('thunder');
    expect(glyphOf(301)).toBe('drizzle');
    expect(glyphOf(502)).toBe('rain');
    expect(glyphOf(511)).toBe('sleet');
    expect(glyphOf(601)).toBe('snow');
    expect(glyphOf(615)).toBe('sleet');
    expect(glyphOf(741)).toBe('fog');
    expect(glyphOf(771)).toBe('wind');
    expect(glyphOf(800)).toBe('clear-day');
    expect(glyphOf(800, true)).toBe('clear-night');
    expect(glyphOf(802)).toBe('partly-day');
    expect(glyphOf(802, true)).toBe('partly-night');
    expect(glyphOf(803)).toBe('cloudy');
    expect(glyphOf(804)).toBe('overcast');
    expect(glyphOf(undefined)).toBe('unknown');
    expect(glyphOf(999)).toBe('unknown');
  });
  it('reads night from the icon code', () => {
    expect(isNightIcon('10n')).toBe(true);
    expect(isNightIcon('10d')).toBe(false);
    expect(isNightIcon(undefined)).toBe(false);
  });
});

describe('value texts', () => {
  it('temperature in the user units, a dash for a missing value', () => {
    expect(tempText(20, 'Standard')).toBe('68 °F');
    expect(tempText(20, 'Metric')).toBe('20 °C');
    expect(tempText(undefined, 'Metric')).toBe('—');
    expect(tempText(null, 'Metric')).toBe('—');
  });
  it('wind with the direction it comes from', () => {
    expect(windText(10, 315, 'Metric')).toBe('36 km/h NW');
    expect(windText(10, undefined, 'Standard')).toBe('22 mph');
    expect(windText(undefined, 90, 'Standard')).toBe('—');
  });
  it('percent, visibility, precipitation', () => {
    expect(percentText(0.4)).toBe('40%');
    expect(percentText(undefined)).toBe('—');
    expect(visibilityText(10000, 'Metric')).toBe('10 km');
    expect(visibilityText(10000, 'Standard')).toBe('6.2 mi');
    expect(precipText(0.02, 'Metric')).toBe('');
    expect(precipText(6, 'Metric')).toBe('6.0 mm');
    expect(precipText(25.4, 'Standard')).toBe('1.00 in');
    expect(hourPrecipText(hour(0, { RainMmH: 1.2, SnowMmH: 0.5 }), 'Metric')).toBe('Rain 1.2 mm/h · Snow 0.5 mm/h');
    expect(hourPrecipText(hour(0), 'Metric')).toBe('');
  });
});

describe('labels in the place zone', () => {
  it('hours and days', () => {
    expect(hourLabel(Date.UTC(2026, 11, 18, 20) / 1000, 'America/Chicago')).toBe('2 PM');
    expect(dayLabel(NOW, 0, 'UTC')).toBe('Today');
    expect(dayLabel(NOW, 1, 'UTC')).toBe('Tomorrow');
    expect(dayLabel(Date.UTC(2026, 11, 20, 18) / 1000, 2, 'America/Chicago')).toBe('Sun, Dec 20');
  });
});

describe('nextHours', () => {
  const f = forecastOf([hour(-2), hour(-1), hour(0), hour(1), hour(2), hour(3)]);
  it('starts at the current hour and drops older ones', () => {
    expect(nextHours(f, NOW, 3).map((h) => h.Time)).toEqual([hour(0).Time, hour(1).Time, hour(2).Time]);
  });
  it('the 24-hour strip is the current hour and the 23 after, or fewer if the data is shorter', () => {
    expect(next24Hours(f, NOW)).toHaveLength(4);
    expect(next24Hours(forecastOf(Array.from({ length: 48 }, (_, i) => hour(i))), NOW)).toHaveLength(24);
  });
});

describe('rainSoonText', () => {
  const minutes = (wet: number[]) => Array.from({ length: 60 }, (_, i) => ({ Time: NOW - (NOW % 60) + i * 60, PrecipitationMmH: wet.includes(i) ? 1 : 0 }));
  it('says when rain starts', () => {
    expect(rainSoonText(minutes([12, 13, 14]), NOW - (NOW % 60))).toBe('Rain starting in 12 min');
  });
  it('says rain is falling and when it ends', () => {
    expect(rainSoonText(minutes([0, 1, 2, 3, 4]), NOW - (NOW % 60))).toBe('Raining now, ending in 5 min');
  });
  it('says rain lasts the whole hour', () => {
    expect(rainSoonText(minutes(Array.from({ length: 60 }, (_, i) => i)), NOW - (NOW % 60))).toBe('Raining for the next hour');
  });
  it('says nothing for a dry hour, no data or an empty list', () => {
    expect(rainSoonText(minutes([]), NOW)).toBeUndefined();
    expect(rainSoonText(undefined, NOW)).toBeUndefined();
    expect(rainSoonText(null, NOW)).toBeUndefined();
    expect(rainSoonText([], NOW)).toBeUndefined();
  });
  it('ignores drizzle under 0.1 mm/h', () => {
    expect(rainSoonText([{ Time: NOW, PrecipitationMmH: 0.05 }, { Time: NOW + 60, PrecipitationMmH: 0.09 }], NOW)).toBeUndefined();
  });
});

describe('forecastErrorText', () => {
  it('the missing subscription says Forecast not available', () => {
    expect(forecastErrorText('ForecastNotSubscribed', 503)).toBe('Forecast not available');
    expect(forecastErrorText('WeatherNotConfigured', 503)).toBe('Forecast not available');
  });
  it('other reasons', () => {
    expect(forecastErrorText('ForecastDeviceNotFound', 404)).toContain('not on the map');
    expect(forecastErrorText(undefined, 403)).toContain('not available for this company');
    expect(forecastErrorText(undefined, 502)).toContain('Retrying');
  });
});

describe('refresh tag', () => {
  it('free is fixed, pro counts down', () => {
    expect(refreshLabel('free')).toBe('Auto Refresh: 30 min');
    expect(refreshLabel('pro', 161)).toBe('Auto Refresh: 3 min · next 2:41');
    expect(refreshLabel('pro', 5)).toBe('Auto Refresh: 3 min · next 0:05');
    expect(refreshLabel('pro', -3)).toBe('Auto Refresh: 3 min · next 0:00');
    expect(refreshLabel('pro')).toBe('Auto Refresh: 3 min · next 0:00');
  });
  it('the updated time is in the place zone', () => {
    expect(updatedText(Date.UTC(2026, 11, 18, 20, 41), 'America/Chicago')).toBe('2:41 PM');
  });
});

describe('combined hour strip helpers', () => {
  it('writes the wind compactly, with a range when gusts are higher', () => {
    expect(windRangeText(3.6, 3.7, 180, 'Standard')).toBe('S 8');
    expect(windRangeText(6.7, 10.3, 270, 'Standard')).toBe('W 15-23');
    expect(windRangeText(5, undefined, undefined, 'Metric')).toBe('18');
    expect(windRangeText(undefined, 3, 90, 'Metric')).toBe('—');
  });
  it('finds the start of a day in the place zone', () => {
    const midnightNy = Date.UTC(2026, 11, 21, 5, 0) / 1000;
    expect(startsDay(midnightNy, 'America/New_York')).toBe(true);
    expect(startsDay(midnightNy, 'UTC')).toBe(false);
    expect(weekdayShort(midnightNy, 'America/New_York')).toBe('MON');
  });
  it('looks an hour up by its start time', () => {
    const f = { Hourly: [{ Time: 3600 }, { Time: 7200 }] } as never;
    expect(forecastHourAt(f, 7200)?.Time).toBe(7200);
    expect(forecastHourAt(f, 9000)).toBeUndefined();
    expect(forecastHourAt(undefined, 3600)).toBeUndefined();
  });
});
