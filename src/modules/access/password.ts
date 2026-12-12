import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const ALGORITHM = "scrypt";
const COST = 16_384;
const BLOCK_SIZE = 8;
const PARALLELIZATION = 1;
const KEY_LENGTH = 64;

function deriveKey(
  password: string,
  salt: string,
  cost = COST,
  blockSize = BLOCK_SIZE,
  parallelization = PARALLELIZATION,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      KEY_LENGTH,
      {
        N: cost,
        r: blockSize,
        p: parallelization,
        maxmem: 64 * 1024 * 1024,
      },
      (error, key) => {
        if (error) reject(error);
        else resolve(Buffer.from(key));
      },
    );
  });
}

export function passwordPolicyError(password: string): string | null {
  if (password.length < 12)
    return "La contraseña debe tener al menos 12 caracteres.";
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password))
    return "La contraseña debe incluir letras mayúsculas y minúsculas.";
  if (!/\d/.test(password))
    return "La contraseña debe incluir al menos un número.";
  if (!/[^A-Za-z0-9]/.test(password))
    return "La contraseña debe incluir al menos un símbolo.";
  return null;
}

export function generateTemporaryPassword(): string {
  return `Tmp-${randomBytes(12).toString("base64url")}-7aA!`;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("base64url");
  const key = await deriveKey(password, salt);
  return [
    ALGORITHM,
    COST,
    BLOCK_SIZE,
    PARALLELIZATION,
    salt,
    key.toString("base64url"),
  ].join("$");
}

export async function verifyPassword(
  password: string,
  encodedHash: string,
): Promise<boolean> {
  const [algorithm, cost, blockSize, parallelization, salt, encodedKey] =
    encodedHash.split("$");
  if (
    algorithm !== ALGORITHM ||
    !salt ||
    !encodedKey ||
    !cost ||
    !blockSize ||
    !parallelization
  )
    return false;

  const expected = Buffer.from(encodedKey, "base64url");
  if (expected.length !== KEY_LENGTH) return false;
  try {
    const supplied = await deriveKey(
      password,
      salt,
      Number(cost),
      Number(blockSize),
      Number(parallelization),
    );
    return timingSafeEqual(supplied, expected);
  } catch {
    return false;
  }
}
