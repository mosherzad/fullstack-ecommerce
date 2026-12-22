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

    return NextResponse.json(result.data, {
      status: result.response.status,
    });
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
