import { defaultPlaceName, geoPlaceLabel, geoPlaceName, normalizeLongitude, PLACE_LIMIT, PLACE_NAME_MAX, placeCreateBody, placeUndoBody, pointToSave, savePlaceErrorText, validatePlaceName } from './place-save';

describe('validatePlaceName', () => {
  it('needs a name, trimmed, of at most 60 characters', () => {
    expect(validatePlaceName('')).toBe('Enter a name for the place');
    expect(validatePlaceName('   ')).toBe('Enter a name for the place');
    expect(validatePlaceName('Depot')).toBeUndefined();
    expect(validatePlaceName('x'.repeat(PLACE_NAME_MAX))).toBeUndefined();
    expect(validatePlaceName(`  ${'x'.repeat(PLACE_NAME_MAX)}  `)).toBeUndefined();
    expect(validatePlaceName('x'.repeat(PLACE_NAME_MAX + 1))).toBe('Use at most 60 characters');
  });
});

describe('pointToSave', () => {
  const centre = { lat: 28.123456789, lon: -81.5 };

  it('saves the selected place when there is one, and says so', () => {
    const p = pointToSave({ lat: 28.54, lon: -81.38, label: 'Orlando, FL', zoom: 11 }, centre, 6);
    expect(p).toMatchObject({ lat: 28.54, lon: -81.38, zoom: 11, source: 'selected' });
    expect(p?.text).toBe('The selected place: Orlando, FL (28.5400, -81.3800)');
  });

  it('saves the map centre and the map zoom otherwise', () => {
    const p = pointToSave(undefined, centre, 6.04);
    expect(p).toMatchObject({ lat: 28.123457, lon: -81.5, zoom: 6, source: 'centre' });
    expect(p?.text).toBe('The centre of the map (28.1235, -81.5000)');
  });

  it('wraps a longitude beyond 180 and has nothing without a centre', () => {
    expect(pointToSave(undefined, { lat: 10, lon: 190 })?.lon).toBe(-170);
    expect(pointToSave(undefined, { lat: 10, lon: -541 })?.lon).toBe(179);
    expect(pointToSave(undefined, undefined)).toBeUndefined();
  });
});

describe('normalizeLongitude', () => {
  it('keeps -180..180', () => {
    expect(normalizeLongitude(0)).toBe(0);
    expect(normalizeLongitude(180)).toBe(-180);
    expect(normalizeLongitude(-180)).toBe(-180);
    expect(normalizeLongitude(359)).toBe(-1);
    expect(normalizeLongitude(-81.38)).toBe(-81.38);
  });
});

describe('request bodies', () => {
  it('trims the name and leaves out a missing zoom', () => {
    expect(placeCreateBody('  Depot  ', { lat: 1, lon: 2 })).toEqual({ Name: 'Depot', Latitude: 1, Longitude: 2 });
    expect(placeCreateBody('Depot', { lat: 1, lon: 2, zoom: 9 })).toEqual({ Name: 'Depot', Latitude: 1, Longitude: 2, Zoom: 9 });
  });

  it('undo makes the same place again, without its id', () => {
    expect(placeUndoBody({ Id: 7, Name: 'Depot', Latitude: 1, Longitude: 2, Zoom: 9, CreatedDate: 1 })).toEqual({ Name: 'Depot', Latitude: 1, Longitude: 2, Zoom: 9 });
    expect(placeUndoBody({ Id: 7, Name: 'Depot', Latitude: 1, Longitude: 2 })).toEqual({ Name: 'Depot', Latitude: 1, Longitude: 2 });
  });
});

describe('defaultPlaceName', () => {
  it('is the label, cut to 60 characters at a word', () => {
    expect(defaultPlaceName(' Orlando ')).toBe('Orlando');
    expect(defaultPlaceName(undefined)).toBe('');
    const long = `${'word '.repeat(20)}end`;
    const name = defaultPlaceName(long);
    expect(name.length).toBeLessThanOrEqual(PLACE_NAME_MAX);
    expect(validatePlaceName(name)).toBeUndefined();
    expect(name.endsWith('word')).toBe(true);
  });
});

describe('savePlaceErrorText', () => {
  it('maps the two 409 codes and leaves the rest to the standard text', () => {
    expect(savePlaceErrorText('PlaceNameTaken', 409)).toBe('You already have a place with this name');
    expect(savePlaceErrorText('PlaceLimitReached', 409)).toBe(`You can keep ${PLACE_LIMIT} places. Delete one first`);
    expect(savePlaceErrorText('PlaceInvalid', 400)).toBeUndefined();
    expect(savePlaceErrorText(undefined, 503)).toBeUndefined();
  });
});

describe('geo result names', () => {
  const place = (extra: object) => ({ Latitude: 28.54, Longitude: -81.38, Precision: 'Locality', Address: { Label: 'Orlando, FL, USA', Locality: 'Orlando' }, ...extra });

  it('uses the place name, else the locality, else the first part of the label', () => {
    expect(geoPlaceName(place({ Name: 'Camping World Stadium' }))).toBe('Camping World Stadium');
    expect(geoPlaceName(place({}))).toBe('Orlando');
    expect(geoPlaceName(place({ Address: { Label: '1 Main St, Dallas, TX' } }))).toBe('1 Main St');
    expect(geoPlaceName(place({ Address: { Label: '' } }))).toBe('28.5400, -81.3800');
    expect(geoPlaceLabel(place({}))).toBe('Orlando, FL, USA');
  });
});
