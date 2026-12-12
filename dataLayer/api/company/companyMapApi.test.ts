import { installApiMock, jsonResponse } from '@test-utils';
import { makeStore } from '@/client-side.Commons/dataLayer/core/store';
import { getErrorStatus } from '@/client-side.Commons/dataLayer/core/apiError';
import { fetchCompanyMapContext } from './companyMapApi';

const PATH = '/api/company/map-context';

const delta = (cursor: number) => ({
  DbLastUpdate: cursor,
  Users: Array.from({ length: 500 }, (_, i) => ({ Id: i, DisplayName: `U${i}`, StatusId: 1 })),
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

afterEach(() => jest.restoreAllMocks());

describe('fetchCompanyMapContext', () => {
  it('posts the cursor and member hash, and leaves nothing in the RTK Query cache', async () => {
    let n = 0;
    const { requests } = installApiMock({ [`POST ${PATH}`]: () => jsonResponse(delta(1000 + ++n)) });
    const store = makeStore({ autoBatch: false });

    for (let i = 0; i < 4; i++) {
      const result = await fetchCompanyMapContext(store.dispatch, { DbLastUpdate: 1000 + i, MemberSetHash: `h${i}` });
      expect(result?.Users).toHaveLength(500);
    }
    expect(requests[0].body).toEqual({ DbLastUpdate: 1000, MemberSetHash: 'h0' });

    // keepUnusedDataFor: 0 removes each entry on a timer, so give it a moment.
    await sleep(100);
    expect(Object.keys(store.getState().api.queries)).toHaveLength(0);
  });

  it('returns null for a 204 (no changes)', async () => {
    installApiMock({ [`POST ${PATH}`]: () => new Response(null, { status: 204 }) });
    const store = makeStore({ autoBatch: false });
    await expect(fetchCompanyMapContext(store.dispatch, { DbLastUpdate: 5, MemberSetHash: 'x' })).resolves.toBeNull();
  });

  it('throws the RTK error for a 410, without retrying it', async () => {
    const { fetchMock } = installApiMock({ [`POST ${PATH}`]: () => jsonResponse({ status: 410, code: 'Gone' }, 410) });
    const store = makeStore({ autoBatch: false });
    const error = await fetchCompanyMapContext(store.dispatch, {}).then(
      () => undefined,
      (e) => e,
    );
    expect(getErrorStatus(error)).toBe(410);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
