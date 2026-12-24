import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api/server";
import { ApiError } from "@/lib/api/api-error";

export async function POST(request: Request) {
  try {
    const { idToken } = await request.json();

    if (!idToken || typeof idToken !== "string") {
      return NextResponse.json(
        { message: "Google ID token is required" },
        { status: 400 },
      );
    }

    const result = await apiFetch("/auth/google", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ idToken }),
    });

    const response = NextResponse.json(result.data, {
      status: result.response.status,
    });

    const cookies = result.response.headers.getSetCookie();

    for (const cookie of cookies) {
      response.headers.append("Set-Cookie", cookie);
    }

    return response;
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.statusCode },
      );
    }

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
