// Plain-words names for mistake categories. Its own file so session pages can label new stickers
// without pulling Field Guide code into the chunk every page shares.
const CATEGORY_LABELS: Record<string, string> = {
  'destructive-command': 'Destructive command',
  'least-privilege': 'Too much access',
  secrets: 'Secrets',
};

export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category.replace(/-/g, ' ');
}
