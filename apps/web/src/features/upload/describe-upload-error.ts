import {
  UploadHttpError,
  UploadNetworkError,
} from "@/lib/upload/upload-errors";
import { ApiError } from "next/dist/server/api-utils";

export function describeUploadError(error: unknown): string {
  if (error instanceof UploadNetworkError) {
    return "THe connection dropped while uploading. Check your network and try again.";
  }
  if (error instanceof UploadHttpError && error.status === 403) {
    return "The upload took too long and its upload links expired. Please start again.";
  }
  if (error instanceof ApiError) {
    if (error.statusCode === 0)
      return "Can't reach Fragment right now. Check your connection and try again";
    if (error.statusCode === 429)
      return "Too many uploads at once. Wait a minute and try again.";
    if (error.statusCode === 400 || error.statusCode === 413)
      return "These files can't be sent. They may be too large or too many";
  }

  if (error instanceof Error && error.name === "Error") return error.message;

  return "Something went wrong on our side. Please try again.";
}
