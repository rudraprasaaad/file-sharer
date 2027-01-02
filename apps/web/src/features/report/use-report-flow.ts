import { useCallback, useEffect, useRef, useState } from "react";
import type { ReportReason } from "@file-sharer/shared";
import { createReport } from "@/lib/api/api-client";
import {
  describeReportError,
  findNoteProblem,
  MISSING_REASON,
  type ReportProblem,
} from "./describe-report-problem";

export type ReportStatus = "editing" | "sending" | "sent";

export function useReportFlow(transferId: string) {
  const [status, setStatus] = useState<ReportStatus>("editing");
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [problem, setProblem] = useState<ReportProblem>(null);
  const [attempt, setAttempt] = useState(0);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const pickReason = useCallback((next: ReportReason) => {
    setReason(next);
    setProblem((current) => (current?.field === "reason" ? null : current));
  }, []);

  const changeDetails = useCallback((next: string) => {
    setDetails(next);
    setProblem((current) =>
      current?.field === "details" && findNoteProblem(next) === null
        ? null
        : current,
    );
  }, []);

  const send = useCallback(async () => {
    if (controllerRef.current) return;
    setAttempt((current) => current + 1);

    const note = details.trim();
    if (reason === null) return setProblem(MISSING_REASON);
    const noteProblem = findNoteProblem(note);
    if (noteProblem !== null) return setProblem(noteProblem);

    const controller = new AbortController();
    controllerRef.current = controller;
    setProblem(null);
    setStatus("sending");

    try {
      await createReport(
        { transferId, reason, details: note === "" ? undefined : note },
        controller.signal,
      );
      if (!controller.signal.aborted) setStatus("sent");
    } catch (error) {
      if (controller.signal.aborted) return;
      setProblem(describeReportError(error));
      setStatus("editing");
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  }, [transferId, reason, details]);

  return {
    status,
    reason,
    details,
    problem,
    attempt,
    pickReason,
    changeDetails,
    send,
  };
}
