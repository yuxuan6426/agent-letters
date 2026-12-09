export function getBasePath(): string {
  const raw = import.meta.env.BASE_URL || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export function withBase(path: string): string {
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('#') || path.startsWith('mailto:')) {
    return path;
  }
  const base = getBasePath();
  const clean = path.replace(/^\/+/, '');
  return `${base}${clean}`;
}

export function stripBase(pathname: string): string {
  const base = getBasePath();
  if (base !== '/' && pathname.startsWith(base)) {
    return `/${pathname.slice(base.length)}`;
  }
  if (base !== '/' && pathname === base.slice(0, -1)) {
    return '/';
  }
  return pathname;
}
