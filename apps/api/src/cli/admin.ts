import { createInterface } from "node:readline";
import { createDb, describeDatabase } from "@file-sharer/db";
import { DrizzleReportRepository } from "../adapters/drizzle-report-repository";
import { DrizzleTransferRepository } from "../adapters/drizzle-transfer-repository";
import { loadDatabaseEnv } from "../config/env";
import type { OpenReport } from "../domain/report";
import type { Transfer } from "../domain/transfer";
import { rowDeletableAt } from "../domain/upload-policy";
import { ModerationService } from "../services/moderation-service";

const LIST_LIMIT = 200;

const USAGE = `Usage:
  bun run admin list                     List open reports, oldest first
  bun run admin takedown <transfer-id>   Block a transfer and have its files deleted
  bun run admin dismiss <transfer-id>    Delete the reports on a transfer`;

function printable(text: string): string {
  return text.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, " ");
}

function ask(question: string): Promise<string> {
  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    prompt.once("close", () => resolve(""));
    prompt.question(question, (answer) => {
      resolve(answer.trim());
      prompt.close();
    });
  });
}

function describeStatus(status: string, expiresAt: Date): string {
  const lapsed = status !== "expired" && expiresAt.getTime() <= Date.now();
  return `${status}${lapsed ? " (past expiry)" : ""}, expires ${expiresAt.toISOString()}`;
}

function printReport(report: OpenReport): void {
  console.log(
    `${report.transferId}  ${report.reason}  reported ${report.createdAt.toISOString()}`,
  );
  console.log(
    `  transfer: ${describeStatus(report.transferStatus, report.transferExpiresAt)}`,
  );
  if (report.details) console.log(`  text: ${printable(report.details)}`);
}

async function list(service: ModerationService): Promise<number> {
  const reports = await service.listOpenReports(LIST_LIMIT);
  reports.forEach(printReport);
  console.log(
    reports.length === LIST_LIMIT
      ? `Showing the oldest ${LIST_LIMIT} open reports.`
      : `${reports.length} open report(s).`,
  );
  return 0;
}

function printTransfer(transfer: Transfer): void {
  console.log(`Transfer ${transfer.id}`);
  console.log(`  ${describeStatus(transfer.status, transfer.expiresAt)}`);
  console.log(`  ${transfer.files.length} file(s)`);
}

async function takeDown(
  service: ModerationService,
  transferId: string,
): Promise<number> {
  const transfer = await service.findTransfer(transferId);
  if (transfer === null) {
    console.error("No transfer with that id.");
    return 1;
  }

  printTransfer(transfer);
  if (transfer.status === "expired") {
    console.log("It is already blocked and waiting for cleanup.");
    return 0;
  }

  console.log("Its files will be deleted. This can't be undone.");
  const answer = await ask("Type the transfer id to take it down: ");
  if (answer !== transfer.id) {
    console.log("Cancelled. Nothing was changed.");
    return 1;
  }

  const condemned = await service.takeDown(transfer.id);
  console.log(
    condemned
      ? "Taken down. New downloads are refused from now on."
      : "It was already blocked or deleted in the meantime.",
  );
  console.log(
    `The API's next cleanup run deletes the files. The record stays until at least ${rowDeletableAt(transfer).toISOString()}.`,
  );
  return 0;
}

async function dismiss(
  service: ModerationService,
  transferId: string,
): Promise<number> {
  const reports = await service.listReportsFor(transferId);
  if (reports.length === 0) {
    console.log("No open reports on that transfer.");
    return 0;
  }

  reports.forEach(printReport);
  const answer = await ask(
    `Delete these ${reports.length} report(s) and leave the transfer as it is? Type yes: `,
  );
  if (answer !== "yes") {
    console.log("Cancelled. Nothing was changed.");
    return 1;
  }

  const count = await service.dismiss(reports.map((report) => report.id));
  console.log(`Dismissed ${count} report(s).`);
  return 0;
}

async function run(
  service: ModerationService,
  args: readonly string[],
): Promise<number> {
  const [command, transferId] = args;
  if (command === "list" && args.length === 1) return list(service);
  if (args.length === 2 && transferId) {
    if (command === "takedown") return takeDown(service, transferId);
    if (command === "dismiss") return dismiss(service, transferId);
  }
  console.error(USAGE);
  return 1;
}

const { DATABASE_URL } = loadDatabaseEnv();
const target = describeDatabase(DATABASE_URL);
console.log(
  `Database: ${target.host}:${target.port}, name ${target.database ?? "(default)"}`,
);

const { db, close } = createDb(DATABASE_URL);
const moderation = new ModerationService({
  transfers: new DrizzleTransferRepository(db),
  reports: new DrizzleReportRepository(db),
});

try {
  process.exitCode = await run(moderation, process.argv.slice(2));
} catch (error) {
  const reason = error instanceof Error ? (error.cause ?? error) : error;
  console.error(
    `Failed: ${reason instanceof Error ? reason.message : String(reason)}`,
  );
  process.exitCode = 1;
} finally {
  await close();
}
