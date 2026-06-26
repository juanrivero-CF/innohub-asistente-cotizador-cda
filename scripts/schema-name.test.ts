import { describe, it, expect } from "vitest";
import { schemaNameFromDir } from "./schema-name";

describe("schemaNameFromDir", () => {
  it("quita el prefijo innohub- y cambia guiones por _", () => {
    expect(schemaNameFromDir("innohub-mi-app")).toBe("mi_app");
  });
  it("sin prefijo se comporta igual (backward-compatible)", () => {
    expect(schemaNameFromDir("mi-app")).toBe("mi_app");
  });
  it("una sola palabra", () => {
    expect(schemaNameFromDir("innohub-pagos")).toBe("pagos");
  });
});
