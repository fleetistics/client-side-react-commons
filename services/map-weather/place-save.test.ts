import { centreSavePoint, defaultPlaceName, defaultSaveChoice, geoPlaceLabel, geoPlaceName, nameForChoice, normalizeLongitude, PLACE_LIMIT, PLACE_NAME_MAX, placeCreateBody, placeUndoBody, savePlaceErrorText, selectedSavePoint, validatePlaceName } from './place-save';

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

describe('save points', () => {
  it('describes the selected place with its label and its own zoom', () => {
    const p = selectedSavePoint({ lat: 28.54, lon: -81.38, label: 'Orlando, FL', zoom: 11 });
    expect(p).toMatchObject({ lat: 28.54, lon: -81.38, zoom: 11, source: 'selected' });
    expect(p.text).toBe('The selected place: Orlando, FL (28.5400, -81.3800)');
    // coordinates have no zoom: none is saved
    expect(selectedSavePoint({ lat: 1, lon: 2 }).zoom).toBeUndefined();
  });

  it('describes the map centre with the current map zoom', () => {
    const p = centreSavePoint({ lat: 28.123456789, lon: -81.5 }, 6.04);
    expect(p).toMatchObject({ lat: 28.123457, lon: -81.5, zoom: 6, source: 'centre' });
    expect(p.text).toBe('The map centre (28.1235, -81.5000)');
    expect(centreSavePoint({ lat: 1, lon: 2 }).zoom).toBeUndefined();
  });

  it('wraps a longitude beyond 180', () => {
    expect(centreSavePoint({ lat: 10, lon: 190 }).lon).toBe(-170);
    expect(centreSavePoint({ lat: 10, lon: -541 }).lon).toBe(179);
  });
});

describe('defaultSaveChoice', () => {
  // A view 20 degrees wide and 10 high, centred on Orlando: a quarter is 5 degrees east-west and 2.5 north-south.
  const centre = { lat: 28.5, lon: -81.4 };
  const view = { west: -91.4, south: 23.5, east: -71.4, north: 33.5 };

  it('is the centre when nothing is selected', () => {
    expect(defaultSaveChoice(undefined, centre, view)).toBe('centre');
  });

  it('is the selected place while the map is still on it', () => {
    expect(defaultSaveChoice({ lat: 28.5, lon: -81.4 }, centre, view)).toBe('selected');
    expect(defaultSaveChoice({ lat: 29.5, lon: -79 }, centre, view)).toBe('selected');
  });

  it('is the centre once the map has moved away: Florida picked, the map is over Spain', () => {
    expect(defaultSaveChoice({ lat: 27.5421, lon: -82.5604 }, { lat: 40, lon: -3.7 }, { west: -13.7, south: 35, east: 6.3, north: 45 })).toBe('centre');
  });

  it('is the centre when the place is in the view but farther than a quarter of it from the centre', () => {
    expect(defaultSaveChoice({ lat: 28.5, lon: -75 }, centre, view)).toBe('centre');
    expect(defaultSaveChoice({ lat: 32.5, lon: -81.4 }, centre, view)).toBe('centre');
  });

  it('is the centre when the place is outside the view even if the numbers are close', () => {
    const narrow = { west: -81.5, south: 28.4, east: -81.3, north: 28.6 };
    expect(defaultSaveChoice({ lat: 28.5, lon: -81.0 }, { lat: 28.5, lon: -81.4 }, narrow)).toBe('centre');
  });

  it('measures east-west across the antimeridian', () => {
    const fiji = { lat: -17, lon: 179.5 };
    const v = { west: 169.5, south: -22, east: 189.5, north: -12 };
    expect(defaultSaveChoice({ lat: -17, lon: -179 }, fiji, v)).toBe('selected');
  });

  it('trusts a place only within half a degree of the centre when the view is unknown', () => {
    expect(defaultSaveChoice({ lat: 28.6, lon: -81.5 }, centre, undefined)).toBe('selected');
    expect(defaultSaveChoice({ lat: 30, lon: -81.4 }, centre, undefined)).toBe('centre');
  });
});

describe('nameForChoice', () => {
  it('prefills the short name for the selected place and nothing for the map centre', () => {
    expect(nameForChoice('selected', 'Orlando', false, '')).toBe('Orlando');
    expect(nameForChoice('centre', 'Orlando', false, 'Orlando')).toBe('');
  });

  it('never overwrites a name the user typed', () => {
    expect(nameForChoice('centre', 'Orlando', true, 'My depot')).toBe('My depot');
    expect(nameForChoice('selected', 'Orlando', true, 'My depot')).toBe('My depot');
    expect(nameForChoice('selected', 'Orlando', true, '')).toBe('');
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
