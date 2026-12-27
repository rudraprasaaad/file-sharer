import type { ReactNode } from "react";

interface DocTableProps {
  label: string;
  head: readonly [string, string];
  rows: readonly (readonly [ReactNode, ReactNode])[];
}

export function DocTable({ label, head, rows }: DocTableProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="bg-surface ring-line overflow-x-auto rounded-[14px] ring-1"
    >
      <table className="min-w-130 w-full border-collapse text-left">
        <thead>
          <tr>
            {head.map((title) => (
              <th
                key={title}
                scope="col"
                className="text-muted w-1/2 px-4 py-3 text-[13px] font-semibold"
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, row) => (
            <tr key={row} className="border-line border-t">
              {cells.map((cell, column) => (
                <td
                  key={column}
                  className="px-4 py-3 align-top text-[15px] leading-relaxed"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
