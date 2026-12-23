/* ==========================================================================
   nj-leave.js — 2026·2027 NJ Parental Leave Calculator, Timeline & Checklist
   ========================================================================== */

(function () {
  'use strict';

  const NJ_RATES = {
    2026: {
      maxWeekly: 1119,
      rate: 0.85,
      minBaseWeekWage: 310,
      minBaseWeeks: 20,
      altBaseEarnings: 15500,
    },
    2027: {
      maxWeekly: 1158,
      rate: 0.85,
      minBaseWeekWage: 319,
      minBaseWeeks: 20,
      altBaseEarnings: 16000,
    },
  };

  const CHECKLIST_ITEMS = [
    {
      id: 'chk-paystub',
      phase: '임신 중 · 사전 확인',
      title: '급여명세서에서 NJ SUI/SDI/FLI 공제 확인',
      desc: '뉴저지 근무지 세금이 공제되어야 NJ TDI·FLI 수급 대상입니다. (뉴욕 근무 시 NY 제도 신청)',
    },
    {
      id: 'chk-hr-plan',
      phase: '임신 중 · 사전 확인',
      title: '회사 HR에 State Plan vs Private Plan 및 Top-up 확인',
      desc: '사설 보험(Private Plan) 가입 사업장은 주정부가 아닌 지정 보험사로 신청하며, 회사 유급휴가(Top-up) 병행 규정을 미리 확인하세요.',
    },
    {
      id: 'chk-notice',
      phase: '휴직 30일 전',
      title: '회사에 서면 휴직 통보 (최소 30일 전 권장)',
      desc: 'NJFLA(본딩) 및 FMLA 고용 보장 요건(30일 사전 통보)을 충족하도록 이메일 등으로 기록을 남기세요.',
    },
    {
      id: 'chk-tdi-apply',
      phase: '휴직 시작 직후',
      title: 'TDI 온라인 신청 (휴직 시작일로부터 30일 이내)',
      desc: 'myleavebenefits.nj.gov에서 신청 후 발급되는 Online Form ID를 산부인과(OB/GYN)에 전달해 의학적 소견을 완료하세요.',
    },
    {
      id: 'chk-tax-option',
      phase: '신청 시 선택',
      title: '연방 소득세 10% 자발적 원천징수 여부 선택',
      desc: 'NJ 주 소득세는 비과세이지만 연방세는 과세 대상입니다. 원천징수를 체크해 두면 연말 세금 부담을 줄일 수 있습니다.',
    },
    {
      id: 'chk-birth-update',
      phase: '출산 직후',
      title: '실제 출산일·분만 방식 업데이트 & 아기 건강보험 등재',
      desc: '출산 후 TDI 계정에 실제 출산일을 보고하고, 직장 건강보험에는 출생일로부터 보통 30일 이내 아기를 등록하세요.',
    },
    {
      id: 'chk-fli-transition',
      phase: 'TDI 종료 직전',
      title: 'FLI 본딩 휴직 전환 확인 (FL2 안내 또는 신규 신청)',
      desc: '주정부 TDI 수급자는 회복 종료 전 FLI 전환 안내(FL2)를 받습니다. 배우자는 아기 출생 후 12개월 내 원하는 시점에 별도 신청하세요.',
    },
    {
      id: 'chk-tax-forms',
      phase: '다음 해 초',
      title: '세금보고 서류 챙기기 (FLI 1099-G / TDI W-2)',
      desc: 'FLI는 주정부 포털에서 Form 1099-G를 다운로드하고, TDI 과세분은 회사 W-2에 합산되었는지 확인하세요.',
    },
  ];

  const STORAGE_KEY = 'nj_parenting_hub_leave_checklist_v1';

  const state = {
    year: 2026,
    scenario: 'vaginal', // 'vaginal' | 'csection' | 'partner'
    salary: 90000,
    tdiWeeks: 10,
    fliWeeks: 12,
    dueDate: '',
    withholdTax: true,
  };

  function initNJLeave() {
    const { fmtUSD, fmtDateKR, addDays, parseDateInput, syncRangeTrack } = window.ParentingHub;

    const yearBtns = Array.from(document.querySelectorAll('#nj-year-group .seg-btn'));
    const scenarioBtns = Array.from(document.querySelectorAll('#nj-scenario-group .scenario-btn'));
    const salaryInput = document.getElementById('nj-salary-input');
    const salaryRange = document.getElementById('nj-salary-range');
    const awwDisplay = document.getElementById('nj-aww-display');
    const capHint = document.getElementById('nj-cap-hint');
    const tdiWrap = document.getElementById('nj-tdi-weeks-wrap');
    const tdiRange = document.getElementById('nj-tdi-weeks');
    const tdiVal = document.getElementById('nj-tdi-weeks-val');
    const fliRange = document.getElementById('nj-fli-weeks');
    const fliVal = document.getElementById('nj-fli-weeks-val');
    const dueDateInput = document.getElementById('nj-due-date');
    const dateLabel = document.getElementById('nj-date-label');
    const dateHint = document.getElementById('nj-date-hint');
    const withholdCheckbox = document.getElementById('nj-withhold-tax');
    const eligibilityAlert = document.getElementById('nj-eligibility-alert');

    const msrWeekly = document.getElementById('nj-msr-weekly');
    const msrTotalLabel = document.getElementById('nj-msr-total-label');
    const msrTotal = document.getElementById('nj-msr-total');

    const resWeekly = document.getElementById('nj-res-weekly');
    const resWeeklyNote = document.getElementById('nj-res-weekly-note');
    const resWeeks = document.getElementById('nj-res-weeks');
    const resWeeksSub = document.getElementById('nj-res-weeks-sub');
    const resGross = document.getElementById('nj-res-gross');
    const resBreakdown = document.getElementById('nj-res-breakdown');
    const resNetLabel = document.getElementById('nj-res-net-label');
    const resNet = document.getElementById('nj-res-net');

    const timelineBadge = document.getElementById('nj-timeline-badge');
    const payTrack = document.getElementById('nj-pay-track');
    const protectTrack = document.getElementById('nj-protect-track');
    const milestonesEl = document.getElementById('nj-milestones');

    if (!salaryInput) return;

    // Default due date = 4 months from today (for realistic instant timeline preview)
    const defaultDate = new Date();
    defaultDate.setMonth(defaultDate.getMonth() + 4);
    const yyyy = defaultDate.getFullYear();
    const mm = String(defaultDate.getMonth() + 1).padStart(2, '0');
    const dd = String(defaultDate.getDate()).padStart(2, '0');
    state.dueDate = `${yyyy}-${mm}-${dd}`;
    dueDateInput.value = state.dueDate;

    function syncYearFromDate(dateStr) {
      const parsed = parseDateInput(dateStr);
      if (!parsed) return;
      const preOffsetDays = state.scenario === 'partner' ? 0 : -Math.min(4, state.tdiWeeks) * 7;
      const startYear = addDays(parsed, preOffsetDays).getFullYear();
      if (NJ_RATES[startYear] && state.year !== startYear) {
        state.year = startYear;
        yearBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.year) === startYear));
      }
    }

    syncYearFromDate(state.dueDate);

    function updateCalculator() {
      const cfg = NJ_RATES[state.year];
      const aww = state.salary / 52;
      const rawWeekly = Math.floor(aww * cfg.rate);
      const weeklyBenefit = Math.min(rawWeekly, cfg.maxWeekly);
      const isCapped = rawWeekly >= cfg.maxWeekly;
      const capSalary = Math.ceil((cfg.maxWeekly / cfg.rate) * 52);

      const activeTdiWeeks = state.scenario === 'partner' ? 0 : state.tdiWeeks;
      const activeFliWeeks = state.fliWeeks;
      const totalWeeks = activeTdiWeeks + activeFliWeeks;

      const tdiTotal = activeTdiWeeks * weeklyBenefit;
      const fliTotal = activeFliWeeks * weeklyBenefit;
      const grossTotal = tdiTotal + fliTotal;
      const netTotal = state.withholdTax ? Math.round(grossTotal * 0.9) : grossTotal;

      // Update mobile sticky live summary bar
      if (msrWeekly) msrWeekly.textContent = `${fmtUSD(weeklyBenefit)}/주`;
      if (msrTotalLabel) {
        msrTotalLabel.textContent = state.withholdTax
          ? `실수령 예상 (${totalWeeks}주)`
          : `총 세전 (${totalWeeks}주)`;
      }
      if (msrTotal) msrTotal.textContent = fmtUSD(netTotal);

      // Update small UI badges & range fill bars
      awwDisplay.textContent = `평균 주급 약 ${fmtUSD(aww)}`;
      capHint.textContent = `상한 도달: ~${fmtUSD(capSalary)}`;
      tdiVal.textContent = `${activeTdiWeeks}주`;
      fliVal.textContent = `${activeFliWeeks}주`;
      syncRangeTrack(salaryRange);
      syncRangeTrack(tdiRange);
      syncRangeTrack(fliRange);

      tdiWrap.classList.toggle('hidden', state.scenario === 'partner');
      if (state.scenario === 'partner') {
        dateLabel.textContent = 'FLI 육아 휴직 시작 예정일 (Start Date)';
        dateHint.textContent = '자녀 출생/입양 후 12개월 이내 원하는 시작일을 선택하세요.';
      } else {
        dateLabel.textContent = '출산 예정일 (Due Date — 일정 자동 계산)';
        dateHint.textContent = '예정일을 입력하면 출산 전 4주 TDI 시작일, 신청 마감일, FLI 전환일, 복직일을 계산합니다.';
      }

      // Eligibility Check
      const meetsWeeks = aww >= cfg.minBaseWeekWage;
      const meetsAlt = state.salary >= cfg.altBaseEarnings;
      if (!meetsWeeks && !meetsAlt) {
        eligibilityAlert.classList.remove('hidden');
        eligibilityAlert.innerHTML = `<strong>수급 자격 주의:</strong> ${state.year}년 기준 연도(Base Year)에 최소 <strong>주 ${fmtUSD(cfg.minBaseWeekWage)} 이상 20주 근무</strong> 또는 <strong>총소득 ${fmtUSD(cfg.altBaseEarnings)} 이상</strong> 요건을 충족해야 합니다.`;
      } else {
        eligibilityAlert.classList.add('hidden');
      }

      // KPIs
      resWeekly.textContent = fmtUSD(weeklyBenefit);
      resWeeklyNote.textContent = isCapped
        ? `${state.year}년 상한 (${fmtUSD(cfg.maxWeekly)}/주) 적용`
        : `평균 주급의 85% 적용`;

      resWeeks.textContent = `${totalWeeks}주`;
      resWeeksSub.textContent =
        state.scenario === 'partner'
          ? `FLI 본딩 휴직 ${activeFliWeeks}주`
          : `TDI ${activeTdiWeeks}주 + FLI ${activeFliWeeks}주`;

      resGross.textContent = fmtUSD(grossTotal);
      resBreakdown.textContent =
        state.scenario === 'partner'
          ? `FLI ${activeFliWeeks}주 × ${fmtUSD(weeklyBenefit)}`
          : `TDI ${fmtUSD(tdiTotal)} + FLI ${fmtUSD(fliTotal)}`;

      resNetLabel.textContent = state.withholdTax
        ? '실수령 예상 (10% 공제)'
        : '예상 수령액 (원천징수 미적용)';
      resNet.textContent = fmtUSD(netTotal);

      timelineBadge.textContent = `총 ${totalWeeks}주 유급 휴직`;

      // Render Stacked Timeline Bars (Compact labels on narrow phones so nothing clips!)
      const isNarrow = window.innerWidth <= 600;
      payTrack.innerHTML = '';
      protectTrack.innerHTML = '';

      if (state.scenario === 'partner') {
        payTrack.appendChild(createSegment('seg-fli', activeFliWeeks, `FLI 본딩 ${activeFliWeeks}주`));
        protectTrack.appendChild(
          createSegment(
            'seg-njfla',
            activeFliWeeks,
            isNarrow ? `NJFLA · FLI 보장 (${activeFliWeeks}주)` : `NJFLA · FMLA / FLI 고용 보장 (${activeFliWeeks}주)`
          )
        );
      } else {
        const preWeeks = Math.min(4, activeTdiWeeks);
        const postWeeks = Math.max(0, activeTdiWeeks - preWeeks);

        if (preWeeks > 0) {
          payTrack.appendChild(
            createSegment('seg-tdi-pre', preWeeks, isNarrow ? `전 ${preWeeks}주` : `TDI 전 ${preWeeks}주`)
          );
        }
        if (postWeeks > 0) {
          payTrack.appendChild(
            createSegment('seg-tdi-post', postWeeks, isNarrow ? `후 ${postWeeks}주` : `TDI 후 ${postWeeks}주`)
          );
        }
        if (activeFliWeeks > 0) {
          payTrack.appendChild(
            createSegment('seg-fli', activeFliWeeks, isNarrow ? `FLI ${activeFliWeeks}주` : `FLI 본딩 ${activeFliWeeks}주`)
          );
        }

        if (activeTdiWeeks > 0) {
          const fmlaText = isNarrow
            ? `FMLA·TDI (${activeTdiWeeks}주)`
            : activeTdiWeeks <= 12
              ? `FMLA + TDI 보장 (${activeTdiWeeks}주)`
              : `FMLA(12주) + TDI 보장 (${activeTdiWeeks}주)`;
          protectTrack.appendChild(createSegment('seg-fmla', activeTdiWeeks, fmlaText));
        }
        if (activeFliWeeks > 0) {
          protectTrack.appendChild(
            createSegment(
              'seg-njfla',
              activeFliWeeks,
              isNarrow ? `NJFLA·FLI (${activeFliWeeks}주)` : `NJFLA + FLI 보장 (${activeFliWeeks}주)`
            )
          );
        }
      }

      // Render Calendar Milestones
      const baseDate = parseDateInput(state.dueDate);
      milestonesEl.innerHTML = '';

      if (!baseDate) {
        milestonesEl.innerHTML =
          '<div class="milestone-item"><span>일정 안내</span><strong>날짜를 선택해 주세요</strong><small>위 날짜 입력란을 채우면 주요 마감일이 계산됩니다.</small></div>';
        return;
      }

      const milestones = [];
      if (state.scenario === 'partner') {
        const fliStart = baseDate;
        const fliDeadline = addDays(fliStart, 30);
        const returnDate = addDays(fliStart, activeFliWeeks * 7);
        milestones.push(
          { label: 'FLI 본딩 시작일', date: fmtDateKR(fliStart), note: '대기 기간 없음 (첫날부터 지급)' },
          { label: 'FLI 신청 마감일', date: fmtDateKR(fliDeadline), note: '시작일로부터 30일 이내 신청' },
          { label: '복직 예정일', date: fmtDateKR(returnDate), note: `연속 ${activeFliWeeks}주 사용 기준` }
        );
      } else {
        const preWeeks = Math.min(4, activeTdiWeeks);
        const postWeeks = Math.max(0, activeTdiWeeks - preWeeks);
        const tdiStart = addDays(baseDate, -preWeeks * 7);
        const tdiDeadline = addDays(tdiStart, 30);
        const tdiEnd = addDays(baseDate, postWeeks * 7);
        const fliStart = addDays(tdiEnd, 1);
        const returnDate = addDays(tdiEnd, activeFliWeeks * 7 + 1);

        milestones.push(
          { label: `TDI 시작 (전 ${preWeeks}주)`, date: fmtDateKR(tdiStart), note: `마감: ${fmtDateKR(tdiDeadline)} (30일 내)` },
          { label: '출산 예정일 (EDD)', date: fmtDateKR(baseDate), note: `출산 후 TDI ${postWeeks}주 회복` },
          { label: 'FLI 본딩 전환일', date: fmtDateKR(fliStart), note: `TDI 직후 ${activeFliWeeks}주 연속` },
          { label: '복직 예정일', date: fmtDateKR(returnDate), note: `총 ${totalWeeks}주 유급 휴직 완료` }
        );
      }

      milestones.forEach((m) => {
        const item = document.createElement('div');
        item.className = 'milestone-item';
        item.innerHTML = `<span>${m.label}</span><strong>${m.date}</strong><small>${m.note}</small>`;
        milestonesEl.appendChild(item);
      });
    }

    function createSegment(cls, weeks, label) {
      const el = document.createElement('div');
      el.className = `timeline-seg ${cls}`;
      el.style.flexGrow = String(weeks);
      el.style.flexBasis = '0';
      el.title = label;
      el.textContent = label;
      return el;
    }

    // Event bindings
    yearBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.year = Number(btn.dataset.year);
        yearBtns.forEach((b) => b.classList.toggle('active', b === btn));
        updateCalculator();
      });
    });

    scenarioBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.scenario = btn.dataset.scenario;
        scenarioBtns.forEach((b) => b.classList.toggle('active', b === btn));
        if (state.scenario === 'vaginal') {
          state.tdiWeeks = 10;
          state.fliWeeks = 12;
        } else if (state.scenario === 'csection') {
          state.tdiWeeks = 12;
          state.fliWeeks = 12;
        } else {
          state.fliWeeks = 12;
        }
        tdiRange.value = String(state.tdiWeeks);
        fliRange.value = String(state.fliWeeks);
        updateCalculator();
      });
    });

    salaryInput.addEventListener('input', () => {
      const val = Math.max(0, Math.min(500000, Number(salaryInput.value) || 0));
      state.salary = val;
      salaryRange.value = String(Math.min(200000, Math.max(10000, val)));
      updateCalculator();
    });

    salaryRange.addEventListener('input', () => {
      state.salary = Number(salaryRange.value);
      salaryInput.value = String(state.salary);
      updateCalculator();
    });

    tdiRange.addEventListener('input', () => {
      state.tdiWeeks = Number(tdiRange.value);
      updateCalculator();
    });

    fliRange.addEventListener('input', () => {
      state.fliWeeks = Number(fliRange.value);
      updateCalculator();
    });

    dueDateInput.addEventListener('input', () => {
      state.dueDate = dueDateInput.value;
      syncYearFromDate(state.dueDate);
      updateCalculator();
    });

    withholdCheckbox.addEventListener('change', () => {
      state.withholdTax = withholdCheckbox.checked;
      updateCalculator();
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateCalculator, 150);
    });

    updateCalculator();
    initChecklist();
  }

  function initChecklist() {
    const listEl = document.getElementById('nj-checklist');
    const countEl = document.getElementById('nj-checklist-count');
    const barEl = document.getElementById('nj-checklist-bar');
    const resetBtn = document.getElementById('nj-checklist-reset');
    if (!listEl) return;

    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (_) {
      saved = {};
    }

    function persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } catch (_) {
        // ignore storage quota / private mode issues
      }
    }

    function render() {
      listEl.innerHTML = '';
      let doneCount = 0;

      CHECKLIST_ITEMS.forEach((item) => {
        const isDone = Boolean(saved[item.id]);
        if (isDone) doneCount++;

        const card = document.createElement('label');
        card.className = `check-card${isDone ? ' done' : ''}`;
        card.innerHTML = `
          <input type="checkbox" ${isDone ? 'checked' : ''} data-id="${item.id}" />
          <div>
            <span class="check-phase">${item.phase}</span>
            <span class="check-title">${item.title}</span>
            <span class="check-desc">${item.desc}</span>
          </div>
        `;

        const checkbox = card.querySelector('input');
        checkbox.addEventListener('change', () => {
          saved[item.id] = checkbox.checked;
          persist();
          render();
        });

        listEl.appendChild(card);
      });

      countEl.textContent = `${doneCount} / ${CHECKLIST_ITEMS.length} 완료`;
      if (barEl) {
        const pct = (doneCount / CHECKLIST_ITEMS.length) * 100;
        barEl.style.width = `${pct.toFixed(1)}%`;
      }
    }

    resetBtn.addEventListener('click', () => {
      saved = {};
      persist();
      render();
    });

    render();
  }

  document.addEventListener('DOMContentLoaded', initNJLeave);
})();
