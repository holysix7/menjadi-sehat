// crypto.randomUUID tidak tersedia saat dibuka dari HP lewat http://192.168.x.x
export function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
