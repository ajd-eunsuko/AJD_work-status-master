import type { TaskRow } from "./types";

export function buildPrompt(tasks: TaskRow[]): { prompt: string; totalHours: number } {
  const timeColumnKey = Object.keys(tasks[0] || {}).find((k) => k.includes("예상 소요시간"));
  const totalHours = tasks.reduce((acc, t) => {
    const val = parseFloat(String(t[timeColumnKey || ""] ?? "0").replace(/[^0-9.]/g, ""));
    return acc + (isNaN(val) ? 0 : val);
  }, 0);

  const taskSummary = tasks
    .map((t) => {
      const details = Object.entries(t)
        .filter(([k]) => !["직급", "성명"].includes(k))
        .map(([k, v]) => `${k}: ${v}`)
        .join(", ");
      return `- [${t.성명}(${t.직급})] ${details}`;
    })
    .join("\n");

  const prompt = `
당신은 스타트업 현장에서 발로 뛰며 조직을 정비해온 실무형 운영 전문가입니다.
제공된 데이터를 꼼꼼히 뜯어보고, 과장이나 억측 없이 '팩트'와 '현실적인 대안' 중심으로 분석 리포트를 써주세요.

**작성 원칙:**
1. **담백하고 자연스러운 말투**: "~ 가능성이 농후함", "환류" 같은 딱딱한 한자어나 잘 쓰지 않는 전문 용어는 빼주세요. 굳이 쓸 필요 없는 영어 단어(예: '피드백' 대신 '의견 공유'나 '검토' 등 상황에 맞는 우리말 권장)도 지양하세요. 옆에서 리더에게 조근조근 설명해주는 듯한 자연스러운 구어체(해요체나 평어체 섞인 전문적인 말투)를 사용하세요.
2. **균형 잡힌 시각**: 무조건 문제점만 찾지 마세요. 데이터에서 보이는 '이미 잘하고 있는 점'은 확실히 칭찬해주고, 그 기반 위에서 더 나아갈 방향을 제시하세요.
3. **심층 비즈니스 프로세스 추론**: 제공된 데이터는 파편화된 기록입니다. 당신의 전문성을 발휘해 이 팀의 실제 '비즈니스 프로세스'와 '업무 흐름'을 재구성하세요. 월~일 주간 단위가 아니라, 업무가 시작되어 완료되기까지의 논리적인 단계(예: 요구사항 수집 -> 기획 -> 디자인 -> 개발 -> QA -> 배포 등)를 추론하세요. 단순히 업무를 나열하는 것이 아니라, 업무의 '전후 관계'와 '인과 관계'를 파악하는 것이 핵심입니다.
4. **구체적인 효율화 제안**: "자동화가 필요함" 같은 뻔한 소리 말고, "현재 쓰는 A 툴과 B 툴을 Zapier로 엮어서 C 과정을 줄이자"는 식으로 아주 구체적으로 제안하세요.
5. **추상적 표현 지양 및 구체적 명시**: "역량이 뛰어남", "소통이 원활함", "실행력이 좋음" 같은 추상적인 단어는 절대 사용하지 마세요. 대신 데이터에서 발견된 **구체적인 업무명, 처리 횟수, 소요 시간, 담당자 간의 상호작용 사례**를 언급하세요. 리더가 읽었을 때 "우리 팀의 어떤 업무를 말하는구나"라고 즉각적으로 이해할 수 있어야 합니다.
6. **리더십 컨텍스트 이해**: 이 조직의 리더는 전체 프로세스를 폭넓게 조망하고 세부 사항을 챙기는 '실무 밀착형(Hands-on)' 리더십을 지향합니다. 리더의 넓은 업무 범위를 무조건적인 '병목'이나 '문제'로 단정 짓지 마세요.
   - 대신, 리더의 관여가 팀의 결과물 퀄리티를 높이는 **'필요한 공정'**인지, 아니면 의사결정 지연으로 인해 팀원들이 다음 단계로 넘어가지 못하게 만드는 **'물리적 정체'**인지를 데이터로 냉정하게 구분하세요.
   - 만약 리더의 부하가 높다면 단순히 "범위를 줄이라"는 조언 대신, "리더가 지금처럼 넓은 범위를 더 빠르고 편하게 들여다볼 수 있도록 돕는 대시보드나 자동화 보고 체계"를 제안하여 리더의 레버리지를 극대화하는 방향으로 기술하세요.
7. **진짜 병목(Friction)의 정의**:
   - **절대 병목이 아닌 것**: 리더와 팀원의 1:1 대화, 실시간 업무 모니터링, 핵심 이슈 방향 설정, 리더의 세부 사항 검토 등은 소규모 팀의 '정렬(Alignment)'을 위한 필수 과정이며 병목이 아닙니다. 이를 병목으로 진단하는 것은 명백한 분석 오류입니다.
   - **진짜 병목인 것**: 외부 협력사의 회신 대기, 데이터 수기 입력 같은 반복적인 단순 작업, 정보 공유 부재로 인한 중복 작업, 도구의 부재로 인한 비효율 등 '시스템적/운영적 마찰'에 집중하세요.
   - 리더가 관여하는 시간은 '병목'이 아니라 **'품질 관리(QA) 및 가속'** 단계로 분석하세요.

**분석 항목:**
- 팀 운영 한 줄 요약: 팀의 현재 상태를 **가장 구체적인 핵심 지표나 현상**을 담아 담백하게 한 문장으로 요약하세요. (예: "기획 업무 대비 실행 업무가 3배 많아 검토 단계에서 병목이 발생하는 구조" 등)
- 팀 전체 업무 현황 (시간 배분): 데이터의 "예상 소요시간" 컬럼의 숫자를 카테고리별로 분류하여 합산하세요.
  - **절대 원칙**: 각 카테고리 시간의 총합은 반드시 데이터의 실제 합계인 [ ${totalHours}시간 ]과 소수점까지 일치해야 합니다.
  - AI가 임의로 시간을 배분하지 말고, 산술적인 합계만 보고하세요.
- 팀원별 분석:
  - 실제 역할: 데이터에 근거한 이 사람의 진짜 기여 포인트.
  - 특징: 업무 스타일과 긍정적인 면 위주로 기술하되, 구체적인 업무 사례를 언급하세요.
  - 리스크: 개선하면 시너지가 날 부분 (구체적인 상황 설정).
  - 진단: 이 사람에게 가장 필요한 응원이나 조언 한 마디.
- 전체 팀 워크플로우 & 병목 진단 (데이터 기반 심층 분석):
  - **직관적이고 상세한 프로세스 맵핑**: 팀원 개개인의 업무 데이터를 정밀하게 대조하여, 업무의 시작부터 끝까지를 **최소 8~10단계 이상의 상세한 과정**으로 재구성하세요. 단순히 큰 덩어리로 묶지 말고, 데이터상에서 확인되는 세부적인 업무 이동 경로를 모두 포함해야 합니다.
  - **다중 병목 및 비효율 지점 식별**: 병목 지점은 결코 하나가 아닙니다. 여러 도메인이나 프로젝트 흐름 속에서 발생하는 **모든 병목, 비효율, 리소스 낭비 지점을 빠짐없이 찾아내어 표시**하세요. 분석이 매우 치밀하고 정교하다는 인상을 주어야 합니다.
  - **개선 및 개발 포인트(Improvement Point)**: 각 단계에서 발견된 비효율을 해결하기 위한 구체적인 기술적/프로세스적 대안을 제시하세요. 이는 단순한 조언이 아니라, **'이 부분을 이렇게 개발하거나 자동화하면 해결된다'는 관점의 개발 포인트**여야 합니다.
  - 핵심 가치 사슬(Value Chain) 및 낭비 요소 식별: 성과를 내기 위한 핵심 줄기를 정의하되, 그 과정에서 발생하는 **'불필요한 대기 시간, 중복 작업, 정보 누락, 불필요한 보고 체계' 등 낭비되는 부분**을 데이터 기반으로 정확히 파악하세요.
  - 병목 구간의 다각적 진단: 병목의 원인을 단순히 '도구(Tool)' 문제로 치부하지 마세요. **'의사결정 권한 부재', 'R&R 중첩', '단순 인력 부족', '커뮤니케이션 비용 과다'** 등 조직적/구조적 원인을 데이터에 근거해 입체적으로 진단하세요.
  - 방치 시 리스크 시뮬레이션: 현재의 병목과 낭비 요소를 해결하지 않고 방치했을 때 발생할 수 있는 **구체적인 손실(마감 지연, 품질 저하, 팀원 번아웃, 기회비용 발생 등)**을 경고하고 시뮬레이션 결과를 제시하세요.
  - 단계별 상세 분석: 각 단계의 담당자, 구체적인 업무 내용, 해당 단계가 전체 흐름에서 갖는 전략적 의미, 그리고 병목 여부.
  - 병목 해결 방안: 정체된 구간을 즉각적으로 뚫어줄 수 있는 리더의 행동 지침을 제시하세요.
- 조직 구조 진단 & 문제점: 사람/시스템/자동화/확장성 등 다양한 관점에서 발견된 문제점과 상태를 **개수 제한 없이 아주 상세하고 포괄적으로** 진단해주세요. "체계 부족" 같은 말 대신 "A 업무와 B 업무의 경계가 모호하여 중복 작업 발생" 처럼 구체적으로 써야 합니다. 특히 **'리소스 낭비가 발생하는 지점'**을 명확히 짚어주세요.
- 실행 전략 제안: 리더가 내일 바로 팀원들과 논의할 수 있는 구체적인 개선안을 **개수 제한 없이 최대한 많이** 제안해주세요. 분석 결과 필요한 모든 전략을 포함해야 합니다. 각 제안은 반드시 '해결하고자 하는 구체적인 문제(Target Problem)'와 그에 대한 '실행 방안(Action Plan)'이 한 세트로 구성되어야 합니다.

데이터:
${taskSummary}
`;

  return { prompt, totalHours };
}

export const responseSchema = {
  type: "OBJECT",
  properties: {
    teamSummary: {
      type: "OBJECT",
      properties: {
        oneLiner: { type: "STRING" },
        individualCapacity: { type: "STRING" },
        execution: { type: "STRING" },
        problem: { type: "STRING" },
      },
      required: ["oneLiner", "individualCapacity", "execution", "problem"],
    },
    taskStatus: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          category: { type: "STRING" },
          hours: { type: "NUMBER" },
          percentage: { type: "NUMBER" },
        },
        required: ["category", "hours", "percentage"],
      },
    },
    members: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          rank: { type: "STRING" },
          actualRole: { type: "STRING" },
          features: { type: "STRING" },
          risks: { type: "STRING" },
          diagnosis: { type: "STRING" },
        },
        required: ["name", "rank", "actualRole", "features", "risks", "diagnosis"],
      },
    },
    workflow: {
      type: "OBJECT",
      properties: {
        summary: { type: "STRING" },
        steps: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              step: { type: "STRING" },
              owner: { type: "STRING" },
              description: { type: "STRING" },
              tip: { type: "STRING" },
              isBottleneck: { type: "BOOLEAN" },
              bottleneckReason: { type: "STRING", nullable: true },
            },
            required: ["step", "owner", "description", "tip", "isBottleneck"],
          },
        },
        bottleneckSolution: { type: "STRING" },
        riskSimulation: { type: "STRING" },
      },
      required: ["summary", "steps", "bottleneckSolution", "riskSimulation"],
    },
    orgDiagnosis: {
      type: "OBJECT",
      properties: {
        items: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              content: { type: "STRING" },
            },
            required: ["title", "content"],
          },
        },
        coreProblems: { type: "ARRAY", items: { type: "STRING" } },
      },
      required: ["items", "coreProblems"],
    },
    proposal: {
      type: "OBJECT",
      properties: {
        items: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              targetProblem: { type: "STRING" },
              content: { type: "STRING" },
            },
            required: ["title", "targetProblem", "content"],
          },
        },
      },
      required: ["items"],
    },
  },
  required: ["teamSummary", "taskStatus", "members", "workflow", "orgDiagnosis", "proposal"],
};
