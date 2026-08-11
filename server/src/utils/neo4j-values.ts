import neo4j from "neo4j-driver";

export function toNativeValue(value: unknown): unknown {
  if (neo4j.isInt(value)) {
    return value.toNumber();
  }

  if (Array.isArray(value)) {
    return value.map(toNativeValue);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [key, toNativeValue(nestedValue)])
    );
  }

  return value;
}

export function mapProperties<T>(value: unknown): T {
  return toNativeValue(value) as T;
}
