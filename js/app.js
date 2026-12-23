/* ==========================================================================
   app.js — Shared Utilities, Synced Top/Bottom Tabs, Share & Smooth Jump
   ========================================================================== */

(function () {
  'use strict';

  const fmtUSD = (val) => {
    const num = Number.isFinite(val) ? Math.round(val) : 0;
    return (num < 0 ? '-$' : '$') + Math.abs(num).toLocaleString('en-US');
  };

  const fmtCompactUSD = (val) => {
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}K`;
    return `${sign}$${Math.round(abs)}`;
  };

  const fmtDateKR = (date) => {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '-';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}.${m}.${d}`;
  };

  const addDays = (date, days) => {
    const copy = new Date(date.getTime());
    copy.setDate(copy.getDate() + days);
    return copy;
  };

  const parseDateInput = (value) => {
    if (!value) return null;
    const parts = value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  };

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('site-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }

  function syncRangeTrack(el) {
    if (!el) return;
    const min = Number(el.min) || 0;
    const max = Number(el.max) || 100;
    const val = Number(el.value) || 0;
    const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#2E7CF6';
    el.style.background = `linear-gradient(to right, ${accent} 0%, ${accent} ${pct}%, #E5E8EB ${pct}%, #E5E8EB 100%)`;
  }

  window.ParentingHub = {
    fmtUSD,
    fmtCompactUSD,
    fmtDateKR,
    addDays,
    parseDateInput,
    showToast,
    syncRangeTrack,
  };

  function initTabs() {
    const allTabButtons = Array.from(document.querySelectorAll('[data-tab]'));
    const desktopButtons = Array.from(document.querySelectorAll('.tab-btn[data-tab]'));
    const panels = Array.from(document.querySelectorAll('.tab-panel'));
    const validTabs = new Set(allTabButtons.map((b) => b.dataset.tab));

    let currentTabId = allTabButtons[0] ? allTabButtons[0].dataset.tab : 'nj-leave';

    function activateTab(tabId, updateHash = true) {
      if (!validTabs.has(tabId)) tabId = allTabButtons[0].dataset.tab;
      currentTabId = tabId;
      document.body.dataset.theme = tabId;

      allTabButtons.forEach((btn) => {
        const isActive = btn.dataset.tab === tabId;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
        btn.tabIndex = isActive ? 0 : -1;
      });

      panels.forEach((panel) => {
        const isActive = panel.id === `panel-${tabId}`;
        panel.classList.toggle('active', isActive);
        panel.hidden = !isActive;
      });

      if (updateHash && window.location.hash !== `#${tabId}`) {
        try {
          history.replaceState(null, '', `#${tabId}`);
        } catch (_) {
          window.location.hash = tabId;
        }
      }

      // Sync range track color with newly active page theme
      document.querySelectorAll('input[type="range"]').forEach((slider) => syncRangeTrack(slider));

      window.dispatchEvent(new CustomEvent('parentinghub:tabchange', { detail: { tabId } }));
    }

    allTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activateTab(btn.dataset.tab, true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Home menu cards & header brand logo navigation ([data-go-tab])
    document.querySelectorAll('[data-go-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        activateTab(el.dataset.goTab, true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    desktopButtons.forEach((btn, idx) => {
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const next = desktopButtons[(idx + dir + desktopButtons.length) % desktopButtons.length];
          next.focus();
          activateTab(next.dataset.tab, true);
        }
      });
    });

    window.addEventListener('hashchange', () => {
      const hashTab = window.location.hash.replace(/^#/, '');
      if (validTabs.has(hashTab)) activateTab(hashTab, false);
    });

    // Smooth scroll buttons (sticky mobile result bar & quick-jump pills without overwriting tab hash)
    document.querySelectorAll('[data-scroll-to]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.scrollTo);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    document.querySelectorAll('.jump-pill[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Native Share / Copy Link buttons (Header + Home note card)
    async function triggerShare() {
      const tabTitles = {
        home: "'27 붉은양띠맘 NY/NJ | 뉴욕·뉴저지 예비맘 육아 가이드",
        'buying-guide': '붉은양띠 뉴욕/뉴저지 예비맘 첫 달 구매 목록 가이드',
        'nj-leave': '뉴저지 출산·육아 휴가 가이드 & 수령액 계산기',
        'trump-account': '트럼프 어카운트 vs 529 플랜 비교 계산기',
        'focus-book': "신생아 초점책 메이커 | '27 붉은양띠맘 NY/NJ",
      };
      const title = tabTitles[currentTabId] || "'27 붉은양띠맘 NY/NJ";
      const hashPart = currentTabId === 'home' ? '' : `#${currentTabId}`;
      const url = `${window.location.origin}${window.location.pathname}${hashPart}`;

      if (navigator.share && window.location.protocol !== 'file:') {
        try {
          await navigator.share({ title, text: title, url });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      const copyTarget = window.location.protocol === 'file:' ? window.location.href : url;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(copyTarget);
          showToast('링크가 복사되었습니다!');
          return;
        } catch (_) {
          // fall through
        }
      }
      showToast('주소창의 링크를 복사해 공유해 주세요.');
    }

    const shareBtn = document.getElementById('site-share-btn');
    if (shareBtn) shareBtn.addEventListener('click', triggerShare);

    const initialHash = window.location.hash.replace(/^#/, '');
    activateTab(validTabs.has(initialHash) ? initialHash : allTabButtons[0].dataset.tab, false);

    // Sync Toss-style blue filled progress track on all range sliders
    document.querySelectorAll('input[type="range"]').forEach((slider) => {
      syncRangeTrack(slider);
      slider.addEventListener('input', () => syncRangeTrack(slider));
    });
  }

  document.addEventListener('DOMContentLoaded', initTabs);
})();
