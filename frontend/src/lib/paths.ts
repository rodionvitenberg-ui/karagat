/** Map live WP upload URLs to local public paths (for content edits). */
export function media(path: string): string {
  const clean = path.replace(/^\/+/, "").replace(/^media\//, "");
  return `/media/${clean}`;
}

export function theme(path: string): string {
  const clean = path.replace(/^\/+/, "").replace(/^theme\//, "");
  return `/theme/${clean}`;
}
