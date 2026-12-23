/* ==========================================================================
   trump-calc.js — Trump Account (§530A) vs 529 Plan Head-to-Head Calculator
   NY/NJ State Tax Deduction, Hybrid Combo Strategy, Dual-Mode SVG Chart & CSV
   ========================================================================== */

(function () {
  'use strict';

  const CURRENT_YEAR = 2026;
  const BASE_ANNUAL_CAP = 5000;
  const BASE_EMPLOYER_CAP = 2500;
  const INFLATION_RATE = 0.025;
  const FEDERAL_PILOT_AMOUNT = 1000;
  const DELL_GRANT_AMOUNT = 250;
  const ROTH_529_LIFETIME_CAP = 35000;

  const STATE_529_RULES = {
    nj_under200: { label: 'NJ (NJBEST ≤$200K)', rate: 0.05525, annualCap: 10000 },
    nj_over200: { label: 'NJ (>$200K · 공제없음)', rate: 0, annualCap: 0 },
    ny_state: { label: 'NY (뉴욕주 529)', rate: 0.06, annualCap: 10000 },
    nyc: { label: 'NYC (뉴욕주+시 529)', rate: 0.095, annualCap: 10000 },
    none: { label: '주 공제 미반영', rate: 0, annualCap: 0 },
  };

  const PURPOSE_META = {
    education: {
      label: '대학 교육비',
      hint: '529는 교육비 전액 비과세, 트럼프 계좌는 10% 페널티 면제 + 수익분 소득세 적용',
    },
    roth: {
      label: 'Roth · 은퇴',
      hint: '트럼프는 만 18~22세 저세율 Roth 전환 유리 · 529는 평생 $35,000까지 Roth 비과세 이전',
    },
    general: {
      label: '자유 용도',
      hint: '비교육 목적 인출 시 두 계좌 모두 수익분 소득세 + 10% 페널티(59.5세 미만), 529 주 절세 환수 반영',
    },
  };

  const state = {
    purpose: 'education', // 'education' | 'roth' | 'general'
    state529: 'nj_under200',
    chartMode: 'compare', // 'compare' | 'breakdown'
    birthYear: 2026,
    startAge: 0,
    federalSeed: true,
    dellGrant: false,
    extraGrant: 0,
    familyContrib: 3000,
    employerEnabled: false,
    employerContrib: 1000,
    annualReturn: 8.0,
    targetAge: 18,
    taxRate: 12,
    inflationAdjust: false,
    indexCap: false,
  };

  let lastSchedule = [];
  let inspectedIdx = null;

  function initTrumpCalc() {
    const { fmtUSD, fmtCompactUSD, syncRangeTrack } = window.ParentingHub;

    const purposeBtns = Array.from(document.querySelectorAll('#ta-purpose-group .seg-btn'));
    const purposeHint = document.getElementById('ta-purpose-hint');
    const state529Select = document.getElementById('ta-529-state');

    const birthSelect = document.getElementById('ta-birth-year');
    const startAgeSelect = document.getElementById('ta-start-age');
    const birthHint = document.getElementById('ta-birth-hint');
    const growthYearsHint = document.getElementById('ta-growth-years-hint');

    const federalSeedChk = document.getElementById('ta-federal-seed');
    const dellGrantChk = document.getElementById('ta-dell-grant');
    const extraGrantInput = document.getElementById('ta-extra-grant');
    const totalSeedPill = document.getElementById('ta-total-seed-pill');

    const familyRange = document.getElementById('ta-family-contrib');
    const familyVal = document.getElementById('ta-family-val');
    const employerToggle = document.getElementById('ta-employer-toggle');
    const employerToggleSub = document.getElementById('ta-employer-toggle-sub');
    const employerPanel = document.getElementById('ta-employer-panel');
    const employerInput = document.getElementById('ta-employer-input');
    const employerRange = document.getElementById('ta-employer-contrib');
    const employerVal = document.getElementById('ta-employer-val');
    const capFamilyBar = document.getElementById('ta-cap-family-bar');
    const capEmployerBar = document.getElementById('ta-cap-employer-bar');
    const capStatus = document.getElementById('ta-cap-status');
    const capRemaining = document.getElementById('ta-cap-remaining');

    const returnRange = document.getElementById('ta-return-rate');
    const returnVal = document.getElementById('ta-return-val');
    const targetAgeSelect = document.getElementById('ta-target-age');
    const taxRateSelect = document.getElementById('ta-tax-rate');
    const inflationToggle = document.getElementById('ta-inflation-toggle');
    const indexCapToggle = document.getElementById('ta-index-cap-toggle');

    const msrTrump = document.getElementById('ta-msr-trump');
    const msr529 = document.getElementById('ta-msr-529');

    // Head-to-head VS Card Elements
    const vsVerdict = document.getElementById('ta-vs-verdict');
    const vsVerdictBadge = document.getElementById('ta-vs-verdict-badge');
    const vsVerdictText = document.getElementById('ta-vs-verdict-text');
    const vsCardTrump = document.getElementById('ta-vs-card-trump');
    const vsCard529 = document.getElementById('ta-vs-card-529');
    const trumpWinTag = document.getElementById('ta-trump-win-tag');
    const plan529WinTag = document.getElementById('ta-529-win-tag');

    const vsTrumpLabel = document.getElementById('ta-vs-trump-label');
    const vsTrumpNet = document.getElementById('ta-vs-trump-net');
    const vsTrumpGross = document.getElementById('ta-vs-trump-gross');
    const vsTrumpBasis = document.getElementById('ta-vs-trump-basis');
    const vsTrumpFree = document.getElementById('ta-vs-trump-free');
    const vsTrumpTax = document.getElementById('ta-vs-trump-tax');

    const vs529Label = document.getElementById('ta-vs-529-label');
    const vs529Net = document.getElementById('ta-vs-529-net');
    const vs529Gross = document.getElementById('ta-vs-529-gross');
    const vs529Basis = document.getElementById('ta-vs-529-basis');
    const vs529Saved = document.getElementById('ta-vs-529-saved');
    const vs529Tax = document.getElementById('ta-vs-529-tax');

    const comboStrip = document.getElementById('ta-combo-strip');
    const comboTitle = document.getElementById('ta-combo-title');
    const comboDesc = document.getElementById('ta-combo-desc');
    const comboVal = document.getElementById('ta-combo-val');
    const comboDiff = document.getElementById('ta-combo-diff');

    // Chart Elements
    const chartTitle = document.getElementById('ta-chart-title');
    const chartNote = document.getElementById('ta-chart-note');
    const chartModeBtns = Array.from(document.querySelectorAll('#ta-chart-mode-group .seg-btn'));
    const chartLegend = document.getElementById('ta-chart-legend');
    const chartSvg = document.getElementById('ta-chart-svg');
    const chartWrap = document.getElementById('ta-chart-wrap');
    const chartTooltip = document.getElementById('ta-chart-tooltip');

    const ciTitle = document.getElementById('ta-ci-title');
    const ciPhase = document.getElementById('ta-ci-phase');
    const ciL1 = document.getElementById('ta-ci-l1');
    const ciV1 = document.getElementById('ta-ci-v1');
    const ciL2 = document.getElementById('ta-ci-l2');
    const ciV2 = document.getElementById('ta-ci-v2');
    const ciL3 = document.getElementById('ta-ci-l3');
    const ciV3 = document.getElementById('ta-ci-v3');
    const ciL4 = document.getElementById('ta-ci-l4');
    const ciV4 = document.getElementById('ta-ci-v4');

    const taxHeading = document.getElementById('ta-tax-heading');
    const basisBarFree = document.getElementById('ta-basis-bar-free');
    const basisBarTaxable = document.getElementById('ta-basis-bar-taxable');
    const basisFreeText = document.getElementById('ta-basis-free-text');
    const basisTaxableText = document.getElementById('ta-basis-taxable-text');
    const taxScenariosEl = document.getElementById('ta-tax-scenarios');

    const toggleTableBtn = document.getElementById('ta-toggle-table');
    const tableContainer = document.getElementById('ta-table-container');
    const scheduleTbody = document.getElementById('ta-schedule-tbody');
    const exportCsvBtn = document.getElementById('ta-export-csv');

    if (!birthSelect) return;

    function getEffectiveEmployer() {
      return state.employerEnabled ? state.employerContrib : 0;
    }

    // Populate Birth Year options (2028 down to 2010)
    for (let y = 2028; y >= 2010; y--) {
      const opt = document.createElement('option');
      opt.value = String(y);
      const badge = y >= 2025 && y <= 2028 ? ' ($1,000 대상)' : y >= 2016 ? ' (델 $250 확인)' : '';
      opt.textContent = `${y}년생${badge}`;
      if (y === state.birthYear) opt.selected = true;
      birthSelect.appendChild(opt);
    }

    // Populate Start Age options (0 to 17)
    for (let a = 0; a <= 17; a++) {
      const opt = document.createElement('option');
      opt.value = String(a);
      opt.textContent = `만 ${a}세`;
      if (a === state.startAge) opt.selected = true;
      startAgeSelect.appendChild(opt);
    }

    // Evaluate after-tax net outcomes for a given schedule row (and age-18 reference row)
    function evalOutcomes(row, row18) {
      const deflate = (val) => (state.inflationAdjust ? val / row.deflator : val);
      const deflate18 = (val) => (state.inflationAdjust ? val / row18.deflator : val);

      const tBal = deflate(row.balance);
      const tBasis = deflate(row.cumFamilyBasis);
      const tPreTax = deflate(row.cumPreTax);
      const tTaxable = Math.max(0, tBal - tBasis);
      const tFreeBal = deflate(row.freeOnlyBalance);

      const pBal = deflate(row.bal529);
      const pBasis = deflate(row.cumFamilyBasis);
      const pEarn = Math.max(0, pBal - pBasis);
      const pTaxSaved = deflate(row.cum529TaxSaved);

      const rate = state.taxRate / 100;
      const isRetire = row.age >= 60;
      const collegeEffRate = Math.min(rate, 0.06);

      // Reference age-18 values for college Roth conversion strategy
      const tBal18 = deflate18(row18.balance);
      const tBasis18 = deflate18(row18.cumFamilyBasis);
      const tTaxable18 = Math.max(0, tBal18 - tBasis18);
      const tFree18 = deflate18(row18.freeOnlyBalance);
      const post18Factor = row.age > 18 && tBal18 > 0 ? tBal / tBal18 : 1;
      const post18FreeFactor = row.age > 18 && tFree18 > 0 ? tFreeBal / tFree18 : 1;

      let tTax = 0;
      let tNet = tBal;
      let pTax = 0;
      let pNet = pBal;
      let pSavedUsed = pTaxSaved;
      let comboNet = 0;

      if (state.purpose === 'education') {
        // Trump: 0% penalty, ordinary income tax on taxable portion
        tTax = tTaxable * rate;
        tNet = tBal - tTax;

        // 529: 100% tax-free + state deduction savings
        pTax = 0;
        pNet = pBal + pTaxSaved;

        // Combo: Free Trump seed/match (education withdrawal) + Family 529 (tax-free + state savings)
        comboNet = tFreeBal * (1 - rate) + pNet;
      } else if (state.purpose === 'roth') {
        // Trump: College Roth conversion at low student tax rate (or penalty-free at 60+)
        if (row.age >= 18) {
          tTax = tTaxable18 * collegeEffRate * post18Factor;
          tNet = Math.max(0, tBal - tTax);
        } else {
          tTax = tTaxable * collegeEffRate;
          tNet = Math.max(0, tBal - tTax);
        }

        // 529: Up to $35K tax-free Roth IRA rollover; excess non-education earnings face tax + 10%
        const rothCapAdj = state.inflationAdjust ? ROTH_529_LIFETIME_CAP / row.deflator : ROTH_529_LIFETIME_CAP;
        const excessRatio = pBal > rothCapAdj ? (pBal - rothCapAdj) / pBal : 0;
        const excessEarn = pEarn * excessRatio;
        pTax = excessEarn * (rate + 0.1);
        pNet = pBal - pTax + pTaxSaved;

        // Combo: Free Trump seed/match converted to Roth + Family 529 (with $35k Roth rule)
        const freeRothTax = row.age >= 18 ? tFree18 * collegeEffRate * post18FreeFactor : tFreeBal * collegeEffRate;
        comboNet = Math.max(0, tFreeBal - freeRothTax) + pNet;
      } else {
        // General non-education withdrawal
        const penRate = isRetire ? 0 : 0.1;
        tTax = tTaxable * (rate + penRate);
        tNet = tBal - tTax;

        // 529 non-qualified: earnings taxed + 10% penalty; state tax deduction subject to recapture ($0 credit)
        pTax = pEarn * (rate + 0.1);
        pSavedUsed = 0;
        pNet = pBal - pTax;

        // Combo: Free Trump seed/match + Family 529 non-qualified
        comboNet = tFreeBal * (1 - rate - penRate) + pNet;
      }

      return {
        tBal,
        tBasis,
        tPreTax,
        tTaxable,
        tTax,
        tNet,
        pBal,
        pBasis,
        pEarn,
        pTaxSaved: pSavedUsed,
        pTax,
        pNet,
        comboNet,
        tFreeBal,
      };
    }

    function computeSchedule() {
      const annualRate = state.annualReturn / 100;
      const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;
      const stateRule = STATE_529_RULES[state.state529] || STATE_529_RULES.none;

      const initialSeed =
        (state.federalSeed ? FEDERAL_PILOT_AMOUNT : 0) +
        (state.dellGrant ? DELL_GRANT_AMOUNT : 0) +
        Math.max(0, state.extraGrant);

      const rows = [];
      let balance = initialSeed;
      let freeOnlyBalance = initialSeed; // Combo track: Trump Account with ONLY free seed + employer match
      let bal529 = 0;
      let cumFamilyBasis = 0;
      let cumPreTax = initialSeed;
      let cum529TaxSaved = 0;

      rows.push({
        age: state.startAge,
        year: state.birthYear + state.startAge,
        yearsElapsed: 0,
        deflator: 1,
        annualFamily: 0,
        annualPreTax: initialSeed,
        cumFamilyBasis,
        cumPreTax,
        cumEarnings: 0,
        balance,
        freeOnlyBalance,
        bal529,
        cum529TaxSaved,
        dFamilyBasis: cumFamilyBasis,
        dPreTax: cumPreTax,
        dEarnings: 0,
        dBalance: balance,
      });

      const endAge = Math.max(state.targetAge, 18);

      for (let age = state.startAge; age < endAge; age++) {
        const calYear = state.birthYear + age;
        const isGrowthPeriod = age < 18;

        let yearFamily = 0;
        let yearEmployer = 0;

        if (isGrowthPeriod) {
          let scale = 1;
          if (state.indexCap && calYear >= 2028) {
            scale = Math.pow(1 + INFLATION_RATE, calYear - 2027);
          }
          const roundStep = (v) => (scale === 1 ? v : Math.round((v * scale) / 50) * 50);
          yearFamily = roundStep(state.familyContrib);
          yearEmployer = roundStep(getEffectiveEmployer());
        }

        const monthlyTrump = (yearFamily + yearEmployer) / 12;
        const monthlyFree = yearEmployer / 12;
        const monthly529 = yearFamily / 12;

        for (let m = 0; m < 12; m++) {
          balance = (balance + monthlyTrump) * (1 + monthlyRate);
          freeOnlyBalance = (freeOnlyBalance + monthlyFree) * (1 + monthlyRate);
          bal529 = (bal529 + monthly529) * (1 + monthlyRate);
        }

        if (isGrowthPeriod && stateRule.rate > 0) {
          const deductible = Math.min(yearFamily, stateRule.annualCap);
          cum529TaxSaved += deductible * stateRule.rate;
        }

        cumFamilyBasis += yearFamily;
        cumPreTax += yearEmployer;
        const cumEarnings = Math.max(0, balance - cumFamilyBasis - cumPreTax);
        const nextAge = age + 1;
        const yearsElapsed = nextAge - state.startAge;
        const deflator = Math.pow(1 + INFLATION_RATE, yearsElapsed);

        rows.push({
          age: nextAge,
          year: state.birthYear + nextAge,
          yearsElapsed,
          deflator,
          annualFamily: yearFamily,
          annualPreTax: yearEmployer,
          cumFamilyBasis,
          cumPreTax,
          cumEarnings,
          balance,
          freeOnlyBalance,
          bal529,
          cum529TaxSaved,
          dFamilyBasis: cumFamilyBasis / deflator,
          dPreTax: cumPreTax / deflator,
          dEarnings: cumEarnings / deflator,
          dBalance: balance / deflator,
        });
      }

      return rows;
    }

    function pickVal(row, nominalKey, realKey) {
      return state.inflationAdjust ? row[realKey] : row[nominalKey];
    }

    function updateInspector(row, row18) {
      if (!row || !ciTitle) return;
      const out = evalOutcomes(row, row18);

      ciTitle.textContent = `만 ${row.age}세 (${row.year}년)${state.inflationAdjust ? ' · 실질' : ''}`;

      if (state.chartMode === 'compare') {
        ciPhase.textContent = PURPOSE_META[state.purpose].label;
        ciL1.textContent = '트럼프 세후';
        ciV1.textContent = fmtCompactUSD(out.tNet);
        ciL2.textContent = '529 세후';
        ciV2.textContent = fmtCompactUSD(out.pNet);
        const diff = out.pNet - out.tNet;
        ciL3.textContent = diff >= 0 ? '529 우세' : '트럼프 우세';
        ciV3.textContent = `+${fmtCompactUSD(Math.abs(diff))}`;
        ciL4.textContent = '하이브리드';
        ciV4.textContent = fmtUSD(out.comboNet);
      } else {
        const b = pickVal(row, 'cumFamilyBasis', 'dFamilyBasis');
        const p = pickVal(row, 'cumPreTax', 'dPreTax');
        const g = pickVal(row, 'cumEarnings', 'dEarnings');
        const tot = pickVal(row, 'balance', 'dBalance');

        ciPhase.textContent = row.age >= 18 ? '전통 IRA' : '성장 기간';
        ciL1.textContent = '가족 원금';
        ciV1.textContent = fmtCompactUSD(b);
        ciL2.textContent = '시드·매칭';
        ciV2.textContent = fmtCompactUSD(p);
        ciL3.textContent = '운용 수익';
        ciV3.textContent = fmtCompactUSD(g);
        ciL4.textContent = '총 잔액';
        ciV4.textContent = fmtUSD(tot);
      }
    }

    function updateAll() {
      const totalSeed =
        (state.federalSeed ? FEDERAL_PILOT_AMOUNT : 0) +
        (state.dellGrant ? DELL_GRANT_AMOUNT : 0) +
        Math.max(0, state.extraGrant);
      totalSeedPill.textContent = fmtUSD(totalSeed);

      if (purposeHint) {
        purposeHint.textContent = PURPOSE_META[state.purpose].hint;
      }

      const isPilotEligibleYear = state.birthYear >= 2025 && state.birthYear <= 2028;
      if (isPilotEligibleYear) {
        birthHint.textContent = '2025–2028생: $1,000 시드 대상';
      } else if (state.birthYear >= 2016) {
        birthHint.textContent = '2025 이전생 · 델 $250 확인';
      } else {
        birthHint.textContent = '연 $5,000 적립·과세이연 가능';
      }

      const contribYears = Math.max(0, 18 - state.startAge);
      growthYearsHint.textContent = `만 18세까지 ${contribYears}년 적립`;

      const activeEmployer = getEffectiveEmployer();

      familyVal.textContent = `${fmtUSD(state.familyContrib)} / 년`;
      employerVal.textContent = `${fmtUSD(activeEmployer)} / 년`;
      returnVal.textContent = `${state.annualReturn.toFixed(1)}%`;

      if (employerPanel) {
        employerPanel.classList.toggle('hidden', !state.employerEnabled);
      }
      if (employerToggleSub) {
        employerToggleSub.textContent = state.employerEnabled
          ? `연간 ${fmtUSD(activeEmployer)} 비과세 매칭 적용 중`
          : '제공하지 않는 직장이 많아 기본 $0으로 설정돼 있어요.';
      }

      syncRangeTrack(familyRange);
      syncRangeTrack(employerRange);
      syncRangeTrack(returnRange);

      const combined = state.familyContrib + activeEmployer;
      capFamilyBar.style.width = `${(state.familyContrib / BASE_ANNUAL_CAP) * 100}%`;
      capEmployerBar.style.width = `${(activeEmployer / BASE_ANNUAL_CAP) * 100}%`;
      capStatus.textContent =
        activeEmployer > 0
          ? `가족 ${fmtUSD(state.familyContrib)} + 고용주 ${fmtUSD(activeEmployer)} / $5,000`
          : `트럼프 한도 ${fmtUSD(state.familyContrib)} / $5,000`;
      capRemaining.textContent =
        combined >= BASE_ANNUAL_CAP ? '트럼프 한도 100% · 529는 무제한' : `잔여 ${fmtUSD(BASE_ANNUAL_CAP - combined)} · 529는 무제한`;

      document.querySelectorAll('.preset-chips[data-target="family"] .chip-btn').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.val) === state.familyContrib);
      });
      document.querySelectorAll('.preset-chips[data-target="employer"] .chip-btn').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.val) === state.employerContrib);
      });
      document.querySelectorAll('.preset-chips[data-target="return"] .chip-btn').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.val) === state.annualReturn);
      });

      const fullSchedule = computeSchedule();
      const chartRows = fullSchedule.filter((r) => r.age <= state.targetAge);
      lastSchedule = chartRows;
      inspectedIdx = chartRows.length - 1;

      const row18 = fullSchedule.find((r) => r.age === 18) || fullSchedule[fullSchedule.length - 1];
      const rowTarget = chartRows[chartRows.length - 1];
      const out = evalOutcomes(rowTarget, row18);

      // Update mobile sticky live summary bar
      if (msrTrump) msrTrump.textContent = fmtCompactUSD(out.tNet);
      if (msr529) msr529.textContent = fmtCompactUSD(out.pNet);

      // Update Head-to-Head Comparison Card
      const modeSuffix = state.inflationAdjust ? ' (실질)' : '';
      const purposeLabel = PURPOSE_META[state.purpose].label;
      const diff = out.pNet - out.tNet;
      const absDiff = Math.abs(diff);

      if (absDiff < 50) {
        vsVerdict.className = 'vs-verdict vs-verdict-tie';
        vsVerdictBadge.textContent = '비슷함';
        vsVerdictText.textContent = `${purposeLabel} 기준 · 두 계좌의 세후 결과가 거의 비슷해요`;
        vsCardTrump.classList.remove('is-winner');
        vsCard529.classList.remove('is-winner');
        trumpWinTag.classList.add('hidden');
        plan529WinTag.classList.add('hidden');
      } else if (diff > 0) {
        vsVerdict.className = 'vs-verdict vs-verdict-529';
        vsVerdictBadge.textContent = '529 우세';
        vsVerdictText.textContent = `${purposeLabel} 기준 · 529 플랜이 약 ${fmtUSD(absDiff)} 더 유리해요`;
        vsCardTrump.classList.remove('is-winner');
        vsCard529.classList.add('is-winner');
        trumpWinTag.classList.add('hidden');
        plan529WinTag.classList.remove('hidden');
      } else {
        vsVerdict.className = 'vs-verdict vs-verdict-trump';
        vsVerdictBadge.textContent = '트럼프 우세';
        vsVerdictText.textContent = `${purposeLabel} 기준 · 트럼프 어카운트가 약 ${fmtUSD(absDiff)} 더 유리해요`;
        vsCardTrump.classList.add('is-winner');
        vsCard529.classList.remove('is-winner');
        trumpWinTag.classList.remove('hidden');
        plan529WinTag.classList.add('hidden');
      }

      vsTrumpLabel.textContent = `만 ${state.targetAge}세 세후 실수령${modeSuffix}`;
      vsTrumpNet.textContent = fmtUSD(out.tNet);
      vsTrumpGross.textContent = fmtUSD(out.tBal);
      vsTrumpBasis.textContent = fmtUSD(out.tBasis);
      vsTrumpFree.textContent = fmtUSD(out.tPreTax);
      vsTrumpTax.textContent = out.tTax > 0 ? `-${fmtUSD(out.tTax)}` : '$0';
      vsTrumpTax.classList.toggle('text-red', out.tTax > 0);

      vs529Label.textContent = `만 ${state.targetAge}세 세후 실수령${modeSuffix}`;
      vs529Net.textContent = fmtUSD(out.pNet);
      vs529Gross.textContent = fmtUSD(out.pBal);
      vs529Basis.textContent = fmtUSD(out.pBasis);
      vs529Saved.textContent =
        state.purpose === 'general' && rowTarget.cum529TaxSaved > 0
          ? '$0 (비교육 환수)'
          : out.pTaxSaved > 0
            ? `+${fmtUSD(out.pTaxSaved)}`
            : '$0';
      vs529Saved.classList.toggle('text-blue', out.pTaxSaved > 0);
      vs529Tax.textContent =
        out.pTax > 0 ? `-${fmtUSD(out.pTax)}` : out.pBal > 0 ? '$0 (비과세)' : '$0';
      vs529Tax.classList.toggle('text-red', out.pTax > 0);
      vs529Tax.classList.toggle('text-accent', out.pTax === 0 && out.pBal > 0);

      // Smart Hybrid Combo Strip (show when there's free seed/employer money AND family money!)
      const hasFreeMoney = totalSeed > 0 || activeEmployer > 0;
      const bestSingle = Math.max(out.tNet, out.pNet);
      const comboBonus = out.comboNet - bestSingle;

      if (hasFreeMoney && state.familyContrib > 0 && comboBonus > 50) {
        comboStrip.classList.remove('hidden');
        const freeLabel =
          activeEmployer > 0
            ? `무료 시드·고용주 매칭`
            : `무료 시드(${fmtUSD(totalSeed)})`;
        comboTitle.textContent = `트럼프 ${freeLabel}만 챙기고 내 돈(${fmtUSD(state.familyContrib)}/년)은 529에 넣으면?`;
        comboDesc.textContent = `${purposeLabel} 기준 · 두 계좌 장점만 합친 세후 총합`;
        comboVal.textContent = fmtUSD(out.comboNet);
        comboDiff.textContent = `단독 투자보다 +${fmtUSD(comboBonus)} 더 유리`;
      } else {
        comboStrip.classList.add('hidden');
      }

      // Update Chart Header & Legend based on mode
      const isMobile = window.innerWidth <= 768;
      if (state.chartMode === 'compare') {
        chartTitle.textContent = `연령별 세후 자산 비교 (${purposeLabel})`;
        chartNote.textContent = isMobile
          ? '그래프를 터치하거나 좌우로 밀어 연령별 두 계좌 차이를 확인하세요.'
          : '트럼프 어카운트 세후 가치와 529 플랜 세후(+주 절세) 가치를 연령별로 비교합니다.';
        chartLegend.innerHTML = `
          <span><i class="dot dot-trump-line"></i>트럼프 어카운트 (세후)</span>
          <span><i class="dot dot-529-line"></i>529 플랜 (세후+절세)</span>
        `;
      } else {
        chartTitle.textContent = '트럼프 어카운트 자산 구성 상세';
        chartNote.textContent = isMobile
          ? '그래프를 터치하거나 좌우로 밀어 원금·지원금·수익 구성을 확인하세요.'
          : '가족 원금(비과세 Basis), 시드·매칭, 복리 운용 수익의 누적 구성을 보여줍니다.';
        chartLegend.innerHTML = `
          <span><i class="dot dot-basis"></i>가족 원금</span>
          <span><i class="dot dot-pretax"></i>시드·매칭</span>
          <span><i class="dot dot-gain"></i>운용 수익</span>
        `;
      }

      updateInspector(rowTarget, row18);
      renderChart(chartRows, row18);
      renderTaxScenarios(row18, rowTarget);
      renderScheduleTable(chartRows, row18);
    }

    function renderChart(rows, row18) {
      const isCompact = window.innerWidth <= 680;
      const W = isCompact ? 420 : 720;
      const H = isCompact ? 245 : 310;
      const pad = isCompact
        ? { top: 26, right: 14, bottom: 32, left: 54 }
        : { top: 22, right: 20, bottom: 38, left: 66 };
      const plotW = W - pad.left - pad.right;
      const plotH = H - pad.top - pad.bottom;
      const fontSizeAxis = isCompact ? 12 : 11.5;

      chartSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);

      const xForIndex = (i) =>
        rows.length <= 1 ? pad.left : pad.left + (i / (rows.length - 1)) * plotW;

      const baseY = pad.top + plotH;

      // Evaluate values based on chartMode
      const evalList = rows.map((r) => evalOutcomes(r, row18));
      let maxVal = 1000;
      if (state.chartMode === 'compare') {
        maxVal = Math.max(1000, ...evalList.map((o) => Math.max(o.tNet, o.pNet)));
      } else {
        maxVal = Math.max(1000, ...rows.map((r) => pickVal(r, 'balance', 'dBalance')));
      }
      const niceMax = niceCeiling(maxVal);
      const yForVal = (v) => pad.top + plotH - (v / niceMax) * plotH;

      const tickCount = isCompact ? 3 : 4;
      let gridSvg = '';
      for (let t = 0; t <= tickCount; t++) {
        const val = (niceMax * t) / tickCount;
        const y = yForVal(val);
        gridSvg += `
          <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}"
                stroke="#E5E8EB" stroke-dasharray="${t === 0 ? '' : '3 3'}" stroke-width="1" />
          <text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end"
                fill="#8B95A1" font-size="${fontSizeAxis}" font-family="Pretendard Variable, Pretendard, sans-serif">${fmtCompactUSD(val)}</text>
        `;
      }

      const maxXTicks = isCompact ? 5 : 8;
      const step = Math.max(1, Math.ceil((rows.length - 1) / maxXTicks));
      let xTicksSvg = '';
      rows.forEach((r, i) => {
        if (i === 0 || i === rows.length - 1 || i % step === 0) {
          if (i !== rows.length - 1 && rows.length - 1 - i < step * 0.55) return;
          const x = xForIndex(i);
          xTicksSvg += `
            <text x="${x.toFixed(1)}" y="${H - 10}" text-anchor="middle"
                  fill="#8B95A1" font-size="${fontSizeAxis}" font-family="Pretendard Variable, Pretendard, sans-serif">${r.age}세</text>
          `;
        }
      });

      let age18MarkerSvg = '';
      const idx18 = rows.findIndex((r) => r.age === 18);
      if (idx18 > 0 && idx18 < rows.length - 1) {
        const x18 = xForIndex(idx18);
        const pillW = isCompact ? 76 : 88;
        const halfPill = pillW / 2;
        const pillX = Math.max(pad.left + halfPill, Math.min(W - pad.right - halfPill, x18));
        age18MarkerSvg = `
          <line x1="${x18.toFixed(1)}" y1="${pad.top}" x2="${x18.toFixed(1)}" y2="${baseY}"
                stroke="#0DA678" stroke-width="1.4" stroke-dasharray="4 4" />
          <rect x="${(pillX - halfPill).toFixed(1)}" y="${pad.top - 18}" width="${pillW}" height="20" rx="10" fill="#0DA678" />
          <text x="${pillX.toFixed(1)}" y="${pad.top - 4}" text-anchor="middle"
                fill="#FFFFFF" font-size="10.5" font-weight="700" font-family="Pretendard Variable, Pretendard, sans-serif">만 18세 전환</text>
        `;
      }

      const buildAreaPath = (topPts, bottomPts) => {
        const topStr = topPts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
        const botStr = bottomPts
          .slice()
          .reverse()
          .map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`)
          .join(' ');
        return `${topStr} ${botStr} Z`;
      };

      let seriesSvg = '';
      let ptsPrimary = [];
      let ptsSecondary = [];

      if (state.chartMode === 'compare') {
        const ptsTrump = evalList.map((o, i) => [xForIndex(i), yForVal(o.tNet)]);
        const pts529 = evalList.map((o, i) => [xForIndex(i), yForVal(o.pNet)]);
        const flatBottom = rows.map((_, i) => [xForIndex(i), baseY]);

        const areaTrump = buildAreaPath(ptsTrump, flatBottom);
        const area529 = buildAreaPath(pts529, flatBottom);
        const lineTrump = ptsTrump.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
        const line529 = pts529.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

        ptsPrimary = ptsTrump;
        ptsSecondary = pts529;

        seriesSvg = `
          <defs>
            <linearGradient id="grad-cmp-trump" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0DA678" stop-opacity="0.18" />
              <stop offset="100%" stop-color="#0DA678" stop-opacity="0.01" />
            </linearGradient>
            <linearGradient id="grad-cmp-529" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2E7CF6" stop-opacity="0.18" />
              <stop offset="100%" stop-color="#2E7CF6" stop-opacity="0.01" />
            </linearGradient>
          </defs>
          ${gridSvg}
          <path d="${area529}" fill="url(#grad-cmp-529)" />
          <path d="${areaTrump}" fill="url(#grad-cmp-trump)" />
          <path d="${line529}" fill="none" stroke="#2E7CF6" stroke-width="2.6" stroke-linejoin="round" />
          <path d="${lineTrump}" fill="none" stroke="#0DA678" stroke-width="2.6" stroke-linejoin="round" />
          ${age18MarkerSvg}
          ${xTicksSvg}
          <g id="ta-hover-group" style="display:none;">
            <line id="ta-hover-line" x1="0" y1="${pad.top}" x2="0" y2="${baseY}" stroke="#191F28" stroke-width="1.2" stroke-dasharray="3 3" />
            <circle id="ta-hover-dot-2" cx="0" cy="0" r="${isCompact ? 5.5 : 5}" fill="#2E7CF6" stroke="#FFFFFF" stroke-width="2.3" />
            <circle id="ta-hover-dot" cx="0" cy="0" r="${isCompact ? 5.5 : 5}" fill="#0DA678" stroke="#FFFFFF" stroke-width="2.3" />
          </g>
        `;
      } else {
        const ptsBasis = [];
        const ptsPreTax = [];
        const ptsTotal = [];
        rows.forEach((r, i) => {
          const x = xForIndex(i);
          const b = pickVal(r, 'cumFamilyBasis', 'dFamilyBasis');
          const p = pickVal(r, 'cumPreTax', 'dPreTax');
          const tot = pickVal(r, 'balance', 'dBalance');
          ptsBasis.push([x, yForVal(b)]);
          ptsPreTax.push([x, yForVal(b + p)]);
          ptsTotal.push([x, yForVal(tot)]);
        });

        const flatBottom = rows.map((_, i) => [xForIndex(i), baseY]);
        const pathBasis = buildAreaPath(ptsBasis, flatBottom);
        const pathPreTax = buildAreaPath(ptsPreTax, ptsBasis);
        const pathEarnings = buildAreaPath(ptsTotal, ptsPreTax);
        const lineTotal = ptsTotal.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
        ptsPrimary = ptsTotal;

        seriesSvg = `
          <defs>
            <linearGradient id="grad-gain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#00B274" stop-opacity="0.32" />
              <stop offset="100%" stop-color="#00B274" stop-opacity="0.06" />
            </linearGradient>
            <linearGradient id="grad-pretax" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#6B5CE7" stop-opacity="0.55" />
              <stop offset="100%" stop-color="#6B5CE7" stop-opacity="0.25" />
            </linearGradient>
            <linearGradient id="grad-basis" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2E7CF6" stop-opacity="0.45" />
              <stop offset="100%" stop-color="#2E7CF6" stop-opacity="0.16" />
            </linearGradient>
          </defs>
          ${gridSvg}
          <path d="${pathEarnings}" fill="url(#grad-gain)" />
          <path d="${pathPreTax}" fill="url(#grad-pretax)" />
          <path d="${pathBasis}" fill="url(#grad-basis)" />
          <path d="${lineTotal}" fill="none" stroke="#191F28" stroke-width="2.4" stroke-linejoin="round" />
          ${age18MarkerSvg}
          ${xTicksSvg}
          <g id="ta-hover-group" style="display:none;">
            <line id="ta-hover-line" x1="0" y1="${pad.top}" x2="0" y2="${baseY}" stroke="#191F28" stroke-width="1.3" stroke-dasharray="3 3" />
            <circle id="ta-hover-dot" cx="0" cy="0" r="${isCompact ? 6 : 5}" fill="#0DA678" stroke="#FFFFFF" stroke-width="2.5" />
          </g>
        `;
      }

      chartSvg.innerHTML = `
        ${seriesSvg}
        <rect id="ta-hover-zone" x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair;" />
      `;

      const hoverZone = chartSvg.querySelector('#ta-hover-zone');
      const hoverGroup = chartSvg.querySelector('#ta-hover-group');
      const hoverLine = chartSvg.querySelector('#ta-hover-line');
      const hoverDot = chartSvg.querySelector('#ta-hover-dot');
      const hoverDot2 = chartSvg.querySelector('#ta-hover-dot-2');

      function highlightIndex(idx, clientX) {
        const row = rows[idx];
        if (!row) return;
        inspectedIdx = idx;

        const pt = ptsPrimary[idx];
        hoverGroup.style.display = '';
        hoverLine.setAttribute('x1', pt[0].toFixed(1));
        hoverLine.setAttribute('x2', pt[0].toFixed(1));
        hoverDot.setAttribute('cx', pt[0].toFixed(1));
        hoverDot.setAttribute('cy', pt[1].toFixed(1));

        if (hoverDot2 && ptsSecondary[idx]) {
          hoverDot2.setAttribute('cx', ptsSecondary[idx][0].toFixed(1));
          hoverDot2.setAttribute('cy', ptsSecondary[idx][1].toFixed(1));
        }

        updateInspector(row, row18);

        if (window.innerWidth > 768 && typeof clientX === 'number') {
          chartTooltip.classList.remove('hidden');

          if (state.chartMode === 'compare') {
            const out = evalList[idx];
            const diff = out.pNet - out.tNet;
            const winText = diff >= 0 ? `529 +${fmtUSD(diff)}` : `트럼프 +${fmtUSD(-diff)}`;
            chartTooltip.innerHTML = `
              <div class="tt-title">
                <span>만 ${row.age}세 (${row.year}년)</span>
                <span>${PURPOSE_META[state.purpose].label}</span>
              </div>
              <div class="tt-row"><span>트럼프 (세후)</span><span>${fmtUSD(out.tNet)}</span></div>
              <div class="tt-row"><span>529 플랜 (세후+절세)</span><span>${fmtUSD(out.pNet)}</span></div>
              <div class="tt-row"><span>우세 차이</span><span>${winText}</span></div>
              <div class="tt-row tt-total"><span>하이브리드 조합</span><span>${fmtUSD(out.comboNet)}</span></div>
            `;
          } else {
            const b = pickVal(row, 'cumFamilyBasis', 'dFamilyBasis');
            const p = pickVal(row, 'cumPreTax', 'dPreTax');
            const g = pickVal(row, 'cumEarnings', 'dEarnings');
            const tot = pickVal(row, 'balance', 'dBalance');
            chartTooltip.innerHTML = `
              <div class="tt-title">
                <span>만 ${row.age}세 (${row.year}년)</span>
                <span>${row.age >= 18 ? '전통 IRA' : '성장 기간'}</span>
              </div>
              <div class="tt-row"><span>가족 원금 (비과세)</span><span>${fmtUSD(b)}</span></div>
              <div class="tt-row"><span>시드·고용주 (과세이연)</span><span>${fmtUSD(p)}</span></div>
              <div class="tt-row"><span>복리 운용 수익</span><span>${fmtUSD(g)}</span></div>
              <div class="tt-row tt-total"><span>총 잔액${state.inflationAdjust ? ' (실질)' : ''}</span><span>${fmtUSD(tot)}</span></div>
            `;
          }

          const wrapRect = chartWrap.getBoundingClientRect();
          const relX = clientX - wrapRect.left;
          const tipW = chartTooltip.offsetWidth || 220;
          const left = relX + 16 + tipW > wrapRect.width ? Math.max(8, relX - tipW - 16) : relX + 16;
          chartTooltip.style.left = `${left}px`;
          chartTooltip.style.top = '12px';
        }
      }

      function showHoverAtClientX(clientX) {
        const rect = chartSvg.getBoundingClientRect();
        if (!rect.width) return;
        const svgX = ((clientX - rect.left) / rect.width) * W;
        const ratio = Math.max(0, Math.min(1, (svgX - pad.left) / plotW));
        const idx = Math.round(ratio * (rows.length - 1));
        highlightIndex(idx, clientX);
      }

      if (window.innerWidth <= 768) {
        const defaultIdx = Math.min(rows.length - 1, Math.max(0, inspectedIdx ?? rows.length - 1));
        highlightIndex(defaultIdx);
      }

      hoverZone.addEventListener('mousemove', (e) => showHoverAtClientX(e.clientX));
      hoverZone.addEventListener('click', (e) => showHoverAtClientX(e.clientX));
      hoverZone.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches && e.touches[0]) showHoverAtClientX(e.touches[0].clientX);
        },
        { passive: true }
      );
      hoverZone.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches && e.touches[0]) showHoverAtClientX(e.touches[0].clientX);
        },
        { passive: true }
      );
      hoverZone.addEventListener('mouseleave', () => {
        if (window.innerWidth > 768) {
          hoverGroup.style.display = 'none';
          chartTooltip.classList.add('hidden');
        }
      });
    }

    function renderTaxScenarios(row18, rowTarget) {
      const bal = pickVal(rowTarget, 'balance', 'dBalance');
      const basis = pickVal(rowTarget, 'cumFamilyBasis', 'dFamilyBasis');
      const taxable = Math.max(0, bal - basis);
      const rate = state.taxRate / 100;

      const freePct = bal > 0 ? (basis / bal) * 100 : 0;
      const taxPct = bal > 0 ? 100 - freePct : 0;

      taxHeading.textContent = `트럼프 계좌 · 만 ${state.targetAge}세 세금 구조 & 인출 전략`;
      basisBarFree.style.width = `${freePct.toFixed(1)}%`;
      basisBarTaxable.style.width = `${taxPct.toFixed(1)}%`;
      basisFreeText.textContent = `비과세 원금(Basis): ${fmtUSD(basis)} (${freePct.toFixed(0)}%)`;
      basisTaxableText.textContent = `과세 대상(지원+수익): ${fmtUSD(taxable)} (${taxPct.toFixed(0)}%)`;

      const eduTax = taxable * rate;
      const eduNet = bal - eduTax;

      const homePenaltyWaived = Math.min(10000, taxable);
      const homeExcessTaxable = Math.max(0, taxable - homePenaltyWaived);
      const homeFullPenalty = state.targetAge >= 60 ? 0 : homeExcessTaxable * 0.1;
      const homeFullNet = bal - taxable * rate - homeFullPenalty;

      const bal18 = pickVal(row18, 'balance', 'dBalance');
      const basis18 = pickVal(row18, 'cumFamilyBasis', 'dFamilyBasis');
      const taxable18 = Math.max(0, bal18 - basis18);
      const collegeEffRate = Math.min(rate, 0.06);
      const rothConvTaxAt18 = taxable18 * collegeEffRate;
      const post18GrowthFactor = bal18 > 0 ? bal / bal18 : 1;
      const rothTaxFreeAtTarget = Math.max(0, bal - rothConvTaxAt18 * post18GrowthFactor);

      const isRetirementAge = state.targetAge >= 60;
      const earlyPenalty = isRetirementAge ? 0 : taxable * 0.1;
      const generalNet = bal - taxable * rate - earlyPenalty;

      taxScenariosEl.innerHTML = `
        <div class="tax-scenario-box recommended">
          <div class="ts-head">
            <strong>① 만 18~22세 Roth IRA 전환</strong>
            <span class="ts-badge">절세 추천</span>
          </div>
          <div class="ts-net">${fmtUSD(rothTaxFreeAtTarget)}</div>
          <div class="ts-meta">
            대학생 저소득 구간(예: 실효 ${(collegeEffRate * 100).toFixed(0)}%)에 만 18세 과세분(${fmtUSD(taxable18)})을
            4년 분할 전환(세금 약 ${fmtUSD(rothConvTaxAt18)}) 후 평생 비과세 성장
          </div>
        </div>

        <div class="tax-scenario-box">
          <div class="ts-head">
            <strong>② 대학 등록금 인출</strong>
            <span class="ts-badge">페널티 면제</span>
          </div>
          <div class="ts-net">${fmtUSD(eduNet)}</div>
          <div class="ts-meta">
            적격 교육비 사용 시 10% 페널티 $0 · 과세 대상분(${fmtUSD(taxable)})에 자녀 세율 ${state.taxRate}% 적용
            (세금 약 ${fmtUSD(eduTax)})
          </div>
        </div>

        <div class="tax-scenario-box">
          <div class="ts-head">
            <strong>③ 첫 주택 구매 활용</strong>
            <span class="ts-badge">$10K 면제</span>
          </div>
          <div class="ts-net">${fmtUSD(homeFullNet)}</div>
          <div class="ts-meta">
            과세분 중 평생 $10,000 페널티 면제 · <strong>추천:</strong> 원금(Basis)과 $10K 면제분 중심으로만 인출하고 나머지는 유지
          </div>
        </div>

        <div class="tax-scenario-box">
          <div class="ts-head">
            <strong>${isRetirementAge ? '④ 은퇴 인출 (59.5세+)' : '④ 일반 조기 인출'}</strong>
            <span class="ts-badge ${isRetirementAge ? '' : 'ts-badge-warn'}">${isRetirementAge ? '페널티 없음' : '10% 페널티'}</span>
          </div>
          <div class="ts-net">${fmtUSD(generalNet)}</div>
          <div class="ts-meta">
            ${
              isRetirementAge
                ? `만 59.5세 이후 인출로 페널티 없음 · 소득세(${state.taxRate}%) 약 ${fmtUSD(taxable * rate)} 차감`
                : `소득세(${state.taxRate}%) ${fmtUSD(taxable * rate)} + 과세분 10% 페널티 ${fmtUSD(earlyPenalty)} 발생`
            }
          </div>
        </div>
      `;
    }

    function renderScheduleTable(rows, row18) {
      scheduleTbody.innerHTML = rows
        .map((r) => {
          const isAge18 = r.age === 18;
          const out = evalOutcomes(r, row18);
          return `
            <tr class="${isAge18 ? 'row-milestone' : ''}">
              <td>${r.age}세${isAge18 ? ' ★' : ''}</td>
              <td>${r.year}</td>
              <td class="num">${fmtUSD(out.tBasis)}</td>
              <td class="num">${fmtUSD(out.tBal)}</td>
              <td class="num"><strong>${fmtUSD(out.tNet)}</strong></td>
              <td class="num">${fmtUSD(out.pBal)}</td>
              <td class="num"><strong>${fmtUSD(out.pNet)}</strong></td>
            </tr>
          `;
        })
        .join('');
    }

    function niceCeiling(val) {
      if (val <= 0) return 1000;
      const exp = Math.floor(Math.log10(val));
      const mag = Math.pow(10, exp);
      const norm = val / mag;
      let nice;
      if (norm <= 1.2) nice = 1.2;
      else if (norm <= 1.5) nice = 1.5;
      else if (norm <= 2) nice = 2;
      else if (norm <= 2.5) nice = 2.5;
      else if (norm <= 3) nice = 3;
      else if (norm <= 4) nice = 4;
      else if (norm <= 5) nice = 5;
      else if (norm <= 6) nice = 6;
      else if (norm <= 8) nice = 8;
      else nice = 10;
      return nice * mag;
    }

    function exportCSV() {
      const fullSchedule = computeSchedule();
      const row18 = fullSchedule.find((r) => r.age === 18) || fullSchedule[fullSchedule.length - 1];
      const headers = [
        '자녀 나이',
        '연도',
        '누적 가족납입',
        '트럼프 시드/매칭',
        '트럼프 세전잔액',
        `트럼프 세후(${PURPOSE_META[state.purpose].label})`,
        '529 잔액',
        '529 누적 주 절세',
        `529 세후(+절세)`,
        '하이브리드 조합(세후)',
      ];
      const lines = [headers.join(',')];
      lastSchedule.forEach((r) => {
        const out = evalOutcomes(r, row18);
        lines.push(
          [
            r.age,
            r.year,
            Math.round(out.tBasis),
            Math.round(out.tPreTax),
            Math.round(out.tBal),
            Math.round(out.tNet),
            Math.round(out.pBal),
            Math.round(out.pTaxSaved),
            Math.round(out.pNet),
            Math.round(out.comboNet),
          ].join(',')
        );
      });
      const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trump-vs-529-projection-${state.birthYear}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    // Event Bindings
    purposeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.purpose = btn.dataset.purpose;
        purposeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        // Smart default target age hint: keep user's target age unless switching to Roth at age 18? Keep user's exact selection!
        updateAll();
      });
    });

    if (state529Select) {
      state529Select.addEventListener('change', () => {
        state.state529 = state529Select.value;
        updateAll();
      });
    }

    chartModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.chartMode = btn.dataset.mode;
        chartModeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        updateAll();
      });
    });

    birthSelect.addEventListener('change', () => {
      state.birthYear = Number(birthSelect.value);
      const computedAge = Math.max(0, Math.min(17, CURRENT_YEAR - state.birthYear));
      state.startAge = computedAge;
      startAgeSelect.value = String(computedAge);

      const isPilot = state.birthYear >= 2025 && state.birthYear <= 2028;
      state.federalSeed = isPilot;
      federalSeedChk.checked = isPilot;

      if (isPilot || state.birthYear < 2016) {
        state.dellGrant = false;
        dellGrantChk.checked = false;
      }
      updateAll();
    });

    startAgeSelect.addEventListener('change', () => {
      state.startAge = Number(startAgeSelect.value);
      updateAll();
    });

    federalSeedChk.addEventListener('change', () => {
      state.federalSeed = federalSeedChk.checked;
      updateAll();
    });

    dellGrantChk.addEventListener('change', () => {
      state.dellGrant = dellGrantChk.checked;
      updateAll();
    });

    extraGrantInput.addEventListener('input', () => {
      state.extraGrant = Math.max(0, Math.min(25000, Number(extraGrantInput.value) || 0));
      updateAll();
    });

    function applyEmployerValue(val) {
      const clamped = Math.max(0, Math.min(BASE_EMPLOYER_CAP, Math.round(val)));
      state.employerContrib = clamped;
      employerRange.value = String(clamped);
      if (employerInput) employerInput.value = String(clamped);
      if (state.employerEnabled && state.familyContrib + clamped > BASE_ANNUAL_CAP) {
        state.familyContrib = Math.max(0, BASE_ANNUAL_CAP - clamped);
        familyRange.value = String(state.familyContrib);
      }
      updateAll();
    }

    if (employerToggle) {
      employerToggle.addEventListener('change', () => {
        state.employerEnabled = employerToggle.checked;
        if (state.employerEnabled) {
          if (state.employerContrib <= 0) state.employerContrib = 1000;
          applyEmployerValue(state.employerContrib);
        } else {
          updateAll();
        }
      });
    }

    familyRange.addEventListener('input', () => {
      state.familyContrib = Number(familyRange.value);
      const activeEmp = getEffectiveEmployer();
      if (activeEmp > 0 && state.familyContrib + activeEmp > BASE_ANNUAL_CAP) {
        const nextEmp = Math.max(0, BASE_ANNUAL_CAP - state.familyContrib);
        state.employerContrib = nextEmp;
        employerRange.value = String(nextEmp);
        if (employerInput) employerInput.value = String(nextEmp);
      }
      updateAll();
    });

    if (employerInput) {
      employerInput.addEventListener('input', () => {
        applyEmployerValue(Number(employerInput.value) || 0);
      });
    }

    employerRange.addEventListener('input', () => {
      applyEmployerValue(Number(employerRange.value));
    });

    returnRange.addEventListener('input', () => {
      state.annualReturn = Number(returnRange.value);
      updateAll();
    });

    document.querySelectorAll('.preset-chips .chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.closest('.preset-chips').dataset.target;
        const val = Number(btn.dataset.val);
        if (target === 'family') {
          state.familyContrib = val;
          familyRange.value = String(val);
          const activeEmp = getEffectiveEmployer();
          if (activeEmp > 0 && state.familyContrib + activeEmp > BASE_ANNUAL_CAP) {
            const nextEmp = Math.max(0, BASE_ANNUAL_CAP - state.familyContrib);
            state.employerContrib = nextEmp;
            employerRange.value = String(nextEmp);
            if (employerInput) employerInput.value = String(nextEmp);
          }
          updateAll();
        } else if (target === 'employer') {
          state.employerEnabled = true;
          if (employerToggle) employerToggle.checked = true;
          applyEmployerValue(val);
        } else if (target === 'return') {
          state.annualReturn = val;
          returnRange.value = String(val);
          updateAll();
        }
      });
    });

    targetAgeSelect.addEventListener('change', () => {
      state.targetAge = Number(targetAgeSelect.value);
      updateAll();
    });

    taxRateSelect.addEventListener('change', () => {
      state.taxRate = Number(taxRateSelect.value);
      updateAll();
    });

    inflationToggle.addEventListener('change', () => {
      state.inflationAdjust = inflationToggle.checked;
      updateAll();
    });

    indexCapToggle.addEventListener('change', () => {
      state.indexCap = indexCapToggle.checked;
      updateAll();
    });

    toggleTableBtn.addEventListener('click', () => {
      const isHidden = tableContainer.classList.toggle('hidden');
      toggleTableBtn.textContent = isHidden ? '상세 표 펼치기' : '상세 표 접기';
      toggleTableBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    exportCsvBtn.addEventListener('click', exportCSV);

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (lastSchedule.length) {
          const full = computeSchedule();
          const row18 = full.find((r) => r.age === 18) || full[full.length - 1];
          renderChart(lastSchedule, row18);
        }
      }, 150);
    });

    window.addEventListener('parentinghub:tabchange', (e) => {
      if (e.detail && e.detail.tabId === 'trump-account' && lastSchedule.length) {
        const full = computeSchedule();
        const row18 = full.find((r) => r.age === 18) || full[full.length - 1];
        renderChart(lastSchedule, row18);
      }
    });

    updateAll();
  }

  document.addEventListener('DOMContentLoaded', initTrumpCalc);
})();
