declare module 'virtual:eg-legacy' {
  const loadLegacy: () => import('@/lib/types').Legacy;
  export default loadLegacy;
}
