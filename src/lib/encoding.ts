export const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
export function unhex(value: string): Uint8Array {
  if (!/^[0-9a-f]{64}$/i.test(value)) throw new Error('Expected a 32-byte hexadecimal value.');
  return Uint8Array.from(value.match(/../g)!, (byte) => parseInt(byte, 16));
}
export const randomSecret = () => crypto.getRandomValues(new Uint8Array(32));
export const short = (value: string, size = 7) =>
  value.length > size * 2 ? `${value.slice(0, size)}…${value.slice(-size)}` : value;
export async function digest(value: string): Promise<string> {
  return hex(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))),
  );
}
export function downloadJson(name: string, value: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }),
  );
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}
