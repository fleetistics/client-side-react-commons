import { roadChipOf, ROAD_STATE_BLACK_ICE } from './road-state';

describe('roadChipOf', () => {
  it('black ice for state 16, whatever the temperature', () => {
    expect(roadChipOf({ RoadState: ROAD_STATE_BLACK_ICE, RoadTempC: 10 })).toBe('black-ice');
    expect(roadChipOf({ RoadState: 16, RoadTempC: undefined })).toBe('black-ice');
    expect(roadChipOf({ RoadState: 16, RoadTempC: -5 })).toBe('black-ice');
  });

  it('freezing at or below 0 °C', () => {
    expect(roadChipOf({ RoadState: 0, RoadTempC: -0.1 })).toBe('freezing');
    expect(roadChipOf({ RoadState: 0, RoadTempC: 0 })).toBe('freezing');
    expect(roadChipOf({ RoadState: 0, RoadTempC: -20 })).toBe('freezing');
  });

  it('near freezing above 0 and at most 3 °C', () => {
    expect(roadChipOf({ RoadState: 0, RoadTempC: 0.1 })).toBe('near-freezing');
    expect(roadChipOf({ RoadState: 0, RoadTempC: 3 })).toBe('near-freezing');
  });

  it('nothing above 3 °C', () => {
    expect(roadChipOf({ RoadState: 0, RoadTempC: 3.1 })).toBeNull();
    expect(roadChipOf({ RoadState: 0, RoadTempC: 25 })).toBeNull();
  });

  it('nothing when the road values are missing', () => {
    expect(roadChipOf({ RoadState: 0 })).toBeNull();
    expect(roadChipOf({ RoadState: 0, RoadTempC: null })).toBeNull();
    expect(roadChipOf({ RoadState: 0, RoadTempC: NaN })).toBeNull();
  });
});
