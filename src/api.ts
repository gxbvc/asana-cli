import { ASANA_ACCESS_TOKEN } from "./config.js";

const BASE_URL = "https://app.asana.com/api/1.0";

interface AsanaResponse {
  data: any;
  next_page?: { offset: string; path: string; uri: string };
}

export async function asanaFetch(
  path: string,
  options: {
    method?: string;
    body?: any;
    params?: Record<string, string>;
  } = {}
): Promise<AsanaResponse> {
  const url = new URL(`${BASE_URL}${path}`);
  if (options.params) {
    for (const [k, v] of Object.entries(options.params)) {
      if (v) url.searchParams.set(k, v);
    }
  }

  const resp = await fetch(url.toString(), {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${ASANA_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: options.body ? JSON.stringify({ data: options.body }) : undefined,
  });

  if (!resp.ok) {
    const text = await resp.text();
    let msg = `Asana API error ${resp.status}`;
    try {
      const err = JSON.parse(text);
      if (err.errors?.[0]?.message) msg = err.errors[0].message;
    } catch {}
    throw new Error(msg);
  }

  return resp.json();
}

/** Fetch all pages of a paginated endpoint */
export async function asanaFetchAll(
  path: string,
  options: { params?: Record<string, string> } = {}
): Promise<any[]> {
  const results: any[] = [];
  let offset: string | undefined;

  while (true) {
    const params = { ...options.params };
    if (offset) params.offset = offset;

    const resp = await asanaFetch(path, { params });
    results.push(...resp.data);

    if (resp.next_page?.offset) {
      offset = resp.next_page.offset;
    } else {
      break;
    }
  }

  return results;
}
