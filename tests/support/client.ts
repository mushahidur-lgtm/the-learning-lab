// The part of supabase-js the app uses, over anything that can run a call. Used by the unit tests and in the browser tests.
export type Call = {
  op: "select" | "insert" | "upsert" | "update" | "delete" | "rpc";
  t: string;
  row?: any;
  args?: Record<string, any>;
  eq: Record<string, any>;
  /** For times only */ in?: [string, string[]];
  order: string[];
  range?: [number, number];
};
type Reply = { data: any; error: any };
export function tables(run: (c: Call) => Promise<Reply>) {
  const query = (c: Call): any => {
    let sent: Promise<Reply> | undefined;
    const send = () => (sent ??= run(structuredClone(c)));
    const one = (must: boolean) =>
      send().then(r =>
        r.error
          ? r
          : r.data.length || !must
            ? { data: r.data[0] ?? null, error: null }
            : { data: null, error: { code: "PGRST116" } },
      );
    const q: any = {
      eq: (k: string, v: any) => {
        c.eq[k] = v;
        return q;
      },
      in: (k: string, v: string[]) => {
        c.in = [k, v];
        return q;
      },
      match: (m: object) => {
        Object.assign(c.eq, m);
        return q;
      },
      order: (k: string) => {
        c.order.push(k);
        return q;
      },
      range: (a: number, b: number) => {
        c.range = [a, b];
        return q;
      },
      select: () => q,
      single: () => one(true),
      maybeSingle: () => one(false),
      then: (...a: [any, any]) => send().then(...a),
    };
    return q;
  };
  return {
    from: (t: string) => ({
      select: () => query({ op: "select", t, eq: {}, order: [] }),
      insert: (row: any) => query({ op: "insert", t, row, eq: {}, order: [] }),
      upsert: (row: any) => query({ op: "upsert", t, row, eq: {}, order: [] }),
      update: (row: any) => query({ op: "update", t, row, eq: {}, order: [] }),
      delete: () => query({ op: "delete", t, eq: {}, order: [] }),
    }),
    rpc: (t: string, args: any) => query({ op: "rpc", t, args, eq: {}, order: [] }),
  };
}
