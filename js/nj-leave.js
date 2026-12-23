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
      id: 'chk-hr',
      phase: '1단계 · 임신 중',
      title: '급여명세서(NJ SDI/FLI) & 회사 HR 확인',
      desc: '뉴저지 세금이 공제되는지 보고, HR에 주정부 신청인지 회사 자체 사설 보험(Private Plan)인지 확인하세요.',
    },
    {
      id: 'chk-notice',
      phase: '2단계 · 휴직 30일 전',
      title: '회사에 휴직 일정 서면 통보',
      desc: '고용 보장(FMLA·NJFLA) 요건을 맞추기 위해 최소 30일 전에 이메일 등으로 일정을 남겨 두세요.',
    },
    {
      id: 'chk-apply',
      phase: '3단계 · 휴직 시작 후 30일 내',
      title: 'TDI 온라인 신청 + 산부인과(OB) 서류 전달',
      desc: 'myleavebenefits.nj.gov 신청 후 받은 Form ID를 산부인과에 전달하고, 연방세 10% 공제 여부를 선택하세요.',
    },
    {
      id: 'chk-birth',
      phase: '4단계 · 출산 직후',
      title: '실제 출산일 업데이트 & 아기 건강보험 등록',
      desc: '출산 후 TDI 계정에 실제 출산일·분만 방식을 보고하고, 직장 보험에 30일 내 아기를 추가하세요.',
    },
    {
      id: 'chk-fli',
      phase: '5단계 · 회복 종료 직전',
      title: '육아휴직(FLI 12주) 전환 확인',
      desc: 'TDI 종료 전 오는 전환 안내(FL2)로 바로 이어서 신청하세요. 아빠는 출생 후 12개월 내 별도 신청해요.',
    },
  ];

  const STORAGE_KEY = 'nj_parenting_hub_leave_checklist_v2';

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
    const protectNote = document.getElementById('nj-protect-note');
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
        dateLabel.textContent = '육아휴직 시작 예정일';
      } else {
        dateLabel.textContent = '출산 예정일';
      }

      // Eligibility Check
      const meetsWeeks = aww >= cfg.minBaseWeekWage;
      const meetsAlt = state.salary >= cfg.altBaseEarnings;
      if (!meetsWeeks && !meetsAlt) {
        eligibilityAlert.classList.remove('hidden');
        eligibilityAlert.innerHTML = `<strong>수급 자격 주의:</strong> ${state.year}년 기준 최소 <strong>주 ${fmtUSD(cfg.minBaseWeekWage)} 이상 20주 근무</strong> 또는 <strong>연 소득 ${fmtUSD(cfg.altBaseEarnings)} 이상</strong> 요건을 충족해야 해요.`;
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
          ? `육아 본딩(FLI) ${activeFliWeeks}주`
          : `회복 ${activeTdiWeeks}주 + 육아 ${activeFliWeeks}주`;

      resGross.textContent = fmtUSD(grossTotal);
      resBreakdown.textContent =
        state.scenario === 'partner'
          ? `FLI ${activeFliWeeks}주 × ${fmtUSD(weeklyBenefit)}`
          : `TDI ${fmtUSD(tdiTotal)} + FLI ${fmtUSD(fliTotal)}`;

      resNetLabel.textContent = state.withholdTax
        ? '총 실수령 예상 (연방세 10% 공제)'
        : '총 예상 수령액 (공제 미적용)';
      resNet.textContent = fmtUSD(netTotal);

      timelineBadge.textContent = `총 ${totalWeeks}주 유급 휴직`;

      // Render Single Clean Timeline Bar
      const isNarrow = window.innerWidth <= 600;
      payTrack.innerHTML = '';

      if (state.scenario === 'partner') {
        payTrack.appendChild(createSegment('seg-fli', activeFliWeeks, `육아 본딩 ${activeFliWeeks}주`));
        if (protectNote) {
          protectNote.textContent = `고용 보장: NJFLA·FLI 규정에 따라 ${activeFliWeeks}주 동안 복직 권리가 보호돼요.`;
        }
      } else {
        const preWeeks = Math.min(4, activeTdiWeeks);
        const postWeeks = Math.max(0, activeTdiWeeks - preWeeks);

        if (preWeeks > 0) {
          payTrack.appendChild(
            createSegment('seg-tdi-pre', preWeeks, isNarrow ? `전 ${preWeeks}주` : `출산 전 ${preWeeks}주`)
          );
        }
        if (postWeeks > 0) {
          payTrack.appendChild(
            createSegment('seg-tdi-post', postWeeks, isNarrow ? `후 ${postWeeks}주` : `출산 후 ${postWeeks}주`)
          );
        }
        if (activeFliWeeks > 0) {
          payTrack.appendChild(
            createSegment('seg-fli', activeFliWeeks, isNarrow ? `육아 ${activeFliWeeks}주` : `육아 본딩 ${activeFliWeeks}주`)
          );
        }
        if (protectNote) {
          protectNote.textContent = `고용 보장: 회복기(FMLA·TDI)와 육아기(NJFLA·FLI)가 이어져 총 ${totalWeeks}주 복직 권리가 보호돼요.`;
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
