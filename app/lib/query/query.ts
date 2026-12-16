export async function callApi<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init).catch(() => {
    throw new Error("Nggak bisa menghubungi server. Cek koneksi lo.");
  });
  // Muat ulang penuh, supaya data akun yang sesinya habis tidak tertinggal di memori.
  if (res.status === 401) window.location.assign("/login");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Server lagi bermasalah. Coba lagi sebentar.");
  return data as T;
}

export function sendRequest<T>(url: string, body: unknown) {
  return callApi<T>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
