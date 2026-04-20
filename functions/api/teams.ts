import type { Env } from "../../src/server/types";

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const rows = await env.DB.prepare(
    `SELECT team, COUNT(*) as count, SUM(member_count) as total_members,
            SUM(total_hours) as total_hours, MAX(uploaded_at) as last_uploaded_at
     FROM analyses GROUP BY team ORDER BY last_uploaded_at DESC`,
  ).all<{
    team: string;
    count: number;
    total_members: number;
    total_hours: number;
    last_uploaded_at: number;
  }>();

  return Response.json({ teams: rows.results });
};
