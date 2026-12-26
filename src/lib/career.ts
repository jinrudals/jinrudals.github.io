import type { Lang } from './i18n';

export type Localized<T> = Record<Lang, T>;

export interface Career {
  company: Localized<string>;
  team: Localized<string[]>; // chronological team affiliations
  start: string; // YYYY-MM
  end?: string; // omit for current
  summary: Localized<string>;
  highlights: Localized<string[]>;
  stack: string[];
}

export const career: Career[] = [
  {
    company: { ko: '한온시스템', en: 'Hanon Systems' },
    team: {
      ko: ['Platform SW 팀 (차량 Embedded SW 플랫폼)'],
      en: ['Platform SW Team (vehicle embedded SW platform)']
    },
    start: '2026-08',
    summary: { ko: 'AWS와 Terraform 기반 글로벌 클라우드 네이티브 DevOps 환경 구축', en: 'Building a global cloud-native DevOps environment with AWS and Terraform' },
    highlights: {
      ko: ['차량 임베디드 소프트웨어 개발을 위한 AWS 인프라를 Terraform으로 구성'],
      en: ['Provisioning AWS infrastructure with Terraform for embedded automotive software development']
    },
    stack: ['AWS', 'Terraform']
  },
  {
    company: { ko: '오픈엣지테크놀로지', en: 'OPENEDGES Technology' },
    team: { ko: ['IT 팀'], en: ['IT Team'] },
    start: '2026-05',
    end: '2026-08',
    summary: {
      ko: 'Helm으로 Kubernetes에 Rook-Ceph를 배포하고 CephFS 공유 스토리지 구성',
      en: 'Deployed Rook-Ceph with Helm and configured CephFS shared storage on Kubernetes'
    },
    highlights: {
      ko: ['Helm으로 Rook-Ceph를 배포하고 CephFS 공유 파일 시스템 구성'],
      en: ['Deployed Rook-Ceph with Helm and configured a shared CephFS file system']
    },
    stack: ['Kubernetes', 'Helm', 'Rook-Ceph', 'CephFS']
  },
  {
    company: { ko: '보스반도체', en: 'BOS Semiconductor' },
    team: { ko: ['SW 팀', 'IT Infra 팀'], en: ['SW Team', 'IT Infra Team'] },
    start: '2023-08',
    end: '2026-05',
    summary: {
      ko: 'SoC 설계·검증을 위한 사내 개발자 플랫폼 구축',
      en: 'Built an internal developer platform for SoC design and verification'
    },
    highlights: {
      ko: [
        '회귀 테스트 2,000개 이상을 자동으로 분산 실행해 전체 검증을 1~2주 내에 완료',
        'Jenkins 실행 이벤트를 Kafka로 Django에 전달해 검증팀이 한 화면에서 진행 상황과 결과를 실시간으로 공유하도록 구현',
        '설계·검증 저장소의 GitLab MR은 Jenkins로, 소프트웨어 팀의 PR은 GitHub Actions로 검증',
        '설계 자동화 시스템(DAS)에서 RTL 린트, 합성, CDC·RDC 검사를 자동화하고 버전별 품질 현황을 대시보드에 표시',
        'Slurm과 BeeGFS로 빌드·검증용 컴퓨팅 팜을 구축하고, 업무 우선순위와 라이선스 사용량을 반영하는 작업 관리 시스템 설계',
        'Go로 작성한 수집기와 Prometheus, Grafana로 CI와 컴퓨팅 팜의 주요 지표 모니터링',
        '사내 AI 플랫폼 TF에서 MCP 및 LLM 게이트웨이로 Obot과 LiteLLM 검토'
      ],
      en: [
        'Distributed 2,000+ regression tests across compute nodes to complete a full run in one to two weeks.',
        'Streamed Jenkins events through Kafka to a Django dashboard so the verification team could track runs and share results in real time.',
        'Ran CI checks on GitLab merge requests with Jenkins and on software pull requests with GitHub Actions.',
        'Automated RTL linting, synthesis and CDC/RDC checks in the Design Automation System (DAS) and displayed results by version.',
        'Built a Slurm and BeeGFS compute farm and designed a task manager to schedule jobs by priority and license usage.',
        'Monitored CI and compute infrastructure with a Go exporter, Prometheus and Grafana.',
        'Evaluated Obot and LiteLLM as MCP and LLM gateways for an internal AI platform.'
      ]
    },
    stack: ['Django', 'PostgreSQL', 'Kafka', 'Jenkins', 'GitHub Actions', 'Slurm', 'BeeGFS', 'Ansible', 'Prometheus', 'Grafana']
  },
  {
    company: { ko: '세미파이브', en: 'SEMIFIVE' },
    team: {
      ko: ['Logic Design Team (현 Logic Design Center)'],
      en: ['Logic Design Team (now Logic Design Center)']
    },
    start: '2020-02',
    end: '2023-08',
    summary: {
      ko: 'SoC 설계에서 시작해 빌드·검증 파이프라인과 설계 인프라 담당',
      en: 'Moved from SoC design to CI automation and design infrastructure'
    },
    highlights: {
      ko: [
        'Jenkins 작업을 새로 만들지 않고도 프로젝트별 CI 단계를 YAML로 정의할 수 있도록 Groovy 공유 라이브러리를 단독 설계·구현',
        '공유 라이브러리를 공식 Jenkins 플러그인으로 발전시킴',
        'Chisel3 기반 SoC 프로젝트에 Slurm을 도입하고 프로젝트당 2,000개 이상의 테스트 벡터 실행과 결과 보고를 자동화',
        '릴리스 노트와 설계 문서 생성을 자동화하고 Jinja2 확장 기능을 오픈 소스로 공개',
        'AXI ID Remapper 구현, UVM 검증 환경 구축 및 Scala 기반 FIRRTL 변환기 개발'
      ],
      en: [
        'Designed and implemented a Groovy shared library that let teams define CI stages in YAML without creating a Jenkins job for each project.',
        'Developed the shared library into an official Jenkins plugin.',
        'Introduced Slurm and automated regression runs and reporting for 2,000+ test vectors per Chisel3 SoC project.',
        'Automated release notes and design documentation and open-sourced a Jinja2 extension.',
        'Implemented an AXI ID remapper, built a UVM verification environment and developed FIRRTL transforms in Scala.'
      ]
    },
    stack: ['Jenkins', 'Groovy', 'Slurm', 'Jinja2', 'Scala', 'Chisel3', 'FIRRTL', 'UVM']
  }
];

export interface Education {
  school: Localized<string>;
  major: Localized<string>;
  start: string;
  end: string;
}

export const education: Education[] = [
  {
    school: { ko: '성균관대학교', en: 'Sungkyunkwan University' },
    major: { ko: '전자전기공학부', en: 'Electrical and Electronic Engineering' },
    start: '2014-03',
    end: '2020-02'
  }
];
