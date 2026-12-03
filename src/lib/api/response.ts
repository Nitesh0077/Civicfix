import { NextResponse } from "next/server";

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export function apiSuccess<T>(data: T, status: number = 200, init?: ResponseInit) {
  return NextResponse.json<ApiSuccessResponse<T>>(
    {
      success: true,
      data,
    },
    { status, ...init }
  );
}

export function apiError(
  code: string,
  message: string,
  status: number = 400,
  init?: ResponseInit
) {
  return NextResponse.json<ApiErrorResponse>(
    {
      success: false,
      error: {
        code,
        message,
      },
    },
    { status, ...init }
  );
}
