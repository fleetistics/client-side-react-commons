import { chosenSelection, resolveSelection, selectionLabel } from './forecast-selection';

const items = [{ Id: 2, Label: 'Truck 2' }, { Id: 1, Label: 'Truck 10' }, { Id: 3, Label: 'Truck 1' }];

describe('resolveSelection', () => {
  it('free: the chosen vehicle, else the first by name', () => {
    expect(resolveSelection({ kind: 'device', id: 2 }, 'free', items)).toEqual({ kind: 'device', id: 2 });
    expect(resolveSelection(undefined, 'free', items)).toEqual({ kind: 'device', id: 3 });
  });
  it('free: All assets is not available, and a vehicle that left falls back to the first', () => {
    expect(resolveSelection({ kind: 'all' }, 'free', items)).toEqual({ kind: 'device', id: 3 });
    expect(resolveSelection({ kind: 'device', id: 99 }, 'free', items)).toEqual({ kind: 'device', id: 3 });
  });
  it('free with no vehicles has no selection', () => {
    expect(resolveSelection(undefined, 'free', [])).toBeUndefined();
  });
  it('pro: All assets by default, or the chosen vehicle', () => {
    expect(resolveSelection(undefined, 'pro', items)).toEqual({ kind: 'all' });
    expect(resolveSelection({ kind: 'device', id: 1 }, 'pro', items)).toEqual({ kind: 'device', id: 1 });
    expect(resolveSelection({ kind: 'device', id: 99 }, 'pro', items)).toEqual({ kind: 'all' });
    expect(resolveSelection(undefined, 'pro', [])).toEqual({ kind: 'all' });
  });
});

describe('selectionLabel', () => {
  it('names the selection, and the map centre when All assets had no company place', () => {
    expect(selectionLabel({ kind: 'all' }, items)).toBe('All assets');
    expect(selectionLabel({ kind: 'all' }, items, true)).toBe('Map centre');
    expect(selectionLabel({ kind: 'device', id: 2 }, items)).toBe('Truck 2');
    expect(selectionLabel({ kind: 'device', id: 99 }, items)).toBe('Vehicle');
  });
});

describe('a picked place', () => {
  const place = { kind: 'place', lat: 28.54, lon: -81.38, label: 'Orlando, FL' } as const;

  it('drives the forecast in Pro and is ignored in Free', () => {
    expect(resolveSelection(place, 'pro', items)).toEqual(place);
    expect(resolveSelection(place, 'free', items)).toEqual({ kind: 'device', id: 3 });
  });

  it('is labelled with its name, else its coordinates', () => {
    expect(selectionLabel(place, items)).toBe('Orlando, FL');
    expect(selectionLabel({ kind: 'place', lat: 28.54, lon: -81.38 }, items)).toBe('28.5400, -81.3800');
    expect(selectionLabel({ kind: 'place', lat: 1, lon: 2, label: '  ' }, items)).toBe('1.0000, 2.0000');
  });
});

describe('chosenSelection: one place for the pin and the forecast', () => {
  const place = { lat: 28.54, lon: -81.38, label: 'Orlando, FL', zoom: 11 };
  const truck = { kind: 'device', id: 3 } as const;

  it('follows the place in Pro and returns the user pick when the place is left', () => {
    expect(chosenSelection(place, truck, 'pro')).toEqual({ kind: 'place', lat: 28.54, lon: -81.38, label: 'Orlando, FL', zoom: 11 });
    expect(chosenSelection(undefined, truck, 'pro')).toEqual(truck);
    expect(chosenSelection(undefined, undefined, 'pro')).toBeUndefined();
  });

  it('ignores the place in Free, where it is only a pin', () => {
    expect(chosenSelection(place, truck, 'free')).toEqual(truck);
    expect(chosenSelection(place, undefined, 'free')).toBeUndefined();
  });

  it('shows the latest place after a trip through Free, because there is only one place', () => {
    const second = { lat: 48.85, lon: 2.35, label: 'Paris' };
    // Pro with Orlando, Free with Paris picked (replaces Orlando), Pro again
    expect(chosenSelection(second, truck, 'pro')).toMatchObject({ kind: 'place', label: 'Paris' });
  });

  it('never hands a stored place selection on without a place', () => {
    expect(chosenSelection(undefined, { kind: 'place', lat: 1, lon: 2 }, 'pro')).toBeUndefined();
  });
});
