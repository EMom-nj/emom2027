# '27 붉은양띠맘 NY/NJ

뉴욕·뉴저지 예비맘과 부모를 위해 GitHub Pages에 별도 빌드 없이 바로 배포할 수 있는 모바일 퍼스트 육아 정보 웹 사이트입니다.

## 구성 (메인 홈 + 4개 탭)

- **메인 홈 (`#home`)**: `'27 붉은양띠맘 NY/NJ` 마스코트 환영 화면 및 4개 탭 바로가기 카드(예비맘 목록 진행률 실시간 표시)
1. **붉은양띠 뉴욕/뉴저지 예비맘 구매 목록 가이드 (`#buying-guide`)**
   - 7개 카테고리(의류·목욕·수유·기저귀·용품·산후조리·출산가방) 총 64개 첫 달 필수 항목 + E맘 실전 꿀팁 수록
   - 카테고리/중요도/병원 수령 가능/미구매 필터 + 실시간 검색 + 개인 메모·커스텀 항목 추가(브라우저 자동 저장)
   - 원본 엑셀(`.xlsx`) 다운로드 및 커스텀 체크리스트 CSV 내보내기 지원
2. **뉴저지 출산휴가 (`#nj-leave`)**
   - 상단 회사 HR 확인 필수 안내 배너 + 2026·2027년 NJDOL 공식 기준 반영 (2026년 최대 `$1,119/주`, 2027년 최대 `$1,158/주`)
   - 2026년 7월 17일 시행 NJFLA 개정안(A3451: 15인 이상, 근속 3개월/250시간, TDI/FLI 고용 보장 강화) 반영
   - 예상 수령액 계산기 + 급여/고용 보장 스택 타임라인 + 주요 마감일 자동 계산 + 실전 체크리스트(브라우저 자동 저장)
3. **트럼프 어카운트 vs 529 비교 계산기 (`#trump-account`)**
   - 트럼프 어카운트(IRC §530A)와 NY/NJ 529 플랜의 동일 예산 세후 실수령액 실시간 1:1 비교
   - 자금 사용 목적별(대학 교육비 · Roth/은퇴 · 자유 용도) 및 NJBEST($200K 소득 기준)/NY/NYC 529 주 세금 공제 반영 + 최강 하이브리드 조합(무료 시드 + 529) 자동 계산
   - 이중 비교 선그래프(`트럼프 vs 529`) & 구성 상세 누적 그래프 전환 + 만 18세 Roth 전환 전략 + 연도별 비교표 및 CSV 내보내기
   - Trump Account vs 529 vs UTMA vs Custodial Roth IRA 4대 계좌 비교표
4. **신생아 초점책 메이커 (`#focus-book`)**
   - 0~2개월 흑백 · 2~3개월 흑백+레드 · 3개월+ 원색 컬러 단계별 고대비 벡터 일러스트 초점책 제작
   - 7가지 테마(`붉은양띠 '27`·기본 기하학·테디베어·발자국·자연·우주·동물원), 그림책/아기 이름 모드, 1×1·2×2·3×3 격자, 교차 반전, 표지 페이지 지원
   - US Letter(미국 가정용) & A4 고해상도 PDF 다운로드, 브라우저 바로 인쇄, 카드 개별 터치 편집, 스마트폰 전체화면 초점 뷰어 제공

## 폴더 구조

```text
nj-parenting-hub/
├── index.html          # 메인 페이지 및 4개 탭 레이아웃
├── assets/
│   ├── red-sheep-nynj.jpg         # 메인 화면 '27 붉은양띠맘 NY/NJ 일러스트
│   ├── red-sheep-icon.png         # 헤더 아바타 & 파비콘
│   └── ny-nj-baby-checklist.xlsx  # 원본 엑셀 구매 목록 파일
├── css/
│   └── styles.css      # 모바일 퍼스트 반응형 디자인 시스템
├── js/
│   ├── app.js          # URL 해시 연동 탭 전환, 공유, 공용 유틸
│   ├── nj-leave.js     # 뉴저지 출산휴가 계산기 & 체크리스트
│   ├── trump-calc.js   # 트럼프·529 비교 시뮬레이터 & SVG 차트
│   ├── buying-guide.js # 예비맘 첫 달 구매 목록 체크리스트
│   └── focus-book.js   # 신생아 초점책 벡터 메이커 · PDF · 폰 뷰어
├── .nojekyll           # GitHub Pages 정적 배포 설정
└── README.md
```

## GitHub Pages 배포 방법

1. GitHub에서 새 저장소를 생성합니다. (예: `nj-parenting-hub` 또는 본인 계정 메인 페이지라면 `<username>.github.io`)
2. 이 폴더에서 아래 명령어를 실행해 코드를 업로드합니다:

```bash
git init
git add .
git commit -m "Initial commit: NJ parenting leave guide and Trump Account calculator"
git branch -M main
git remote add origin https://github.com/<내아이디>/<저장소이름>.git
git push -u origin main
```

3. GitHub 저장소 페이지에서 **Settings → Pages**로 이동합니다.
4. **Build and deployment → Source**를 `Deploy from a branch`로 선택하고, Branch를 `main` / `/ (root)`로 저장합니다.
5. 1~2분 뒤 `https://<내아이디>.github.io/<저장소이름>/` 주소에서 바로 접속할 수 있습니다.
   - 탭별 공유 링크도 바로 동작합니다: `/#nj-leave`, `/#trump-account`

## 추후 새 탭 추가 방법

1. `index.html`의 데스크톱 상단 `<nav class="tab-nav">`와 모바일 하단 `<nav class="bottom-nav">` 두 곳에 `data-tab="새탭ID"` 버튼을 추가합니다.
2. `<main>` 안에 `<section id="panel-새탭ID" class="tab-panel" role="tabpanel" hidden>...</section>`을 추가합니다.
3. `js/app.js`가 데스크톱/모바일 탭 버튼과 `panel-*` ID, URL 해시(`#새탭ID`)를 자동으로 동기화해 줍니다.
