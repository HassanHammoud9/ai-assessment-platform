import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { ApiError, isApiError } from "@/lib/errors";

const toValidationDetails = (error: ZodError) =>
  error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));

export const ok = (data: unknown, status = 200) =>
  NextResponse.json({ data }, { status });

export const fail = (error: unknown) => {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid input",
          details: toValidationDetails(error),
        },
      },
      { status: 422 },
    );
  }

  if (isApiError(error)) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message, details: error.details } },
      { status: error.status },
    );
  }

  if (error instanceof Error) {
    console.error("[UNHANDLED_API_ERROR]", error.message, error.stack);
  } else {
    console.error("[UNHANDLED_API_ERROR]", error);
  }

  return NextResponse.json(
    { error: { code: "INTERNAL_ERROR", message: "Unexpected error" } },
    { status: 500 },
  );
};

export const withErrorHandler = async (handler: () => Promise<NextResponse>) => {
  try {
    return await handler();
  } catch (error) {
    return fail(error);
  }
};

export const assertNoRoleField = (payload: unknown) => {
  if (
    typeof payload === "object" &&
    payload !== null &&
    Object.prototype.hasOwnProperty.call(payload, "role")
  ) {
    throw new ApiError("Role update not allowed on this endpoint", 403, "ROLE_ESCALATION_BLOCKED");
  }
};
