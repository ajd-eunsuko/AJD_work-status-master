import type { Env, AnalysisRow } from "../../../src/server/types";

export const onRequestGet: PagesFunction<Env> = async ({ env, request }) => {
  const url = new URL(request.url);
  const team = url.searchParams.get("team");
  const q = url.searchParams.get("q");

  let sql = `SELECT id, team, file_name, uploaded_at, member_count, total_hours FROM analyses`;
  const conditions: string[] = [];
  const binds: unknown[] = [];

  if (team) {
    conditions.push(`team = ?${binds.length + 1}`);
    binds.push(team);
  }
  if (q) {
    conditions.push(`(file_name LIKE ?${binds.length + 1} OR team LIKE ?${binds.length + 1})`);
    binds.push(`%${q}%`);
  }
  if (conditions.length) sql += ` WHERE ${conditions.join(" AND ")}`;
  sql += ` ORDER BY uploaded_at DESC LIMIT 500`;

  const rows = await env.DB.prepare(sql).bind(...binds).all<Omit<AnalysisRow, "input_data" | "report">>();
  return Response.json({ analyses: rows.results });
};
