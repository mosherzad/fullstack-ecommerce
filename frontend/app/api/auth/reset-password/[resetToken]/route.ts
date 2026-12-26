import { ApiError } from "@/lib/api/api-error";
import { apiFetch } from "@/lib/api/server";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{
    resetToken: string;
  }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { resetToken } = await params;
    const { newPassword, newPasswordConfirm } = await request.json();

    const result = await apiFetch(
      `/auth/reset-password/${encodeURIComponent(resetToken)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          newPassword,
          newPasswordConfirm,
        }),
      },
    );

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
