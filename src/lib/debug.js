/**
 * El modo de depuración se activa solo en desarrollo, con `?debug` en la URL
 * (por ejemplo http://localhost:5173/?debug).
 */
export const isDebugEnabled = (search = window.location.search) =>
  import.meta.env.DEV && new URLSearchParams(search).has('debug');
