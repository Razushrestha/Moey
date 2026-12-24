/** Placeholder copy saved as a lone period should not appear on the public site. */
export function isBlankCopy(value: string | undefined | null) {
  const text = value?.trim() ?? "";
  return text === "" || text === ".";
}

export function shownCopy(value: string | undefined | null) {
  return isBlankCopy(value) ? "" : value!.trim();
}

export function stripBlankCopy<T>(value: T): T {
  if (typeof value === "string") return (isBlankCopy(value) ? "" : value) as T;
  if (Array.isArray(value)) return value.map((item) => stripBlankCopy(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, stripBlankCopy(child)]),
    ) as T;
  }
  return value;
}
