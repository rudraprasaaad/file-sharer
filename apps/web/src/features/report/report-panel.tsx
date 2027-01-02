import { ReportForm } from "./components/report-form";
import { ReportSent } from "./components/report-sent";
import { useReportFlow } from "./use-report-flow";

interface ReportPanelProps {
  transferId: string;
  titleId: string;
  onClose: () => void;
}

export function ReportPanel({
  transferId,
  titleId,
  onClose,
}: ReportPanelProps) {
  const flow = useReportFlow(transferId);

  if (flow.status === "sent")
    return (
      <ReportSent
        titleId={titleId}
        childSafety={flow.reason === "child-safety"}
        onDone={onClose}
      />
    );

  return (
    <ReportForm
      titleId={titleId}
      reason={flow.reason}
      details={flow.details}
      problem={flow.problem}
      attempt={flow.attempt}
      sending={flow.status === "sending"}
      onReason={flow.pickReason}
      onDetails={flow.changeDetails}
      onSubmit={() => void flow.send()}
      onCancel={onClose}
    />
  );
}
