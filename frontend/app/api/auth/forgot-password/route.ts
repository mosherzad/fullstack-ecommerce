import { apiFetch } from "@/lib/api/server";
import { ApiError } from "next/dist/server/api-utils";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const email = await request.json();

    const result = await apiFetch(`/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(email),
    });

    return NextResponse.json(result.data, {
      status: result.response.status,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      NextResponse.json(
        { message: error.message },
        { status: error.statusCode },
      );

      NextResponse.json({ message: "Something went wrong" }, { status: 500 });
    }
  }
}
