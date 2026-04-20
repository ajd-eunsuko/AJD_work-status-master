/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileUp, 
  Download, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle, 
  Users, 
  ArrowRight,
  Trash2,
  Table as TableIcon,
  CloudUpload,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ExternalLink,
  Layout,
  FileText,
  X,
  Printer,
  Zap,
  Copy
} from 'lucide-react';
import Markdown from 'react-markdown';
import { cn } from './lib/utils';

interface TaskData {
  직급: string;
  성명: string;
  [key: string]: any;
}

interface MemberAnalysis {
  name: string;
  rank: string;
  actualRole: string;
  features: string;
  risks: string;
  diagnosis: string;
}

interface WorkflowStep {
  step: string;
  owner: string;
  description: string;
  isBottleneck: boolean;
  bottleneckReason?: string;
  tip: string;
}

interface WorkflowAnalysis {
  summary: string;
  steps: WorkflowStep[];
  bottleneckSolution: string;
  riskSimulation: string;
}

interface OrgDiagnosis {
  items: { title: string; content: string }[];
  coreProblems: string[];
}

interface StrategicProposal {
  items: { title: string; targetProblem: string; content: string }[];
}

interface StructuredReport {
  teamSummary: {
    oneLiner: string;
    individualCapacity: string;
    execution: string;
    problem: string;
  };
  taskStatus: {
    category: string;
    hours: number;
    percentage: number;
  }[];
  members: MemberAnalysis[];
  workflow: WorkflowAnalysis;
  orgDiagnosis: OrgDiagnosis;
  proposal: StrategicProposal;
}

const prompts = [
  {
    title: "구조 개선 프롬프트",
    content: `이 리포트를 기준으로, 현재 조직 운영 방식에서 가장 비효율적인 구조를 3개만 뽑아줘.

그리고 각각에 대해:
- 현재 방식 (문제)
- 개선된 방식 (To-be 구조)
- 바뀌었을 때 어떤 변화가 생기는지

를 비교해서 설명해줘`
  },
  {
    title: "업무 재배치 프롬프트",
    content: `이 리포트를 기준으로, 현재 팀원들의 업무 분배에서 비효율적인 부분을 찾아줘.

그리고:
- 어떤 업무를 줄여야 하는지
- 누구에게 넘겨야 하는지
- 왜 그렇게 해야 하는지

를 구체적으로 제안해줘`
  },
  {
    title: "리더 의사결정 프롬프트",
    content: `이 리포트를 기준으로 리더가 반드시 결정해야 하는 항목만 정리해줘.

- 지금 결정 안 하면 문제 되는 것
- 조직 구조/툴/운영 방식 관련 의사결정
- 선택지 A/B 형태로 제안

실무 작업 말고 “의사결정 리스트”만 만들어줘.`
  },
  {
    title: "실행 로드맵 프롬프트",
    content: `이 리포트를 기반으로 실행 로드맵을 만들어줘.

- 1주 단위 (즉시 실행)
- 1개월 단위 (구조 개선)
- 분기 단위 (근본 해결)`
  }
];

export default function App() {
  const [team, setTeam] = useState<string>('');
  const [data, setData] = useState<TaskData[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<StructuredReport | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showHowToModal, setShowHowToModal] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const generateReport = async (tasks: TaskData[]) => {
    if (!team.trim()) {
      setError('팀명을 먼저 입력해 주세요.');
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ team: team.trim(), fileName, tasks }),
      });
      const payload = (await res.json().catch(() => ({}))) as { report?: StructuredReport; error?: string };
      if (!res.ok || !payload.report) {
        throw new Error(payload.error || '분석 실패');
      }
      setReport(payload.report);
      setShowReportModal(true);
    } catch (err) {
      console.error('AI 분석 실패:', err);
      setError(err instanceof Error ? err.message : 'AI 분석 중 오류가 발생했습니다.');
    } finally {
      setIsAnalyzing(false);
    }
  };


  const downloadReport = () => {
    const element = document.getElementById('report-content');
    if (!element) return;

    const content = element.innerHTML;
    const fullHtml = `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>조직 진단 리포트 - ${fileName}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css" />
    <style>
        body { 
          font-family: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Roboto, "Helvetica Neue", "Segoe UI", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", sans-serif;
          background-color: #f8fafc;
          margin: 0;
          padding: 40px 20px;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        .report-container {
          max-width: 1000px;
          margin: 0 auto;
          background: white;
          border-radius: 24px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e2e8f0;
          padding: 60px;
          display: flex;
          flex-direction: column;
          gap: 48px;
        }
        @media print {
          body { background: white; padding: 0; }
          .report-container { box-shadow: none; border: none; width: 100%; max-width: none; }
        }
    </style>
</head>
<body>
    <div class="report-container">
        ${content}
    </div>
</body>
</html>`;

    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Report_${fileName.replace(/\.[^/.]+$/, "")}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (file: File) => {
    if (!file.name.match(/\.(xlsx|xls)$/)) {
      setError('엑셀 파일(.xlsx, .xls)만 업로드 가능합니다.');
      return;
    }

    setFileName(file.name);
    setError(null);
    setData([]); // Reset previous data

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const bstr = e.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const consolidatedData: TaskData[] = [];
        
        const rankMap: { [key: string]: string } = {};
        const teamSheetName = workbook.SheetNames.find(name => name.includes('팀구성'));
        
        if (teamSheetName) {
          const teamSheet = workbook.Sheets[teamSheetName];
          const teamJson = XLSX.utils.sheet_to_json(teamSheet) as any[];
          teamJson.forEach(row => {
            const rank = row['직급'] || row['__EMPTY'];
            const name = row['성명'] || row['__EMPTY_1'];
            if (rank && name) {
              rankMap[String(name).trim()] = String(rank).trim();
            }
          });
        }

        workbook.SheetNames.forEach((sheetName) => {
          if (sheetName.includes('팀구성')) return;

          const worksheet = workbook.Sheets[sheetName];
          const rawJson = XLSX.utils.sheet_to_json(worksheet, { defval: '' }) as any[];

          rawJson.forEach((row) => {
            const taskName = row['업무명'] || Object.values(row)[0];
            if (taskName && String(taskName).trim() !== '') {
              const normalizedRow: TaskData = { 
                직급: rankMap[sheetName.trim()] || '팀원',
                성명: sheetName.trim(),
                ...row 
              };
              consolidatedData.push(normalizedRow);
            }
          });
        });

        if (consolidatedData.length === 0) {
          setError('통합할 데이터가 없습니다.');
        } else {
          setData(consolidatedData);
        }
      } catch (err) {
        setError('파일을 읽는 중 오류가 발생했습니다.');
      }
    };
    reader.readAsBinaryString(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const downloadIntegratedFile = () => {
    if (data.length === 0) return;

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "통합업무현황");
    XLSX.writeFile(workbook, `통합_업무현황_직급포함_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const reset = () => {
    setData([]);
    setFileName('');
    setError(null);
  };

  const downloadTemplate = () => {
    const workbook = XLSX.utils.book_new();
    
    // 1. 팀구성 Sheet
    const teamData = [
      { '직급': '리더', '성명': '김철수' },
      { '직급': '팀원', '성명': '이영희' },
      { '직급': '팀원', '성명': '박민수' }
    ];
    const teamWS = XLSX.utils.json_to_sheet(teamData);
    teamWS['!cols'] = [{ wch: 15 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(workbook, teamWS, "팀구성");
    
    // 2. 개별 업무 Sheet 컬럼명 정의
    const col1 = "업무명";
    const col2 = "예상 소요시간\n(일주일 단위 : 총 40시간 중 배분)";
    const col3 = "우선순위\n(본인업무 중 상대평가 1순위 ~ N순위)";
    const col4 = "업무내용 \n(현재 방식과 구체적인 프로세스를 서술형으로 설명해주세요)";
    const col5 = "사용 툴\n(사용하고 있는 모든 툴을 작성해주세요)";

    const sampleTasks = [
      { 
        [col1]: '주간 정기 운영 회의 및 파트별 싱크', 
        [col2]: 3, 
        [col3]: 1, 
        [col4]: '매주 월요일 오전 팀 전체가 모여 지난주 성과를 공유하고 이번 주 핵심 마일스톤을 점검함. 각 파트별 병목 구간을 확인하고 리소스 재배분이 필요한 지점을 논의하여 결정함.', 
        [col5]: 'Google Meet, Notion, Slack' 
      },
      { 
        [col1]: '신규 프로모션 캠페인 기획 및 시안 검토', 
        [col2]: 8, 
        [col3]: 2, 
        [col4]: '다음 달 예정된 시즌 프로모션의 메인 컨셉을 도출하고 상세 페이지 기획안을 작성함. 디자인 팀에서 전달받은 1차 시안을 검토하여 브랜드 가이드라인 준수 여부 및 사용자 경험(UX) 관점에서의 개선 피드백을 전달함.', 
        [col5]: 'Figma, Notion, Slack' 
      },
      { 
        [col1]: '고객사 VOC 분석 및 CS 대응 가이드 업데이트', 
        [col2]: 5, 
        [col3]: 3, 
        [col4]: '한 주간 유입된 고객 문의 데이터를 카테고리별로 분류하고 반복되는 불만 사항을 추출함. 이를 바탕으로 CS 팀에서 즉각 대응할 수 있는 표준 답변 스크립트를 최신화하고 관련 부서에 개선 요청 사항을 전달함.', 
        [col5]: 'Excel, Zendesk, Slack' 
      }
    ];
    
    // 팀구성 시트에 있는 성명으로 각각의 시트 생성
    teamData.forEach(member => {
      const ws = XLSX.utils.json_to_sheet(sampleTasks);
      // 컬럼 넓이 설정 (wch: 글자 수 기준 넓이)
      ws['!cols'] = [
        { wch: 35 }, // 업무명
        { wch: 25 }, // 소요시간
        { wch: 25 }, // 우선순위
        { wch: 60 }, // 업무내용
        { wch: 30 }  // 사용 툴
      ];
      XLSX.utils.book_append_sheet(workbook, ws, member.성명);
    });
    
    XLSX.writeFile(workbook, "본인팀이름_업무_현황.xlsx");
  };

  return (
    <div className="min-h-screen p-6 md:p-12 max-w-7xl mx-auto">
      
      {/* Header Section */}
      <header className="mb-16 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-block px-3 py-1 bg-[#2F6BFF] text-white text-xs font-black uppercase tracking-widest rounded"
            >
              Efficiency Diagnosis
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight"
            >
              지금 바로, 조직의 <span className="text-[#2F6BFF]">비효율을 확인</span>해보세요
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-slate-500 font-medium max-w-2xl leading-relaxed"
            >
              팀의 주간 업무 현황을 업로드하고, 병목 구간과 조직 상태를 빠르게 진단해보세요
            </motion.p>
          </div>
          
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            onClick={() => setShowHowToModal(true)}
            className="group relative px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold overflow-hidden transition-all hover:pr-12"
          >
            <span className="relative z-10 flex items-center gap-2">
              이렇게 활용해보세요
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
            <div className="absolute inset-0 bg-[#2F6BFF] translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </motion.button>
        </div>
      </header>

      <main className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-4 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="space-y-2"
            >
              <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-widest">
                팀명 <span className="text-red-500 normal-case tracking-normal">*</span>
              </label>
              <input
                type="text"
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                placeholder="예: 전략실, 개발팀, 마케팅팀"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-900 font-bold placeholder:text-slate-300 placeholder:font-medium focus:outline-none focus:border-[#2F6BFF] focus:ring-2 focus:ring-blue-100 transition-all"
              />
              <p className="text-xs text-slate-400 font-medium">리포트에 기록될 팀 이름을 입력해 주세요.</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative group cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300 aspect-square flex flex-col items-center justify-center p-8 text-center",
                isDragging ? "border-[#2F6BFF] bg-blue-50" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                data.length > 0 && "border-green-200 bg-green-50/30"
              )}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                className="hidden" 
                accept=".xlsx, .xls"
              />
              
              <AnimatePresence mode="wait">
                {data.length === 0 ? (
                  <motion.div 
                    key="upload"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-300">
                      <FileUp className="w-8 h-8 text-slate-400 group-hover:text-[#2F6BFF]" />
                    </div>
                    <div>
                      <p className="text-lg font-bold">파일을 드래그하거나 클릭</p>
                      <p className="text-sm text-slate-400 mt-1">Excel (.xlsx, .xls)</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-green-700 truncate max-w-[200px]">{fileName}</p>
                      <p className="text-sm text-green-600 mt-1">{data.length}개의 업무 통합됨</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-start gap-3 border border-red-100"
              >
                <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}

            {data.length > 0 && (
              <div className="space-y-3">
                <button
                  onClick={() => generateReport(data)}
                  disabled={isAnalyzing || !team.trim()}
                  className={cn(
                    "w-full py-4 bg-[#2F6BFF] text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-200",
                    isAnalyzing || !team.trim() ? "opacity-50 cursor-not-allowed" : "hover:bg-[#1e56e0]"
                  )}
                >
                  {isAnalyzing ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                  {isAnalyzing ? '분석 중...' : 'AI 조직 분석 시작'}
                </button>
                
                <button
                  onClick={reset}
                  className="w-full py-4 bg-white text-slate-400 rounded-2xl font-bold flex items-center justify-center gap-2 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                  초기화
                </button>
              </div>
            )}
          </div>

          {/* Preview Section */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm min-h-[400px] flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                    <TableIcon className="w-5 h-5 text-[#2F6BFF]" />
                  </div>
                  <h2 className="font-bold text-lg">데이터 미리보기</h2>
                </div>
                {data.length > 0 && (
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Total {data.length} Rows
                  </span>
                )}
              </div>

              <div className="flex-1 overflow-auto relative">
                {data.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[1200px]">
                      <thead className="sticky top-0 bg-white z-10">
                        <tr>
                          {Object.keys(data[0]).map((header) => (
                            <th key={header} className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 whitespace-nowrap">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {(showAll ? data : data.slice(0, 10)).map((row, idx) => (
                          <motion.tr 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: idx * 0.02 }}
                            key={idx} 
                            className="hover:bg-slate-50/50 transition-colors group"
                          >
                            {Object.keys(data[0]).map((key) => (
                              <td key={key} className="px-4 py-3 text-[11px] text-slate-600 font-medium whitespace-nowrap">
                                {String(row[key] || '-')}
                              </td>
                            ))}
                          </motion.tr>
                        ))}
                        {data.length > 10 && (
                          <tr>
                            <td colSpan={11} className="px-6 py-4 text-center bg-slate-50/30">
                              <button 
                                onClick={() => setShowAll(!showAll)}
                                className="text-sm font-bold text-[#2F6BFF] hover:underline flex items-center justify-center gap-1 mx-auto"
                              >
                                {showAll ? (
                                  <>접기 <ChevronUp className="w-4 h-4" /></>
                                ) : (
                                  <>외 {data.length - 10}개 더보기 <ChevronDown className="w-4 h-4" /></>
                                )}
                              </button>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 space-y-4">
                    <FileSpreadsheet className="w-16 h-16 opacity-20" />
                    <p className="font-medium">파일을 업로드하면 미리보기가 표시됩니다.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Report Modal */}
        <AnimatePresence>
          {showReportModal && report && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowReportModal(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              
              {/* Modal Content */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-slate-100 w-full max-w-6xl h-full max-h-[90vh] rounded-[32px] shadow-2xl overflow-hidden flex flex-col"
              >
                {/* Modal Header */}
                <div className="bg-white px-8 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                      <FileText className="w-5 h-5 text-[#2F6BFF]" />
                    </div>
                    <div>
                      <h2 className="font-extrabold text-slate-900">분석 리포트</h2>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">A4 Document View</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={downloadReport}
                      className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-blue-600"
                      title="HTML로 다운로드"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => window.print()}
                      className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-600"
                      title="인쇄하기"
                    >
                      <Printer className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => setShowReportModal(false)}
                      className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-red-500"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* Scrollable A4 Content */}
                <div className="flex-1 overflow-y-auto p-4 md:p-12 scrollbar-hide">
                  <div id="report-content" className="bg-white w-full min-h-[297mm] shadow-sm mx-auto rounded-sm p-[20mm] flex flex-col gap-12 print:shadow-none print:p-0">
                    {/* Report Header with Team Name */}
                    <div className="border-b-2 border-slate-900 pb-8 flex justify-between items-end">
                      <div>
                        <p className="text-xs font-extrabold text-[#2F6BFF] uppercase tracking-[0.3em] mb-2">Organization Analysis Report</p>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
                          {fileName.replace(/\.[^/.]+$/, "")}
                        </h1>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-400">발행일: {new Date().toLocaleDateString('ko-KR')}</p>
                        <p className="text-[10px] font-extrabold text-slate-300 uppercase tracking-widest mt-1">AI Powered by Gemini</p>
                      </div>
                    </div>

                      {/* Team Summary Section */}
                      <section className="space-y-8">
                        <div className="flex items-center gap-4">
                          <div className="w-1 h-6 bg-[#2F6BFF] rounded-full" />
                          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">팀 운영 한 줄 요약</h2>
                        </div>

                        <div className="bg-blue-50/50 border-l-4 border-[#2F6BFF] p-8 rounded-r-3xl">
                          <p className="text-xl font-bold text-blue-900 italic leading-relaxed">
                            "{report.teamSummary.oneLiner}"
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {[
                            { label: "개별 역량", value: report.teamSummary.individualCapacity, icon: Users },
                            { label: "실행력", value: report.teamSummary.execution, icon: Zap },
                            { label: "핵심 문제", value: report.teamSummary.problem, icon: AlertCircle }
                          ].map((item, idx) => (
                            <div key={idx} className="p-5 rounded-2xl border border-blue-100 bg-blue-50/30 flex flex-col gap-3">
                              <div className="flex items-center justify-between">
                                <p className="text-xs font-extrabold uppercase tracking-widest text-blue-400">{item.label}</p>
                                <item.icon className="w-4 h-4 text-blue-300" />
                              </div>
                              <p className="font-bold text-blue-900 leading-snug text-base">{item.value}</p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Team Task Status Section */}
                      <section className="space-y-8">
                        <div className="flex items-center gap-4">
                          <div className="w-1 h-6 bg-[#2F6BFF] rounded-full" />
                          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">팀 전체 업무 현황</h2>
                        </div>
                        
                        <div className="bg-slate-50 rounded-3xl border border-slate-100 p-8">
                          <div className="grid grid-cols-1 gap-6">
                            {report.taskStatus.map((status, idx) => (
                              <div key={idx} className="space-y-2">
                                <div className="flex justify-between items-end">
                                  <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-[#2F6BFF]" />
                                    <span className="font-extrabold text-slate-800">{status.category}</span>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-sm font-black text-[#2F6BFF]">{status.hours}시간</span>
                                    <span className="text-xs font-bold text-slate-400 ml-2">({status.percentage}%)</span>
                                  </div>
                                </div>
                                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-[#2F6BFF] rounded-full transition-all duration-1000"
                                    style={{ width: `${status.percentage}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="mt-8 pt-6 border-t border-slate-200 flex justify-between items-center">
                            <p className="text-sm font-bold text-slate-500">전체 투입 시간 합계</p>
                            <p className="text-xl font-black text-slate-900">
                              {report.taskStatus.reduce((acc, curr) => acc + curr.hours, 0)}시간
                            </p>
                          </div>
                        </div>
                      </section>

                    {/* Member Analysis Section */}
                    <section className="space-y-8">
                      <div className="flex items-center gap-4">
                        <div className="w-1 h-6 bg-[#2F6BFF] rounded-full" />
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">팀원별 운영 상태 요약</h2>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {report.members.map((member, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-50 rounded-3xl border border-slate-100 p-6 flex flex-col gap-5"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-extrabold text-[#2F6BFF] shadow-sm border border-slate-100">
                                  {member.name[0]}
                                </div>
                                <div>
                                  <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                                    {member.name}
                                    <span className="text-xs bg-blue-100 text-[#2F6BFF] px-2 py-0.5 rounded-full font-extrabold uppercase">
                                      {member.rank}
                                    </span>
                                  </h3>
                                  <p className="text-sm font-extrabold text-[#2F6BFF]">{member.actualRole}</p>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div className="space-y-2 px-1">
                                <div className="flex items-start gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                                  <p className="text-sm text-slate-600 leading-relaxed"><span className="font-extrabold text-slate-800">특징:</span> {member.features}</p>
                                </div>
                                <div className="flex items-start gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-300 mt-1.5 shrink-0" />
                                  <p className="text-sm text-slate-600 leading-relaxed"><span className="font-extrabold text-slate-800">리스크:</span> {member.risks}</p>
                                </div>
                              </div>
                            </div>

                            <div className="pt-4 border-t border-slate-200">
                              <div className="flex items-center gap-2 text-[#2F6BFF] mb-2">
                                <Sparkles className="w-3 h-3" />
                                <p className="text-xs font-extrabold uppercase tracking-widest">AI 진단</p>
                              </div>
                              <p className="text-sm font-bold text-blue-900 leading-relaxed bg-blue-50 p-3 rounded-xl border border-blue-100">
                                "{member.diagnosis}"
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Team Workflow Section */}
                    <section className="space-y-8 pt-12 border-t border-slate-200">
                      <div className="flex items-center gap-4">
                        <div className="w-1 h-6 bg-[#2F6BFF] rounded-full" />
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">전체 팀 워크플로우 & 병목 진단</h2>
                      </div>

                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                        <p className="text-sm text-slate-600 leading-relaxed">{report.workflow.summary}</p>
                      </div>

                      <div className="space-y-0 ml-2">
                        {report.workflow.steps.map((step, idx) => (
                          <div key={idx} className="relative pl-10 pb-12 last:pb-0">
                            {/* Vertical Line */}
                            {idx !== report.workflow.steps.length - 1 && (
                              <div className="absolute left-[7px] top-5 bottom-0 w-0.5 bg-slate-100" />
                            )}
                            
                            {/* Dot */}
                            <div className={cn(
                              "absolute left-0 top-0 w-4 h-4 rounded-full border-2 bg-white z-10 mt-1",
                              step.isBottleneck ? "border-red-500 bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" : "border-blue-400"
                            )} />

                            {/* Content Card */}
                            <div className={cn(
                              "p-6 rounded-2xl border transition-all hover:shadow-md",
                              step.isBottleneck 
                                ? "bg-red-50 border-red-200 shadow-sm shadow-red-100 ring-1 ring-red-100" 
                                : "bg-white border-slate-100"
                            )}>
                              <div className="flex items-center justify-between mb-2">
                                <h3 className={cn(
                                  "font-extrabold flex items-center gap-2 text-base",
                                  step.isBottleneck ? "text-red-900" : "text-slate-900"
                                )}>
                                  {step.step}
                                  {step.isBottleneck && (
                                    <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-full font-extrabold uppercase animate-pulse">
                                      Critical Issue
                                    </span>
                                  )}
                                </h3>
                                <span className="text-xs font-bold text-slate-400">{step.owner}</span>
                              </div>
                              <p className="text-sm text-slate-600 mb-3">{step.description}</p>
                              
                              {/* Efficiency Improvement Point */}
                              {step.tip && (
                                <div className="mb-3 p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-start gap-2">
                                  <Sparkles className="w-3.5 h-3.5 text-blue-500 mt-0.5 shrink-0" />
                                  <p className="text-xs text-blue-700 leading-relaxed">
                                    <span className="font-extrabold mr-1">개선 및 개발 포인트:</span> {step.tip}
                                  </p>
                                </div>
                              )}

                              {step.isBottleneck && step.bottleneckReason && (
                                <div className="mt-2 p-3 bg-red-100 border border-red-200 rounded-xl">
                                  <p className="text-xs text-red-900 leading-relaxed font-bold">
                                    <span className="text-red-600 mr-1">● 원인:</span> {step.bottleneckReason}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="bg-blue-600 p-8 rounded-3xl text-white shadow-xl shadow-blue-200">
                        <h3 className="font-extrabold mb-4 flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5" />
                          병목 구간 해결을 위한 즉각 처방
                        </h3>
                        <p className="text-sm text-blue-50 leading-relaxed whitespace-pre-wrap">
                          {report.workflow.bottleneckSolution}
                        </p>
                      </div>

                      {/* Risk Simulation */}
                      {report.workflow.riskSimulation && (
                        <div className="bg-red-50 border border-red-100 p-8 rounded-3xl">
                          <h3 className="font-extrabold text-red-900 mb-4 flex items-center gap-2 text-base">
                            <AlertCircle className="w-5 h-5" />
                            방치 시 리스크 시뮬레이션
                          </h3>
                          <p className="text-sm text-red-800 leading-relaxed whitespace-pre-wrap font-medium">
                            {report.workflow.riskSimulation}
                          </p>
                        </div>
                      )}
                    </section>

                    {/* Organizational Diagnosis Section */}
                    <section className="space-y-8 pt-12 border-t border-slate-200">
                      <div className="flex items-center gap-4">
                        <div className="w-1 h-6 bg-[#2F6BFF] rounded-full" />
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">조직 구조 진단</h2>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {report.orgDiagnosis.items.map((item, idx) => (
                          <div key={idx} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all group">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center mb-3 border border-slate-100 group-hover:border-blue-200 transition-colors">
                              <CheckCircle2 className="w-4 h-4 text-slate-300 group-hover:text-blue-400" />
                            </div>
                            <h3 className="font-extrabold text-slate-900 mb-2 text-sm">{item.title}</h3>
                            <p className="text-sm text-slate-600 leading-relaxed">{item.content}</p>
                          </div>
                        ))}
                      </div>

                      <div className="bg-red-50 border border-red-100 p-6 rounded-3xl">
                        <h3 className="font-extrabold text-red-900 mb-4 flex items-center gap-2 text-base">
                          <AlertCircle className="w-5 h-5" />
                          핵심 문제점 요약
                        </h3>
                        <ul className="space-y-2">
                          {report.orgDiagnosis.coreProblems.map((prob, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-sm text-red-800 font-medium">
                              <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                              {prob}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>

                    {/* Strategic Proposal Section */}
                    <section className="space-y-8 pt-12 border-t border-slate-200">
                      <div className="flex items-center gap-4">
                        <div className="w-1 h-6 bg-[#2F6BFF] rounded-full" />
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">실행 전략 제안</h2>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        {report.proposal.items.map((item, idx) => (
                          <div key={idx} className="p-6 bg-blue-50/30 rounded-3xl border border-blue-100 space-y-4">
                            <div className="flex items-center gap-3">
                              <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-extrabold text-sm shrink-0">
                                {idx + 1}
                              </span>
                              <h3 className="font-extrabold text-blue-900 text-lg">{item.title}</h3>
                            </div>
                            
                            <div className="bg-white/60 p-4 rounded-2xl border border-blue-100/50">
                              <p className="text-xs font-extrabold text-blue-400 uppercase tracking-widest mb-1">Target Problem</p>
                              <p className="text-sm text-slate-700 font-bold leading-relaxed">
                                {item.targetProblem}
                              </p>
                            </div>

                            <div className="px-1">
                              <p className="text-xs font-extrabold text-blue-400 uppercase tracking-widest mb-2">Action Plan</p>
                              <p className="text-sm text-blue-800 leading-relaxed whitespace-pre-wrap font-medium">
                                {item.content}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="bg-white px-8 py-6 border-t border-slate-200 flex items-center justify-center shrink-0">
                  <button
                    onClick={() => setShowReportModal(false)}
                    className="px-12 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all"
                  >
                    닫기
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* How To Use Modal */}
        <AnimatePresence>
          {showHowToModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowHowToModal(false)}
                className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
              />
              
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-[40px] shadow-2xl overflow-hidden flex flex-col"
              >
                {/* Modal Header */}
                <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-[#2F6BFF]" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight">이렇게 활용해보세요</h2>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Usage Guide & Best Practices</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowHowToModal(false)}
                    className="p-3 hover:bg-slate-100 rounded-2xl transition-colors text-slate-400 hover:text-slate-900"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="flex-1 overflow-y-auto p-10 space-y-12">
                  {/* Step 01 */}
                  <section className="relative">
                    <div className="flex gap-8">
                      <div className="shrink-0">
                        <span className="text-6xl font-black text-slate-100 leading-none select-none">01</span>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                          팀 업무를 <span className="inline-block px-2 bg-blue-50 text-[#2F6BFF]">편하게</span> 적어주세요
                        </h3>
                        <div className="space-y-4 text-slate-600 leading-relaxed">
                          <p className="font-medium">
                            팀원들이 한 주 동안 수행한 업무를 <br />
                            <span className="font-bold text-slate-900">기준 양식에 맞게 작성합니다 (총 40시간 기준)</span>
                          </p>
                          <ul className="space-y-2 list-none">
                            <li className="flex items-start gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#2F6BFF] mt-2 shrink-0" />
                              <span>업무별 소요시간, 우선순위, 업무내용, 사용 툴을 함께 입력합니다</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#2F6BFF] mt-2 shrink-0" />
                              <span>문장을 완벽하게 작성할 필요는 없습니다</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#2F6BFF] mt-2 shrink-0" />
                              <span>실제로 어떤 일을 했는지, <span className="font-bold text-slate-900 underline decoration-[#2F6BFF]/30 underline-offset-4">설명하듯이 편하게</span> 적어주세요</span>
                            </li>
                          </ul>
                          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-sm font-bold text-[#2F6BFF] flex items-center gap-2">
                            <Zap className="w-4 h-4" />
                            구체적으로 작성할수록 더 정확한 분석 결과를 확인할 수 있습니다
                          </div>
                          <button
                            onClick={downloadTemplate}
                            className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#2F6BFF] text-[#2F6BFF] rounded-xl font-bold hover:bg-blue-50 transition-all text-sm"
                          >
                            <Download className="w-4 h-4" />
                            기준 양식 다운로드 (.xlsx)
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Step 02 */}
                  <section className="relative">
                    <div className="flex gap-8">
                      <div className="shrink-0">
                        <span className="text-6xl font-black text-slate-100 leading-none select-none">02</span>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                          파일 업로드 후 <span className="inline-block px-2 bg-slate-900 text-white">AI 분석 실행</span>
                        </h3>
                        <div className="space-y-4 text-slate-600 leading-relaxed">
                          <p className="font-medium">
                            작성된 엑셀 파일을 업로드하고 <br />
                            <span className="font-bold text-slate-900">‘AI 분석 시작’ 버튼을 클릭해주세요</span>
                          </p>
                          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm font-bold text-slate-600 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-[#2F6BFF]" />
                            팀 단위 업무 데이터를 기반으로 업무 흐름과 분포를 자동으로 분석합니다
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Step 03 */}
                  <section className="relative">
                    <div className="flex gap-8">
                      <div className="shrink-0">
                        <span className="text-6xl font-black text-slate-100 leading-none select-none">03</span>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                          조직 상태를 <span className="text-[#2F6BFF]">한눈에</span> 확인하세요
                        </h3>
                        <div className="space-y-4 text-slate-600 leading-relaxed">
                          <p className="font-medium">분석 리포트를 통해</p>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {["업무가 어디에 집중되어 있는지", "반복되거나 비효율적인 구간", "리소스 분배 현황"].map((text, i) => (
                              <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm font-bold text-slate-700 text-center">
                                {text}
                              </div>
                            ))}
                          </div>
                          <p className="font-medium">를 한눈에 파악할 수 있습니다.</p>
                          <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100 text-sm font-bold text-orange-700 flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>이 결과는 “정답”이 아니라 참고용입니다. 실제 업무 판단은 직접 검토 후 결정해주세요.</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Step 04 */}
                  <section className="relative">
                    <div className="flex gap-8">
                      <div className="shrink-0">
                        <span className="text-6xl font-black text-slate-100 leading-none select-none">04</span>
                      </div>
                      <div className="space-y-4 w-full">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                          리포트를 활용해 <span className="inline-block px-2 bg-[#2F6BFF] text-white">더 깊게 분석</span>해보세요
                        </h3>
                        <div className="space-y-6 text-slate-600 leading-relaxed">
                          <p className="font-medium">
                            리포트는 <span className="font-bold text-slate-900">HTML 형태로 다운로드</span>할 수 있습니다. <br />
                            다운로드한 파일을 <span className="font-bold text-slate-900">평소 사용하시는 ChatGPT, Gemini 등에 업로드</span>하여 <br />
                            더 구체적인 질문을 해보세요.
                          </p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {prompts.map((p, i) => (
                              <div key={i} className="group relative bg-slate-900 rounded-3xl p-6 space-y-3 border border-slate-800 hover:border-[#2F6BFF]/50 transition-all">
                                <div className="flex items-center justify-between">
                                  <p className="text-[10px] font-black text-[#2F6BFF] uppercase tracking-widest">{p.title}</p>
                                  <button 
                                    onClick={() => copyToClipboard(p.content, i)}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-500 hover:text-white flex items-center gap-2"
                                  >
                                    {copiedIndex === i ? (
                                      <span className="text-[10px] font-bold text-green-400">복사됨!</span>
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                                <p className="text-xs text-slate-400 font-medium leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all">
                                  {p.content}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-sm font-bold text-[#2F6BFF] flex items-center gap-2">
                            <Zap className="w-4 h-4" />
                            분석 결과를 실제 실행 계획까지 구체화할 수 있습니다
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Modal Footer */}
                <div className="px-10 py-8 border-t border-slate-100 flex justify-center shrink-0">
                  <button
                    onClick={() => setShowHowToModal(false)}
                    className="px-16 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                  >
                    확인했습니다
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Report Section (Original, now hidden if modal is used, or kept as a summary) */}
        {report && !showReportModal && (
          <div className="flex justify-center">
            <button
              onClick={() => setShowReportModal(true)}
              className="flex items-center gap-2 px-8 py-4 bg-white border-2 border-[#2F6BFF] text-[#2F6BFF] rounded-2xl font-extrabold hover:bg-blue-50 transition-all shadow-lg shadow-blue-100"
            >
              <FileText className="w-5 h-5" />
              분석 리포트 다시 보기
            </button>
          </div>
        )}
      </main>

    </div>
  );
}
