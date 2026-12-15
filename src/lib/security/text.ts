/** Stored stories and articles are plain text. Tags are removed, never rendered. */
export function toPlainText(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .trim();
}
