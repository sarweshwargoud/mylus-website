import { connected, key, url, initial, schema } from "./profile";
export async function read() {
  if (!connected) return initial;
  const res = await fetch(url + "/rest/v1/biography?id=eq.1&select=data", {
    headers: { apikey: key! },
    cache: "no-store",
  });
  if (!res.ok) throw Error("Profile unavailable");
  const [row] = await res.json();
  return row ? schema.parse(row.data) : initial;
}
