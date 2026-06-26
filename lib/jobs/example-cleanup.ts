/**
 * Example cron job: clean up old records.
 *
 * This is a reference implementation showing the pattern for cron jobs.
 * Delete or modify this file for your actual use case.
 *
 * Registered in lib/cron.ts and declared in hub.config.json crons[].
 * The Hub dispatcher calls GET /api/cron/example-cleanup with x-api-key.
 */

import { createClient } from "@/lib/supabase/server";

const DAYS_TO_KEEP = 30;

export async function exampleCleanup(): Promise<{
  success: boolean;
  message?: string;
}> {
  try {
    const supabase = await createClient();
    const cutoff = new Date(
      Date.now() - DAYS_TO_KEEP * 24 * 60 * 60 * 1000
    ).toISOString();

    // Example: delete old records from a hypothetical "logs" table
    // Replace with your actual cleanup logic
    //
    // const { count } = await supabase
    //   .schema(process.env.DB_SCHEMA || "public")
    //   .from("logs")
    //   .delete()
    //   .lt("created_at", cutoff)
    //   .select("*", { count: "exact", head: true });

    // For now, just return success as a placeholder
    const count = 0;

    return {
      success: true,
      message: `Cleaned up ${count} records older than ${DAYS_TO_KEEP} days`,
    };
  } catch (error) {
    console.error("example-cleanup error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
