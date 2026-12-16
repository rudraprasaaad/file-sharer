import { formatBytes } from "@/lib/format-bytes";

interface FileListProps {
  files: readonly File[];
  onRemove?: (index: number) => void;
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1, dot + 5).toUpperCase() : "FILE";
}

const fileIds = new WeakMap<File, string>();

function fileKey(file: File): string {
  let id = fileIds.get(file);
  if (!id) {
    id = crypto.randomUUID();
    fileIds.set(file, id);
  }
  return id;
}

export function FileList({ files, onRemove }: FileListProps) {
  return (
    <ul className="flex max-h-52 flex-col overflow-y-auto">
      {files.map((file, index) => (
        <li
          key={fileKey(file)}
          className="flex items-center gap-3 rounded-xl py-2 pl-2.5 pr-1"
        >
          <span className="bg-placeholder text-muted flex size-9 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-medium">
            {extensionOf(file.name)}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-sm font-medium">{file.name}</span>
            <span className="text-muted text-xs tabular-nums">
              {formatBytes(file.size)}
            </span>
          </span>
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(index)}
              aria-label={`Remove ${file.name}`}
              className="text-muted hover:bg-canvas hover:text-ink flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors duration-150"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="size-4 fill-none stroke-current"
                strokeWidth={2}
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
