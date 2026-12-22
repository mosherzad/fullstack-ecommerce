import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api/server";
import { ApiError } from "@/lib/api/api-error";

export async function POST(request: Request) {
  try {
    const credentials = await request.json();

    const result = await apiFetch("/auth/sign-up", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    const response = NextResponse.json(result.data);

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
