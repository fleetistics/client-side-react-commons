import type { MapWeatherLayer } from '../../dataLayer/model/map-weather/map-weather';
import { activeLayers, drawClassOf, layersForView, radarLayerOf, tierOf, toggleKey } from './weather-view';

const layer = (Key: string, Kind: MapWeatherLayer['Kind'], extra: Partial<MapWeatherLayer> = {}): MapWeatherLayer =>
  ({ Key, Name: Key, Kind, Provider: 'p', Attribution: '', Quantity: 'temperature', ColorStops: [], Opacity: 0.7, Time: { StepSeconds: 3600, BackSeconds: 0, AheadSeconds: 0 }, ...extra }) as MapWeatherLayer;

const radar = layer('owm3.radar', 'tiles');
const clouds = layer('owm3.clouds', 'field', { Field: { Variable: 'scalar' } });
const arrows = layer('owm3.wind_direction', 'field', { Field: { Variable: 'wind-direction' } });
const road = layer('owm.road', 'vehicles');
const all = [radar, clouds, arrows, road];

describe('tierOf', () => {
  it('uses the server tier when sent', () => {
    expect(tierOf(layer('a', 'field', { Tier: 'free' }))).toBe('free');
    expect(tierOf(layer('a', 'tiles', { Tier: 'pro' }))).toBe('pro');
  });
  it('reads a v1 server (no Tier): radar free, the rest pro', () => {
    expect(tierOf(radar)).toBe('free');
    expect(tierOf(clouds)).toBe('pro');
    expect(tierOf(road)).toBe('pro');
  });
});

describe('layersForView', () => {
  it('free offers radar only, pro offers all in the server order', () => {
    expect(layersForView('free', all)).toEqual([radar]);
    expect(layersForView('pro', all)).toEqual(all);
  });
  it('finds the radar layer', () => {
    expect(radarLayerOf(all)).toBe(radar);
    expect(radarLayerOf(undefined)).toBeUndefined();
  });
});

describe('activeLayers', () => {
  it('keeps the order the user switched them on, drops unknown keys and duplicates', () => {
    expect(activeLayers(['owm.road', 'gone', 'owm3.radar', 'owm.road'], 'pro', all)).toEqual([road, radar]);
  });
  it('the free view ignores a layer it does not have', () => {
    expect(activeLayers(['owm3.clouds', 'owm3.radar'], 'free', all)).toEqual([radar]);
  });
  it('gives nothing before the list has loaded', () => {
    expect(activeLayers(['owm3.radar'], 'pro', undefined)).toEqual([]);
  });
});

describe('toggleKey', () => {
  it('adds at the end and removes', () => {
    expect(toggleKey(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleKey(['a', 'b'], 'a')).toEqual(['b']);
  });
});

describe('drawClassOf', () => {
  it('colour layers under arrows under rings', () => {
    expect(drawClassOf(radar)).toBe('colour');
    expect(drawClassOf(clouds)).toBe('colour');
    expect(drawClassOf(arrows)).toBe('arrows');
    expect(drawClassOf(road)).toBe('rings');
  });
});
