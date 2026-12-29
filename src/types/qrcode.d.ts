declare module 'qrcode' {
  export function toString(data: string, options?: any): Promise<string>;
  export function toDataURL(data: string, options?: any): Promise<string>;
  export default { toString, toDataURL };
}