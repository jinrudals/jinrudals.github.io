import type { Localized } from './career';

export const introduction: Localized<{ title: string; body: string }[]> = {
  ko: [
    {
      title: '설계를 하다, 설계자가 쓰는 도구를 만들기 시작했습니다',
      body: '세미파이브에서 SoC 설계 엔지니어로 일을 시작했습니다. 직접 RTL을 설계하고 검증하면서 매번 같은 절차로 빌드하고 결과를 확인하는 일에 익숙해졌습니다. Jenkins를 접하고 나서는 이 과정을 다른 설계자도 쉽게 반복할 수 있도록 만드는 일에 관심이 생겼습니다.'
    },
    {
      title: '새 프로젝트가 생길 때마다 제가 필요했습니다',
      body: '프로젝트가 시작되면 Jenkins 작업을 만들고 GitLab 웹훅을 연결한 뒤 파이프라인을 작성했습니다. 팀마다 필요한 검사는 달랐지만, 제가 설정하는 부분은 대부분 같았습니다. 그래서 공통 실행 환경은 제가 관리하고 각 팀이 저장소의 Jenkins.yml에 필요한 검사를 직접 적도록 바꿨습니다. 새 프로젝트도 같은 진입점을 쓰게 되면서 팀이 스스로 검증 절차를 바꿀 수 있게 됐습니다.'
    },
    {
      title: '검증팀과 함께 첫 명령어부터 맞췄습니다',
      body: '보스반도체에서 회귀 테스트를 자동화할 때였습니다. 어떤 분은 공통 스크립트를 쓰고, 어떤 분은 자신만의 명령어로 테스트를 실행했습니다. 한 사람의 절차를 그대로 자동화하면 다른 사람에게는 일이 더 늘어날 수도 있었습니다. 검증팀과 각자의 실행 과정을 짚어 보고 모두가 실제로 쓸 수 있는 공통 절차를 정했습니다. 그 위에 수천 건의 테스트를 실행하고 결과를 함께 보는 시스템을 만들었습니다.'
    },
    {
      title: '제가 만드는 환경의 기준',
      body: '제가 만든 환경을 쓰는 개발자가 세 가지 질문에 스스로 답할 수 있으면 좋겠습니다. 내 변경 사항은 어떤 검사를 거쳤을까? 지금 작업은 어디까지 진행됐을까? 실패했다면 어디부터 살펴봐야 할까? 한온시스템에서 클라우드 네이티브 DevOps 환경을 구축하는 지금도 이 질문들을 기준으로 삼고 있습니다.'
    }
  ],
  en: [
    {
      title: 'From designing chips to building tools for designers',
      body: 'I started at SEMIFIVE as a SoC design engineer. As I designed and verified RTL, I got used to repeating the same steps to build a design and check the results. When I discovered Jenkins, I became interested in making those steps easy for other designers to repeat.'
    },
    {
      title: 'Every new project needed me',
      body: 'Each project began with a Jenkins job, a GitLab webhook and a pipeline script. Teams needed different checks, but most of my setup work was the same. I took responsibility for a shared execution environment and gave teams control over their checks in a Jenkins.yml file in their own repository. With one entry point for all projects, teams could change their verification process themselves.'
    },
    {
      title: 'Agreeing on the first command',
      body: 'At BOS Semiconductor, some verification engineers ran tests with a shared script while others used their own commands. Automating one person’s routine might have created extra work for everyone else. We walked through the different approaches together and agreed on a procedure the entire team could use. That gave us a starting point for running thousands of tests and reviewing results together.'
    },
    {
      title: 'Three questions I design for',
      body: 'I want developers to be able to answer three questions on their own. Which checks ran against my change? How far has my job progressed? If it failed, where should I look first? These questions still guide my work as I build a cloud-native DevOps environment at Hanon Systems.'
    }
  ]
};

export interface Project {
  title: Localized<string>;
  period?: string;
  body: Localized<string>;
  flow?: { caption: string; steps: string[] };
}

export const projects: Record<string, Project[]> = {
  '2023-08': [
    {
      title: { ko: '회귀 테스트 플랫폼', en: 'DV regression platform' },
      period: '2023.08 – 2024.12',
      body: {
        ko: '검증 엔지니어가 테스트를 하나씩 실행하고 결과를 취합하던 과정을 자동화했습니다. 2,000개 이상의 테스트를 분산 실행해 전체 검증을 1~2주 안에 마치고, 팀이 하나의 대시보드에서 진행 상황과 결과를 실시간으로 확인할 수 있게 했습니다.',
        en: 'Engineers used to run tests individually and collect results by hand. I distributed over 2,000 tests across compute nodes, bringing a full run within one to two weeks. The team could follow progress and review results together on a live dashboard.'
      },
      flow: { caption: 'resume.flow', steps: ['Jenkins', 'Kafka', 'Django', 'WebSocket', 'Dashboard'] }
    },
    {
      title: { ko: '컴퓨팅 팜과 작업 우선순위', en: 'Compute farm and job scheduling' },
      period: '2024.08 – 2025.02',
      body: {
        ko: 'Slurm과 BeeGFS로 빌드와 검증을 분산 실행하는 환경을 구축했습니다. 대규모 테스트가 서버와 라이선스를 독점하지 않도록 작업별 우선순위 정책과 입출력, 운영 시나리오를 정의했고 동료가 작업 관리 시스템을 구현했습니다.',
        en: 'I built a compute farm with Slurm and BeeGFS. To keep large test suites from monopolizing servers and licenses, I defined the scheduling policy, inputs, outputs and operating scenarios for the task manager. A colleague implemented it.'
      }
    },
    {
      title: { ko: 'RTL 설계 품질 자동화', en: 'Design Automation System' },
      period: '2025.03 – 2025.12',
      body: {
        ko: '병합 요청 단계에서는 필수 검사만 실행하고, 이후 RTL 린트·합성·CDC·RDC 검사를 자동 실행하도록 구성했습니다. Python으로 작업 간 의존성을 관리하고 설계 버전별 품질을 웹에서 비교할 수 있게 했습니다.',
        en: 'I kept merge request checks lightweight and automated subsequent lint, synthesis, CDC and RDC checks. A Python engine managed task dependencies, and a web dashboard showed design quality by version.'
      }
    }
  ],
  '2020-02': [
    {
      title: { ko: '저장소에서 정의하는 Jenkins 파이프라인', en: 'Repository-defined Jenkins pipelines' },
      body: {
        ko: 'GitLab의 병합 요청을 하나의 Jenkins 작업으로 받도록 구성했습니다. 직접 만든 Groovy 공유 라이브러리가 저장소의 Jenkins.yml을 읽어 실행 단계를 구성합니다. 개발팀은 새 Jenkins 작업을 요청하지 않고 필요한 공통 단계와 프로젝트 전용 단계를 조합할 수 있게 됐습니다.',
        en: 'I routed GitLab merge requests to one Jenkins job. A Groovy library I wrote read Jenkins.yml in each repository and assembled pipeline stages. Teams could combine shared and project-specific steps without requesting a new job.'
      },
      flow: { caption: 'resume.pipeline', steps: ['GitLab MR', 'System Hook', 'Jenkins', 'Jenkins.yml', 'Pipeline'] }
    },
    {
      title: { ko: '릴리스 검증과 문서 자동화', en: 'Release checks and documentation' },
      body: {
        ko: '릴리스마다 기본 동작을 검사하고 이전 버전과의 차이를 바탕으로 릴리스 노트를 생성했습니다. Atlassian REST API로 이슈와 릴리스 정보를 연결하고 Jinja2 기반 문서 생성기를 개발했습니다.',
        en: 'I automated release sanity checks and generated release notes from version differences. I linked issues to releases through the Atlassian REST API and built a documentation generator with Jinja2.'
      }
    }
  ]
};
