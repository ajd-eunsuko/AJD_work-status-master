import type { Env, TaskRow, StructuredReport } from "../../src/server/types";
import { buildPrompt, responseSchema } from "../../src/server/prompt";

interface AnalyzeBody {
  team?: string;
  fileName?: string;
  tasks?: TaskRow[];
}

export const onRequestPost: PagesFunction<Env> = async ({ env, request }) => {
  const body = (await request.json().catch(() => null)) as AnalyzeBody | null;
  if (!body) return new Response("Invalid JSON", { status: 400 });

  const team = (body.team ?? "").trim();
  const fileName = (body.fileName ?? "").trim();
  const tasks = Array.isArray(body.tasks) ? body.tasks : [];

  if (!team) return Response.json({ error: "팀명을 입력해 주세요." }, { status: 400 });
  if (!fileName) return Response.json({ error: "파일명이 필요합니다." }, { status: 400 });
  if (tasks.length === 0) return Response.json({ error: "업무 데이터가 없습니다." }, { status: 400 });
  if (!env.GEMINI_API_KEY) {
    return Response.json({ error: "서버 설정 오류: GEMINI_API_KEY 미설정" }, { status: 500 });
  }

  const { prompt, totalHours } = buildPrompt(tasks);

  const geminiRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema,
        },
      }),
    },
  );

  if (!geminiRes.ok) {
    const errText = await geminiRes.text();
    console.error("Gemini error:", errText);
    return Response.json({ error: "AI 분석 중 오류가 발생했습니다." }, { status: 502 });
  }

  const geminiJson = (await geminiRes.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    return Response.json({ error: "AI 응답이 비어 있습니다." }, { status: 502 });
  }

  let report: StructuredReport;
  try {
    report = JSON.parse(text);
  } catch {
    return Response.json({ error: "AI 응답 파싱 실패" }, { status: 502 });
  }

  const memberCount = new Set(tasks.map((t) => t.성명)).size;

  const result = await env.DB.prepare(
    `INSERT INTO analyses (team, file_name, uploaded_at, input_data, report, member_count, total_hours)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`,
  )
    .bind(team, fileName, Date.now(), JSON.stringify(tasks), JSON.stringify(report), memberCount, totalHours)
    .run();

  return Response.json({ id: result.meta.last_row_id, report });
};
