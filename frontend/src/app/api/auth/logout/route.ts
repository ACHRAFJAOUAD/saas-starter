import { NextResponse } from "next/server";
import { deleteSession, getSession } from "@/lib/session";

export async function POST() {
  try {
    const session = await getSession();
    const apiUrl = process.env.LARAVEL_API_URL;

    if (session && apiUrl) {
      try {
        await fetch(`${apiUrl.replace(/\/$/, "")}/logout`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${session.token}`,
          },
          cache: "no-store",
        });
      } catch (error) {
        console.error("Laravel logout request failed:", error);
      }
    }

    await deleteSession();

    return NextResponse.json({ message: "Logged out successfully." });
  } catch (error) {
    console.error("Logout route error:", error);

    return NextResponse.json(
      { message: "Unable to complete logout." },
      { status: 500 },
    );
  }
}
