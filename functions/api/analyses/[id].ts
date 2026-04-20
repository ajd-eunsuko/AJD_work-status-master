import type { Env, AnalysisRow } from "../../../src/server/types";

export const onRequestGet: PagesFunction<Env> = async ({ env, params }) => {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return new Response("Invalid id", { status: 400 });

  const row = await env.DB.prepare(
    `SELECT id, team, file_name, uploaded_at, input_data, report, member_count, total_hours
     FROM analyses WHERE id = ?1`,
  )
    .bind(id)
    .first<AnalysisRow>();

  if (!row) return new Response("Not found", { status: 404 });

  return Response.json({
    id: row.id,
    team: row.team,
    fileName: row.file_name,
    uploadedAt: row.uploaded_at,
    memberCount: row.member_count,
    totalHours: row.total_hours,
    inputData: JSON.parse(row.input_data),
    report: JSON.parse(row.report),
  });
};

export const onRequestDelete: PagesFunction<Env> = async ({ env, params }) => {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return new Response("Invalid id", { status: 400 });
  await env.DB.prepare(`DELETE FROM analyses WHERE id = ?1`).bind(id).run();
  return Response.json({ ok: true });
};
