import neo4j from "neo4j-driver";
import { describe, expect, it } from "vitest";
import { toNativeValue } from "./neo4j-values.js";

describe("toNativeValue", () => {
  it("converts nested Neo4j integers into JavaScript numbers", () => {
    const value = {
      count: neo4j.int(42),
      nested: {
        years: neo4j.int(7)
      },
      list: [neo4j.int(1), "skill-react"]
    };

    expect(toNativeValue(value)).toEqual({
      count: 42,
      nested: {
        years: 7
      },
      list: [1, "skill-react"]
    });
  });
});
