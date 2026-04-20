import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Users,
  FileText,
  Search,
  Trash2,
  LayoutGrid,
  ChevronRight,
  X,
  Building2,
  Printer,
  Sparkles,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { cn } from './lib/utils';

interface AnalysisListItem {
  id: number;
  team: string;
  file_name: string;
  uploaded_at: number;
  member_count: number;
  total_hours: number;
}

interface TeamSummary {
  team: string;
  count: number;
  total_members: number;
  total_hours: number;
  last_uploaded_at: number;
}

interface StructuredReport {
  teamSummary: {
    oneLiner: string;
    individualCapacity: string;
    execution: string;
    problem: string;
  };
  taskStatus: { category: string; hours: number; percentage: number }[];
  members: {
    name: string;
    rank: string;
    actualRole: string;
    features: string;
    risks: string;
    diagnosis: string;
  }[];
  workflow: {
    summary: string;
    steps: {
      step: string;
      owner: string;
      description: string;
      tip: string;
      isBottleneck: boolean;
      bottleneckReason?: string;
    }[];
    bottleneckSolution: string;
    riskSimulation: string;
  };
  orgDiagnosis: {
    items: { title: string; content: string }[];
    coreProblems: string[];
  };
  proposal: {
    items: { title: string; targetProblem: string; content: string }[];
  };
}

interface AnalysisDetail {
  id: number;
  team: string;
  fileName: string;
  uploadedAt: number;
  memberCount: number;
  totalHours: number;
  inputData: Record<string, unknown>[];
  report: StructuredReport;
}

const fmtDate = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export default function AdminApp() {
  const [tab, setTab] = useState<'list' | 'teams'>('list');
  const [list, setList] = useState<AnalysisListItem[]>([]);
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState<string | null>(null);
  const [selected, setSelected] = useState<AnalysisDetail | null>(null);
  const [selectedLoading, setSelectedLoading] = useState(false);
  const [detailTab, setDetailTab] = useState<'report' | 'raw'>('report');

  const loadList = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (teamFilter) params.set('team', teamFilter);
      if (search.trim()) params.set('q', search.trim());
      const res = await fetch(`/api/analyses?${params}`);
      const data = (await res.json()) as { analyses: AnalysisListItem[] };
      setList(data.analyses ?? []);
    } catch {
      setError('목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const loadTeams = async () => {
    try {
      const res = await fetch('/api/teams');
      const data = (await res.json()) as { teams: TeamSummary[] };
      setTeams(data.teams ?? []);
    } catch {
      /* no-op */
    }
  };

  useEffect(() => {
    loadList();
    loadTeams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamFilter]);

  const openDetail = async (id: number) => {
    setSelectedLoading(true);
    setSelected(null);
    setDetailTab('report');
    try {
      const res = await fetch(`/api/analyses/${id}`);
      if (!res.ok) throw new Error('not found');
      const data = (await res.json()) as AnalysisDetail;
      setSelected(data);
    } catch {
      setError('상세 정보를 불러오지 못했습니다.');
    } finally {
      setSelectedLoading(false);
    }
  };

  const removeItem = async (id: number) => {
    if (!confirm('이 분석 기록을 삭제할까요? 복구할 수 없습니다.')) return;
    await fetch(`/api/analyses/${id}`, { method: 'DELETE' });
    setSelected(null);
    loadList();
    loadTeams();
  };

  const filteredList = useMemo(() => {
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (x) => x.file_name.toLowerCase().includes(q) || x.team.toLowerCase().includes(q),
    );
  }, [list, search]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a
              href="/"
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
              title="메인으로"
            >
              <ArrowLeft className="w-5 h-5" />
            </a>
            <div>
              <p className="text-[10px] font-extrabold text-[#2F6BFF] uppercase tracking-[0.25em]">Admin Dashboard</p>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">업무 현황 분석 이력</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => setTab('list')}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2',
                tab === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
              )}
            >
              <LayoutGrid className="w-4 h-4" />
              이력 목록
            </button>
            <button
              onClick={() => setTab('teams')}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2',
                tab === 'teams' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
              )}
            >
              <Building2 className="w-4 h-4" />
              팀별 집계
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 md:px-10 py-8 space-y-6">
        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-start gap-3 border border-red-100">
            <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {tab === 'list' && (
          <>
            <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
              <div className="flex items-center gap-3 flex-1 max-w-xl">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadList()}
                    placeholder="팀명 또는 파일명 검색"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm font-bold placeholder:text-slate-300 placeholder:font-medium focus:outline-none focus:border-[#2F6BFF] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <button
                  onClick={loadList}
                  className="px-5 py-3 rounded-2xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-700 transition-colors"
                >
                  검색
                </button>
              </div>
              {teamFilter && (
                <button
                  onClick={() => setTeamFilter(null)}
                  className="flex items-center gap-2 text-xs font-bold text-[#2F6BFF] hover:underline"
                >
                  <span>팀 필터: {teamFilter}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
              {loading ? (
                <div className="p-12 text-center text-slate-400 font-bold">불러오는 중...</div>
              ) : filteredList.length === 0 ? (
                <div className="p-16 text-center space-y-3 text-slate-400">
                  <FileText className="w-12 h-12 mx-auto opacity-30" />
                  <p className="font-bold">분석 기록이 없습니다.</p>
                </div>
              ) : (
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">팀</th>
                      <th className="px-6 py-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">파일명</th>
                      <th className="px-6 py-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">인원</th>
                      <th className="px-6 py-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">총 시간</th>
                      <th className="px-6 py-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">업로드</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredList.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => openDetail(row.id)}
                        className="hover:bg-blue-50/30 cursor-pointer transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#2F6BFF] text-xs font-extrabold">
                            <Building2 className="w-3 h-3" />
                            {row.team}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900 text-sm">{row.file_name}</td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-600">{row.member_count}명</td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-600">{row.total_hours}h</td>
                        <td className="px-6 py-4 text-xs font-bold text-slate-400">{fmtDate(row.uploaded_at)}</td>
                        <td className="px-6 py-4 text-right">
                          <ChevronRight className="w-4 h-4 text-slate-300 inline-block" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {tab === 'teams' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.length === 0 ? (
              <div className="col-span-full p-16 text-center text-slate-400 font-bold bg-white rounded-3xl border border-slate-200">
                팀 데이터가 아직 없습니다.
              </div>
            ) : (
              teams.map((t) => (
                <button
                  key={t.team}
                  onClick={() => {
                    setTeamFilter(t.team);
                    setTab('list');
                  }}
                  className="text-left p-6 bg-white rounded-3xl border border-slate-200 hover:border-[#2F6BFF] hover:shadow-lg hover:shadow-blue-100 transition-all space-y-4 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-[#2F6BFF]" />
                      </div>
                      <h3 className="font-black text-slate-900 text-lg tracking-tight">{t.team}</h3>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#2F6BFF] group-hover:translate-x-1 transition-all" />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 bg-slate-50 rounded-xl">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">리포트</p>
                      <p className="text-lg font-black text-slate-900 mt-1">{t.count}</p>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-xl">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">인원(합)</p>
                      <p className="text-lg font-black text-slate-900 mt-1">{t.total_members}</p>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-xl">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">시간(합)</p>
                      <p className="text-lg font-black text-slate-900 mt-1">{Math.round(t.total_hours)}</p>
                    </div>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400">최근 업로드: {fmtDate(t.last_uploaded_at)}</p>
                </button>
              ))
            )}
          </div>
        )}
      </main>

      {(selectedLoading || selected) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
          <div
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <div className="relative bg-slate-100 w-full max-w-6xl h-full max-h-[92vh] rounded-[32px] shadow-2xl overflow-hidden flex flex-col">
            {selectedLoading ? (
              <div className="flex-1 flex items-center justify-center text-slate-400 font-bold">불러오는 중...</div>
            ) : selected ? (
              <>
                <div className="bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                      <FileText className="w-5 h-5 text-[#2F6BFF]" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-extrabold text-slate-900 truncate">{selected.fileName}</h2>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        {selected.team} · {fmtDate(selected.uploadedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="bg-slate-100 rounded-xl p-1 flex gap-1 mr-2">
                      <button
                        onClick={() => setDetailTab('report')}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-bold',
                          detailTab === 'report' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500',
                        )}
                      >
                        리포트
                      </button>
                      <button
                        onClick={() => setDetailTab('raw')}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-bold',
                          detailTab === 'raw' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500',
                        )}
                      >
                        원본 시트
                      </button>
                    </div>
                    <button
                      onClick={() => window.print()}
                      className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-700"
                      title="인쇄"
                    >
                      <Printer className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => removeItem(selected.id)}
                      className="p-2 hover:bg-red-50 rounded-xl text-slate-400 hover:text-red-600"
                      title="삭제"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setSelected(null)}
                      className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-red-500"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 md:p-10">
                  {detailTab === 'report' ? (
                    <ReportView report={selected.report} fileName={selected.fileName} />
                  ) : (
                    <RawDataView rows={selected.inputData} />
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function RawDataView({ rows }: { rows: Record<string, unknown>[] }) {
  if (!rows.length) {
    return <div className="text-center text-slate-400 font-bold py-12">원본 데이터가 없습니다.</div>;
  }
  const headers = Object.keys(rows[0]);
  return (
    <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-bold text-slate-900">원본 시트 데이터</h3>
        <span className="text-xs font-bold text-slate-400">총 {rows.length}행</span>
      </div>
      <div className="overflow-auto max-h-[65vh]">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-white border-b border-slate-100">
            <tr>
              {headers.map((h) => (
                <th key={h} className="px-3 py-2 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50/50">
                {headers.map((h) => (
                  <td key={h} className="px-3 py-2 text-[11px] text-slate-600 whitespace-nowrap">
                    {String(row[h] ?? '-')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReportView({ report, fileName }: { report: StructuredReport; fileName: string }) {
  return (
    <div className="bg-white w-full shadow-sm mx-auto rounded-sm p-8 md:p-12 flex flex-col gap-12">
      <div className="border-b-2 border-slate-900 pb-6">
        <p className="text-xs font-extrabold text-[#2F6BFF] uppercase tracking-[0.3em] mb-2">Organization Analysis Report</p>
        <h1 className="text-3xl font-black text-slate-900 tracking-tighter">{fileName.replace(/\.[^/.]+$/, '')}</h1>
      </div>

      <section className="space-y-6">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <div className="w-1 h-5 bg-[#2F6BFF] rounded-full" />팀 운영 한 줄 요약
        </h2>
        <div className="bg-blue-50/50 border-l-4 border-[#2F6BFF] p-6 rounded-r-2xl">
          <p className="text-lg font-bold text-blue-900 italic leading-relaxed">"{report.teamSummary.oneLiner}"</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { label: '개별 역량', value: report.teamSummary.individualCapacity, icon: Users },
            { label: '실행력', value: report.teamSummary.execution, icon: Zap },
            { label: '핵심 문제', value: report.teamSummary.problem, icon: AlertCircle },
          ].map((item, i) => (
            <div key={i} className="p-4 rounded-2xl border border-blue-100 bg-blue-50/30">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-blue-400">{item.label}</p>
                <item.icon className="w-4 h-4 text-blue-300" />
              </div>
              <p className="font-bold text-blue-900 text-sm leading-snug">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <div className="w-1 h-5 bg-[#2F6BFF] rounded-full" />팀 전체 업무 현황
        </h2>
        <div className="bg-slate-50 rounded-2xl border border-slate-100 p-6 space-y-4">
          {report.taskStatus.map((s, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="font-extrabold text-slate-800">{s.category}</span>
                <span className="font-black text-[#2F6BFF]">
                  {s.hours}h <span className="text-slate-400 font-bold ml-1">({s.percentage}%)</span>
                </span>
              </div>
              <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#2F6BFF] rounded-full" style={{ width: `${s.percentage}%` }} />
              </div>
            </div>
          ))}
          <div className="pt-4 border-t border-slate-200 flex justify-between">
            <span className="text-sm font-bold text-slate-500">합계</span>
            <span className="font-black text-slate-900">{report.taskStatus.reduce((a, c) => a + c.hours, 0)}h</span>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <div className="w-1 h-5 bg-[#2F6BFF] rounded-full" />팀원별 운영 상태
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {report.members.map((m, i) => (
            <div key={i} className="bg-slate-50 rounded-2xl border border-slate-100 p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center font-extrabold text-[#2F6BFF] border border-slate-100">
                  {m.name[0]}
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                    {m.name}
                    <span className="text-[10px] bg-blue-100 text-[#2F6BFF] px-1.5 py-0.5 rounded-full font-extrabold uppercase">{m.rank}</span>
                  </h3>
                  <p className="text-xs font-extrabold text-[#2F6BFF]">{m.actualRole}</p>
                </div>
              </div>
              <div className="space-y-1.5 text-sm text-slate-600">
                <p><span className="font-extrabold text-slate-800">특징:</span> {m.features}</p>
                <p><span className="font-extrabold text-slate-800">리스크:</span> {m.risks}</p>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <div className="flex items-center gap-1.5 text-[#2F6BFF] mb-1">
                  <Sparkles className="w-3 h-3" />
                  <p className="text-[10px] font-extrabold uppercase tracking-widest">AI 진단</p>
                </div>
                <p className="text-xs font-bold text-blue-900 bg-blue-50 p-2.5 rounded-lg">"{m.diagnosis}"</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <div className="w-1 h-5 bg-[#2F6BFF] rounded-full" />팀 워크플로우 & 병목
        </h2>
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
          <p className="text-sm text-slate-600 leading-relaxed">{report.workflow.summary}</p>
        </div>
        <div className="space-y-0">
          {report.workflow.steps.map((st, i) => (
            <div key={i} className="relative pl-8 pb-6 last:pb-0">
              {i !== report.workflow.steps.length - 1 && (
                <div className="absolute left-[7px] top-4 bottom-0 w-0.5 bg-slate-100" />
              )}
              <div className={cn(
                'absolute left-0 top-0 w-4 h-4 rounded-full border-2 bg-white mt-1',
                st.isBottleneck ? 'border-red-500 bg-red-500' : 'border-blue-400',
              )} />
              <div className={cn(
                'p-4 rounded-2xl border',
                st.isBottleneck ? 'bg-red-50 border-red-200' : 'bg-white border-slate-100',
              )}>
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className={cn('font-extrabold text-sm flex items-center gap-2', st.isBottleneck ? 'text-red-900' : 'text-slate-900')}>
                    {st.step}
                    {st.isBottleneck && (
                      <span className="text-[9px] bg-red-600 text-white px-1.5 py-0.5 rounded-full font-extrabold uppercase">
                        Critical
                      </span>
                    )}
                  </h3>
                  <span className="text-xs font-bold text-slate-400">{st.owner}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{st.description}</p>
                {st.bottleneckReason && (
                  <p className="text-xs text-red-700 mt-2 font-bold">※ {st.bottleneckReason}</p>
                )}
                <p className="text-xs text-[#2F6BFF] mt-2 font-bold">💡 {st.tip}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#2F6BFF] mb-2">병목 해결 방안</p>
            <p className="text-sm text-slate-700 leading-relaxed font-medium">{report.workflow.bottleneckSolution}</p>
          </div>
          <div className="bg-red-50/50 border border-red-100 rounded-2xl p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-red-600 mb-2">방치 시 리스크</p>
            <p className="text-sm text-slate-700 leading-relaxed font-medium">{report.workflow.riskSimulation}</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <div className="w-1 h-5 bg-[#2F6BFF] rounded-full" />조직 구조 진단
        </h2>
        <div className="space-y-2">
          {report.orgDiagnosis.items.map((it, i) => (
            <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-sm mb-1">{it.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{it.content}</p>
            </div>
          ))}
        </div>
        {report.orgDiagnosis.coreProblems.length > 0 && (
          <div className="p-4 bg-red-50/50 border border-red-100 rounded-2xl">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-red-600 mb-2">핵심 문제</p>
            <ul className="space-y-1 text-sm text-slate-700 font-medium">
              {report.orgDiagnosis.coreProblems.map((p, i) => (
                <li key={i}>• {p}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <div className="w-1 h-5 bg-[#2F6BFF] rounded-full" />실행 전략 제안
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {report.proposal.items.map((p, i) => (
            <div key={i} className="p-4 bg-blue-50/30 border border-blue-100 rounded-2xl space-y-2">
              <h3 className="font-extrabold text-slate-900 text-sm">{p.title}</h3>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#2F6BFF]">{p.targetProblem}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{p.content}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
