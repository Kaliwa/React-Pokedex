export function extractTypeNames(source) {
  if (source == null) return [];

  let raw = source;
  if (typeof source === "object" && !Array.isArray(source)) {
    if (source.types != null) raw = source.types;
    else if (source.type != null) raw = source.type;
  }

  if (raw == null) return [];

  if (Array.isArray(raw)) {
    return raw
      .map((r) => (typeof r === "string" ? r : r?.type?.name ?? r?.name))
      .filter(Boolean);
  }

  if (typeof raw === "string") return [raw];

  const name = raw?.type?.name ?? raw?.name;
  return name ? [name] : [];
}

export default extractTypeNames;
