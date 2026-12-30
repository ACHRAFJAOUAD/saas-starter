import "server-only";

import { cookies } from "next/headers";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const COOKIE_NAME = "booking_session";
const ALGORITHM = "aes-256-gcm";
const SESSION_DURATION = 60 * 60 * 24 * 7;

function getSecret(): Buffer {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error("SESSION_SECRET is not configured.");
  }

  return Buffer.from(secret, "base64");
}

export type SessionData = {
  token: string;
  user: {
    id: number | string;
    name: string;
    email: string;
    role: string;
    tenant_id: number | string | null;
    permissions: string[];
    /**
     * Set when the viewer belongs to the platform's own team rather than a
     * tenant. Platform members run the SaaS console and have no `tenant_id`.
     */
    platform_role: string | null;
    platform_permissions: string[];
  };
};

export function encryptSession(data: SessionData): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, getSecret(), iv);

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(data), "utf8"),
    cipher.final(),
  ]);

  const tag = cipher.getAuthTag();

  return [
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function decryptSession(value: string): SessionData | null {
  try {
    const [ivValue, tagValue, encryptedValue] = value.split(".");

    if (!ivValue || !tagValue || !encryptedValue) {
      return null;
    }

    const decipher = createDecipheriv(
      ALGORITHM,
      getSecret(),
      Buffer.from(ivValue, "base64url"),
    );

    decipher.setAuthTag(Buffer.from(tagValue, "base64url"));

    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encryptedValue, "base64url")),
      decipher.final(),
    ]);

    const data = JSON.parse(decrypted.toString("utf8"));

    if (
      typeof data.token !== "string" ||
      !data.user ||
      typeof data.user.email !== "string"
    ) {
      return null;
    }

    return data as SessionData;
  } catch {
    return null;
  }
}

export async function createSession(data: SessionData): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, encryptSession(data), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(COOKIE_NAME)?.value;

  if (!value) {
    return null;
  }

  return decryptSession(value);
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
