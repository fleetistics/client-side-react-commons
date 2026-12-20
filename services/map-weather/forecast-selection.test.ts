import { resolveSelection, selectionLabel } from './forecast-selection';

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
