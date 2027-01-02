"use client";

import { Button } from "@/components/ui/button";
import { DropZone } from "./components/drop-zone";
import { FileList } from "./components/file-list";
import { SendOptions } from "./components/send-options";
import { ShareResult } from "./components/share-result";
import { UploadProgress } from "./components/upload-progress";
import { RefusedNotice } from "./components/refused-notice";
import { TransferTotal } from "./components/transfer-total";
import { isOverTransferLimit } from "./check-limits";
import { useSendFlow } from "./use-send-flow";

export function SendCard() {
  const { state, progress, addFiles, removeFile, start, cancel, retry, reset } =
    useSendFlow();

  return (
    <section
      id="send"
      aria-label="Send files"
      className="bg-surface shadow-card ring-line min-h-75 flex flex-1 scroll-mt-6 flex-col rounded-[20px] p-2 ring-1"
    >
      <div key={state.status} className="animate-swap flex flex-1 flex-col">
        {state.status === "idle" && (
          <>
            <DropZone onFiles={addFiles} />
            <RefusedNotice refused={state.refused} />
          </>
        )}

        {state.status === "ready" && (
          <>
            <FileList files={state.files} onRemove={removeFile} />
            <RefusedNotice refused={state.refused} />
            <TransferTotal files={state.files} />
            <SendOptions
              onSubmit={(options) => void start(options)}
              onAddFiles={addFiles}
              canSend={!isOverTransferLimit(state.files)}
            />
          </>
        )}

        {state.status === "uploading" && (
          <>
            <FileList files={state.files} />
            <UploadProgress progress={progress} onCancel={cancel} />
          </>
        )}

        {state.status === "finishing" && (
          <>
            <FileList files={state.files} />
            <UploadProgress progress={1} finishing onCancel={cancel} />
          </>
        )}

        {state.status === "failed" && (
          <>
            <FileList files={state.files} />
            <div
              role="alert"
              className="mt-auto flex flex-col gap-3 px-2.5 pb-2.5 pt-3"
            >
              <p className="text-sm leading-relaxed">{state.message}</p>
              <div className="flex gap-2">
                <Button onClick={retry} className="flex-1">
                  Try again
                </Button>
                <Button variant="ghost" onClick={reset}>
                  Start over
                </Button>
              </div>
            </div>
          </>
        )}

        {state.status === "done" && (
          <ShareResult
            result={state.result}
            files={state.files}
            onSendMore={reset}
          />
        )}
      </div>
    </section>
  );
}
