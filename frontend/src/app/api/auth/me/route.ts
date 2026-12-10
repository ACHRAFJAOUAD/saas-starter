

import { NextResponse } from "next/server";
import { deleteSession, getSession } from "@/lib/session";

export async function POST() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthenticated." },
        { status: 401 },
      );
    }

    const apiUrl = process.env.LARAVEL_API_URL;

    if (!apiUrl) {
      throw new Error("LARAVEL_API_URL is not configured.");
    }

    const response = await fetch(
      `${apiUrl.replace(/\/$/, "")}/me`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${session.token}`,
        },
        cache: "no-store",
      },
    );

    if (response.status === 401 || response.status === 403) {
      await deleteSession();

      return NextResponse.json(
        { message: "Your session has expired. Please sign in again." },
        { status: 401 },
      );
    }

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { message: result?.message || "Unable to retrieve user." },
        { status: response.status },
      );
    }

    return NextResponse.json({ user: result });
  } catch (error) {
    console.error("Current-user route error:", error);

    return NextResponse.json(
      { message: "Unable to verify your session." },
      { status: 500 },
    );
  }
}
