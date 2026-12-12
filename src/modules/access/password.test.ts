import { describe, expect, it } from "vitest";
import {
  generateTemporaryPassword,
  hashPassword,
  passwordPolicyError,
  verifyPassword,
} from "./password";

describe("credenciales internas", () => {
  it("genera una contraseña temporal que cumple la política", () => {
    const password = generateTemporaryPassword();
    expect(passwordPolicyError(password)).toBeNull();
    expect(password).not.toContain("Demo");
  });

  it("almacena un hash verificable sin conservar el texto original", async () => {
    const password = "Temporal-Valid9!";
    const hash = await hashPassword(password);
    expect(hash).not.toContain(password);
    await expect(verifyPassword(password, hash)).resolves.toBe(true);
    await expect(verifyPassword("Incorrecta-99!", hash)).resolves.toBe(false);
  });

  it.each([
    ["Corta-1!", "12 caracteres"],
    ["solominusculas-1!", "mayúsculas"],
    ["SinNumeros-Aaa!", "número"],
    ["SinSimboloAaa123", "símbolo"],
  ])("rechaza %s", (password, expected) => {
    expect(passwordPolicyError(password)).toContain(expected);
  });
});
