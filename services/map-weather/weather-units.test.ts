import { formatWeatherValue, formatWind, weatherUnit } from './weather-units';
import type { MapWeatherQuantity } from '@/client-side.Commons/dataLayer/model/map-weather/map-weather';

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 4);

describe('weatherUnit', () => {
  it('temperature: °C, or °F in Standard', () => {
    const c = weatherUnit('temperature', 'Metric');
    const f = weatherUnit('temperature', 'Standard');
    expect([c.label, f.label]).toEqual(['°C', '°F']);
    close(c.toDisplay(21), 21);
    close(f.toDisplay(0), 32);
    close(f.toDisplay(100), 212);
    close(f.toDisplay(-40), -40);
  });

  it('road surface temperature follows temperature', () => {
    close(weatherUnit('road-surface-temperature', 'Standard').toDisplay(-5), 23);
  });

  it('precipitation: mm and mm/h, or in and in/h', () => {
    expect(weatherUnit('precipitation-amount', 'Metric').label).toBe('mm');
    expect(weatherUnit('precipitation-amount', 'Standard').label).toBe('in');
    close(weatherUnit('precipitation-amount', 'Standard').toDisplay(25.4), 1);
    expect(weatherUnit('precipitation-rate', 'Metric').label).toBe('mm/h');
    expect(weatherUnit('precipitation-rate', 'Standard').label).toBe('in/h');
    close(weatherUnit('precipitation-rate', 'Standard').toDisplay(50.8), 2);
  });

  it('snow depth: the base is metres; cm, or in', () => {
    expect(weatherUnit('snow-depth', 'Metric').label).toBe('cm');
    close(weatherUnit('snow-depth', 'Metric').toDisplay(0.35), 35);
    expect(weatherUnit('snow-depth', 'Standard').label).toBe('in');
    close(weatherUnit('snow-depth', 'Standard').toDisplay(1), 39.3701);
  });

  it('wind speed: the base is m/s; km/h, or mph', () => {
    expect(weatherUnit('wind-speed', 'Metric').label).toBe('km/h');
    close(weatherUnit('wind-speed', 'Metric').toDisplay(10), 36);
    expect(weatherUnit('wind-speed', 'Standard').label).toBe('mph');
    close(weatherUnit('wind-speed', 'Standard').toDisplay(10), 22.3694);
  });

  it('radar reflectivity stays dBZ', () => {
    expect(weatherUnit('radar-reflectivity', 'Standard').label).toBe('dBZ');
    expect(weatherUnit('radar-reflectivity', 'Metric').toDisplay(33)).toBe(33);
  });

  it('every conversion is invertible (fromDisplay undoes toDisplay) for both systems', () => {
    const quantities: MapWeatherQuantity[] = ['temperature', 'precipitation-amount', 'precipitation-rate', 'snow-depth', 'wind-speed', 'radar-reflectivity', 'road-surface-temperature'];
    for (const q of quantities) {
      for (const system of ['Metric', 'Standard'] as const) {
        const u = weatherUnit(q, system);
        close(u.fromDisplay(u.toDisplay(12.34)), 12.34);
      }
    }
  });
});

describe('formatWeatherValue and formatWind', () => {
  it('writes the value with its unit', () => {
    expect(formatWeatherValue('temperature', 1, 'Standard')).toBe('34 °F');
    expect(formatWeatherValue('temperature', 1, 'Metric')).toBe('1 °C');
    expect(formatWeatherValue('precipitation-rate', 2, 'Metric')).toBe('2.0 mm/h');
    expect(formatWeatherValue('precipitation-rate', 8.89, 'Standard')).toBe('0.35 in/h');
  });

  it('does not write a minus before zero', () => {
    expect(formatWeatherValue('temperature', -0.2, 'Metric')).toBe('0 °C');
  });

  it('wind: where it comes from and the speed in the user\'s unit', () => {
    expect(formatWind(-5.37, 5.37, 'Standard')).toBe('SE 17 mph'); // blowing to the north-west: comes from the south-east
    expect(formatWind(5.37, -5.37, 'Metric')).toBe('NW 27 km/h'); // blowing to the south-east: comes from the north-west
  });

  it('says Calm below 0.3 m/s', () => {
    expect(formatWind(0.1, 0.1, 'Standard')).toBe('Calm');
  });

  it('cloud cover is a percentage in both systems', () => {
    expect(formatWeatherValue('cloud-cover', 62.4, 'Standard')).toBe('62 %');
    expect(formatWeatherValue('cloud-cover', 62.4, 'Metric')).toBe('62 %');
  });
});
