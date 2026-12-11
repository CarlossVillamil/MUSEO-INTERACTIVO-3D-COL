/**
 * Advertencias que emiten dependencias por su cuenta (fuera de three.js),
 * que no podemos corregir desde el proyecto.
 *
 * - Rapier (@dimforge/rapier3d-compat 0.19, que trae @react-three/rapier
 *   2.2): al iniciar su WebAssembly llama a la función de wasm-bindgen con
 *   la firma antigua y avisa que está deprecada. Revisar al actualizar
 *   @react-three/rapier y eliminar esta entrada si ya no aparece.
 */
export const IGNORED_DEPENDENCY_WARNINGS = [
  'using deprecated parameters for the initialization function',
];

/**
 * Envuelve `console.warn` para omitir solo esas advertencias; todas las
 * demás (y todos los errores) pasan igual. Devuelve la función que deshace
 * el cambio.
 */
export function filterDependencyWarnings(target = console) {
  const warn = target.warn;
  target.warn = (message, ...params) => {
    if (
      typeof message === 'string' &&
      IGNORED_DEPENDENCY_WARNINGS.some((ignored) => message.startsWith(ignored))
    ) {
      return;
    }
    warn.call(target, message, ...params);
  };
  return () => {
    target.warn = warn;
  };
}
