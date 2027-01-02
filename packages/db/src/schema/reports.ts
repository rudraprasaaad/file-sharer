import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { transfers } from "./transfers";

export const reportReason = pgEnum("report_reason", [
  "malware",
  "phishing",
  "child-safety",
  "illegal",
  "copyright",
  "other",
]);

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    transferId: text("transfer_id")
      .notNull()
      .references(() => transfers.id, {
        onDelete: "cascade",
      }),
    reason: reportReason("reason").notNull(),
    details: text("details"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("reports_transfer_id_idx").on(table.transferId)],
);

export type ReportRow = typeof reports.$inferSelect;
export type NewReportRow = typeof reports.$inferInsert;
