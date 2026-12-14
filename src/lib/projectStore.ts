let proj = "all";
const subs = new Set<(p: string) => void>();

export const getProject  = () => proj;
export const setProject  = (p: string) => { proj = p; subs.forEach(f => f(p)); };
export const subscribeProject = (fn: (p: string) => void) => {
  subs.add(fn);
  return () => { subs.delete(fn); };
};
