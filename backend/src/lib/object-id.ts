export function isMongoDatabase(): boolean {
  const url = process.env.DATABASE_URL || "";
  return url.startsWith("mongodb://") || url.startsWith("mongodb+srv://");
}

export function isValidObjectId(id: string | null | undefined): boolean {
  if (!id) return false;
  if (!isMongoDatabase()) return true;
  return /^[0-9a-fA-F]{24}$/.test(id);
}
