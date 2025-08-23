export function restoreUrlWithQuery(
  url: string,
  query: Record<string, string>,
) {
  const restoredUrl = new URL(url);
  Object.entries(query).forEach(([key, value]) => {
    restoredUrl.searchParams.set(key, value);
  });
  return restoredUrl.toString();
}
