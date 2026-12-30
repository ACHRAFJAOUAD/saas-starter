import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 422 },
      );
    }

    const apiUrl = process.env.LARAVEL_API_URL;

    if (!apiUrl) {
      throw new Error("LARAVEL_API_URL is not configured.");
    }

    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/login`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          message:
            result?.message || "Login failed. Please check your credentials.",
          errors: result?.errors,
        },
        { status: response.status },
      );
    }

    if (
      typeof result?.token !== "string" ||
      !result.user ||
      !["string", "number"].includes(typeof result.user.id) ||
      typeof result.user.name !== "string" ||
      typeof result.user.email !== "string" ||
      typeof result.user.role !== "string" ||
      !(
        result.user.tenant_id === null ||
        ["string", "number"].includes(typeof result.user.tenant_id)
      )
    ) {
      return NextResponse.json(
        { message: "The authentication server returned an invalid response." },
        { status: 502 },
      );
    }

    const stringList = (value: unknown): string[] =>
      Array.isArray(value)
        ? value.filter((item): item is string => typeof item === "string")
        : [];

    await createSession({
      token: result.token,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        tenant_id: result.user.tenant_id ?? null,
        permissions: stringList(result.user.permissions),
        platform_role:
          typeof result.user.platform_role === "string"
            ? result.user.platform_role
            : null,
        platform_permissions: stringList(result.user.platform_permissions),
      },
    });

    return NextResponse.json({
      user: result.user,
      message: "Login successful.",
    });
  } catch (error) {
    console.error("Login route error:", error);

    return NextResponse.json(
      { message: "Unable to connect to the authentication server." },
      { status: 500 },
    );
  }
}
