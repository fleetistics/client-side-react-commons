// Which icon the map draws for a thing: the resolution chain of companyMapIcons_spec.md section 5.
//
// The server sends the company's rows and all platform rows (GET /api/company/map-icons/config) and does no resolution; this
// is the one place that decides. It is pure (no store, no DOM) and must give exactly the answers of
// `MapIconResolution.fixture.json`, the same cases the server's own resolver passes (server-side-base-api-server/tests/
// MapIconResolution.fixture.json: keep the two files identical).
//
// A row is a slot of category + kind + state, where an absent kind or state means "any". For a thing with a kind and a state
// the chain tries, in this order:
//   1. the company's row for the exact kind and state      5. the platform's, the same four in the same order
//   2. the company's row for the kind, any state           6.
//   3. the company's row for the state, any kind           7.
//   4. the company's row for the category alone            8.
// The first hit wins, so a company row of any specificity beats every platform row. A thing without a kind (or a state) skips
// the steps that need one; the step numbers do not shift. A kind (or state) that no row names simply finds nothing in the
// steps that need it, so it resolves exactly like none: the map may ask about a kind the catalog does not know.

export interface MapIconRowKey {
  /** `company` or `platform`. Rows of another company are never sent, so there is no third value. */
  Scope: string;
  Category: string;
  Kind?: string | null;
  State?: string | null;
}

export interface MapIconResolution<T extends MapIconRowKey> {
  row: T;
  /** 1 to 4 for the company's rows, 5 to 8 for the platform's (see above). */
  step: number;
}

export type MapIconResolver<T extends MapIconRowKey> = (
  category: string,
  kind?: string | null,
  state?: string | null,
) => MapIconResolution<T> | null;

const SEP = '\u0001';
const keyOf = (scope: string, category: string, kind: string | null | undefined, state: string | null | undefined) =>
  `${scope}${SEP}${category}${SEP}${kind ?? ''}${SEP}${state ?? ''}`;

/**
 * Indexes the rows once and returns the resolver: each answer is at most eight map lookups, so a refresh of 500 markers does
 * not scan the rows 500 times. Build it again when the config changes. A slot is unique per scope; if the same slot appears
 * twice the first row wins.
 */
export function createMapIconResolver<T extends MapIconRowKey>(rows: readonly T[]): MapIconResolver<T> {
  const bySlot = new Map<string, T>();
  for (const row of rows) {
    const key = keyOf(row.Scope, row.Category, row.Kind, row.State);
    if (!bySlot.has(key)) bySlot.set(key, row);
  }

  return (category, kind, state) => {
    let step = 0;
    for (const scope of ['company', 'platform']) {
      for (const [useKind, useState] of [[true, true], [true, false], [false, true], [false, false]] as const) {
        step++;
        // A step that needs a kind or a state is skipped when the thing has none.
        if ((useKind && !kind) || (useState && !state)) continue;
        const row = bySlot.get(keyOf(scope, category, useKind ? kind : null, useState ? state : null));
        if (row) return { row, step };
      }
    }
    return null;
  };
}
