/* ==========================================================================
   buying-guide.js — 붉은양띠 뉴욕/뉴저지 예비맘 첫 달 구매 목록 가이드
   Interactive Mobile-First Checklist (localStorage, Filters, Custom Items, CSV)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'nj_parenting_hub_buying_guide_v1';

  const CATEGORIES = [
    { id: '의류', label: '의류', icon: '👕' },
    { id: '목욕', label: '목욕', icon: '🛁' },
    { id: '수유', label: '수유', icon: '🍼' },
    { id: '기저귀', label: '기저귀', icon: '🧷' },
    { id: '용품', label: '용품', icon: '🚼' },
    { id: '산후조리', label: '산후조리', icon: '🌿' },
    { id: '출산가방', label: '출산가방', icon: '👜' },
  ];

  const DEFAULT_ITEMS = [
    // 의류 (8)
    { id: 'bg-01', category: '의류', name: '배냇저고리 (신생아용)', priority: '높음', tip: '병원 퇴원 때 필요', hospital: false },
    { id: 'bg-02', category: '의류', name: '바디슈트', priority: '높음', tip: '', hospital: false },
    { id: 'bg-03', category: '의류', name: '가제손수건', priority: '높음', tip: '많으면 많을수록 좋음. 전 50개 사서 잘 썼어요.', hospital: false },
    { id: 'bg-04', category: '의류', name: '아기 세탁세제 (Baby Laundry Detergent)', priority: '높음', tip: '', hospital: false },
    { id: 'bg-05', category: '의류', name: '침받이 (Drool bibs)', priority: '보통', tip: '첫째는 필요 없었음; 둘째는 30개 사서 다 썼어요', hospital: false },
    { id: 'bg-06', category: '의류', name: '손싸개', priority: '보통', tip: '사두긴 했었으나 첫째 둘째 거의 안 썼어요', hospital: false },
    { id: 'bg-07', category: '의류', name: '양말', priority: '보통', tip: '사두긴 했었으나 첫째 둘째 거의 안 썼어요', hospital: false },
    { id: 'bg-08', category: '의류', name: '속싸개', priority: '높음', tip: '', hospital: false },

    // 목욕 (7)
    { id: 'bg-09', category: '목욕', name: '아기 샴푸/워시', priority: '높음', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-10', category: '목욕', name: '아기 브러시/빗', priority: '낮음', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-11', category: '목욕', name: '아기 로션', priority: '높음', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-12', category: '목욕', name: '아기 마사지 오일/밤', priority: '낮음', tip: '', hospital: false },
    { id: 'bg-13', category: '목욕', name: '목욕 온도계', priority: '보통', tip: '저는 둘 다 없이 목욕 시키고 있는데 있으면 편할 거 같아요', hospital: false },
    { id: 'bg-14', category: '목욕', name: '아기 욕조', priority: '높음', tip: '', hospital: false },
    { id: 'bg-15', category: '목욕', name: '가제수건/스펀지', priority: '높음', tip: '', hospital: false },

    // 수유 (14)
    { id: 'bg-16', category: '수유', name: '유축기', priority: '높음', tip: '병원에서는 병원 거 쓰세요', hospital: true },
    { id: 'bg-17', category: '수유', name: '분유', priority: '미정', tip: '병원에서 액상분유 최대한 받아오세요', hospital: true },
    { id: 'bg-18', category: '수유', name: '젖병 (젖꼭지 Size 1)', priority: '높음', tip: '', hospital: false },
    { id: 'bg-19', category: '수유', name: '젖병 워머', priority: '높음', tip: '', hospital: false },
    { id: 'bg-20', category: '수유', name: '젖병 세척기/소독기', priority: '높음', tip: '', hospital: false },
    { id: 'bg-21', category: '수유', name: '베이비 브레짜 (w/ extra parts)', priority: '높음', tip: '', hospital: false },
    { id: 'bg-22', category: '수유', name: '쪽쪽이', priority: '높음', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-23', category: '수유', name: '젖병 세척 솔', priority: '높음', tip: '', hospital: false },
    { id: 'bg-24', category: '수유', name: '젖병 세제', priority: '높음', tip: '', hospital: false },
    { id: 'bg-25', category: '수유', name: '유축기 extra parts', priority: '높음', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-26', category: '수유', name: 'Nipple cream', priority: '보통', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-27', category: '수유', name: 'Nipple shield', priority: '낮음', tip: '상황 보고 필요하시면 아마존에서 구입하세요', hospital: false },
    { id: 'bg-28', category: '수유', name: '수유쿠션', priority: '높음', tip: '', hospital: false },
    { id: 'bg-29', category: '수유', name: '수유등 (Dimmable lamp)', priority: '높음', tip: '', hospital: false },

    // 기저귀 (10)
    {
      id: 'bg-30',
      category: '기저귀',
      name: 'Newborn size (1 box)',
      priority: '높음',
      tip: '병원에서 받아오시는 걸로 버티시다 Size 1으로 가셔도 돼요. 저는 둘 다 한 박스씩 사놓고 썼어요',
      hospital: true,
    },
    {
      id: 'bg-31',
      category: '기저귀',
      name: 'Size 1 (1–2 boxes)',
      priority: '높음',
      tip: '기저귀는 브랜드마다 아기랑 안 맞을 수 있으니 병원에서 주던 브랜드에 문제가 없었으면 첫 달은 같은 걸로 가는 걸 추천합니다.',
      hospital: false,
    },
    { id: 'bg-32', category: '기저귀', name: '기저귀 갈이대', priority: '높음', tip: '', hospital: false },
    { id: 'bg-33', category: '기저귀', name: '기저귀 갈이대 패드', priority: '보통', tip: '', hospital: false },
    { id: 'bg-34', category: '기저귀', name: '베이비 파우더', priority: '낮음', tip: '', hospital: false },
    { id: 'bg-35', category: '기저귀', name: '기저귀 쓰레기통', priority: '높음', tip: '뚜껑 있는 걸로 하세요 꼭!', hospital: false },
    {
      id: 'bg-36',
      category: '기저귀',
      name: 'Diaper rash cream',
      priority: '높음',
      tip: "Boudreaux's Butt Paste Diaper Rash Ointment — Zinc Oxide 40%라 제일 효과가 좋았어요. 추천합니다.",
      hospital: false,
    },
    { id: 'bg-37', category: '기저귀', name: '기저귀 가방', priority: '높음', tip: '', hospital: false },
    { id: 'bg-38', category: '기저귀', name: '물티슈', priority: '높음', tip: '병원에서 안 써서 받아올 수 없으니 꼭 준비해 두세요', hospital: false },
    { id: 'bg-39', category: '기저귀', name: '물티슈 워머', priority: '낮음', tip: '세균 번식이 잘된다 하여 둘째 땐 안 썼어요.', hospital: false },

    // 용품 (6)
    { id: 'bg-40', category: '용품', name: '유모차', priority: '높음', tip: '', hospital: false },
    { id: 'bg-41', category: '용품', name: '아기침대/배시넷', priority: '높음', tip: '', hospital: false },
    { id: 'bg-42', category: '용품', name: '아기띠/슬링', priority: '높음', tip: '한 달 후부터 아기띠(코니) 사용했어요', hospital: false },
    { id: 'bg-43', category: '용품', name: '베이비 모니터', priority: '높음', tip: '', hospital: false },
    { id: 'bg-44', category: '용품', name: '수유의자', priority: '높음', tip: '', hospital: false },
    { id: 'bg-45', category: '용품', name: '아기 손톱갈이 (Nail file)', priority: '높음', tip: '', hospital: false },

    // 산후조리 (8)
    { id: 'bg-46', category: '산후조리', name: '복대밴드', priority: '낮음', tip: '', hospital: false },
    { id: 'bg-47', category: '산후조리', name: '일회용 팬티', priority: '보통', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-48', category: '산후조리', name: '찜질팩', priority: '낮음', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-49', category: '산후조리', name: '생리대', priority: '높음', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-50', category: '산후조리', name: 'Stool softener', priority: '보통', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-51', category: '산후조리', name: '각종 Pain reliever', priority: '높음', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-52', category: '산후조리', name: '임산부 방석', priority: '낮음', tip: '병원에서 받아오세요', hospital: true },
    { id: 'bg-53', category: '산후조리', name: '좌욕기 + 쑥', priority: '보통', tip: '사놓긴 했으나 한 번도 안 썼네요', hospital: false },

    // 출산가방 (11)
    { id: 'bg-54', category: '출산가방', name: '베이비 카시트', priority: '', tip: '카시트가 있어야 퇴원 가능해요', hospital: false },
    { id: 'bg-55', category: '출산가방', name: '핸드폰 충전기', priority: '', tip: '', hospital: false },
    { id: 'bg-56', category: '출산가방', name: '엄마랑 아기 퇴원 옷', priority: '', tip: '', hospital: false },
    { id: 'bg-57', category: '출산가방', name: '아기 스와들', priority: '', tip: '병원에서 줘요', hospital: true },
    { id: 'bg-58', category: '출산가방', name: '엄마 편한 슬리퍼/양말', priority: '', tip: '', hospital: false },
    { id: 'bg-59', category: '출산가방', name: '필요한 서류', priority: '', tip: '저는 저랑 남편 드라이버 라이센스랑 보험카드만 갖고 갔어요', hospital: false },
    { id: 'bg-60', category: '출산가방', name: '아빠 병원에서 지낼 때 입을 옷', priority: '', tip: '', hospital: false },
    { id: 'bg-61', category: '출산가방', name: '엄마 아빠 샤워 슬리퍼', priority: '', tip: '', hospital: false },
    { id: 'bg-62', category: '출산가방', name: '샴푸, 클렌저, 칫솔, 치약 등등', priority: '', tip: '병원에서 주긴 줘요', hospital: true },
    { id: 'bg-63', category: '출산가방', name: '큰 수건', priority: '', tip: '이동 중 양수 터질 수 있으니 막달 때 차에 두세요', hospital: false },
    { id: 'bg-64', category: '출산가방', name: '뉴본 사진 찍을 때 액세서리', priority: '', tip: '', hospital: false },
  ];

  const uiState = {
    category: 'ALL',
    quickFilter: 'all', // 'all' | 'high' | 'hospital' | 'pending'
    search: '',
    editingNoteId: null,
    collapsedCats: {},
  };

  let userData = {
    done: {}, // { [itemId]: true }
    notes: {}, // { [itemId]: "개인 메모" }
    customItems: [], // [{ id, category, name, priority, tip, hospital }]
  };

  function loadStorage() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      userData = {
        done: raw.done && typeof raw.done === 'object' ? raw.done : {},
        notes: raw.notes && typeof raw.notes === 'object' ? raw.notes : {},
        customItems: Array.isArray(raw.customItems) ? raw.customItems : [],
      };
    } catch (_) {
      userData = { done: {}, notes: {}, customItems: [] };
    }
  }

  function saveStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    } catch (_) {
      // ignore storage quota / private mode
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAllItems() {
    return [...DEFAULT_ITEMS, ...userData.customItems];
  }

  function initBuyingGuide() {
    const { showToast } = window.ParentingHub;

    const listWrap = document.getElementById('bg-list-wrap');
    const catTabsWrap = document.getElementById('bg-cat-tabs');
    const quickFilterWrap = document.getElementById('bg-quick-filters');
    const searchInput = document.getElementById('bg-search-input');
    const searchClearBtn = document.getElementById('bg-search-clear');

    const progressCountEl = document.getElementById('bg-progress-count');
    const progressPctEl = document.getElementById('bg-progress-pct');
    const progressFillEl = document.getElementById('bg-progress-fill');
    const heroTotalEl = document.getElementById('bg-hero-total');
    const heroHighEl = document.getElementById('bg-hero-high');
    const heroHospitalEl = document.getElementById('bg-hero-hospital');
    const heroDoneEl = document.getElementById('bg-hero-done');
    const homeProgressEl = document.getElementById('home-bg-progress');

    const addToggleBtn = document.getElementById('bg-add-toggle');
    const addForm = document.getElementById('bg-add-form');
    const addCancelBtn = document.getElementById('bg-add-cancel');
    const addCatSelect = document.getElementById('bg-add-cat');
    const addNameInput = document.getElementById('bg-add-name');
    const addPrioritySelect = document.getElementById('bg-add-priority');
    const addNoteInput = document.getElementById('bg-add-note');

    const exportCsvBtn = document.getElementById('bg-export-csv');
    const resetBtn = document.getElementById('bg-reset-btn');

    if (!listWrap) return;

    loadStorage();

    function renderCategoryPills(allItems) {
      const counts = { ALL: allItems.length };
      CATEGORIES.forEach((c) => {
        counts[c.id] = 0;
      });
      allItems.forEach((item) => {
        counts[item.category] = (counts[item.category] || 0) + 1;
      });

      const pills = [{ id: 'ALL', label: '전체' }, ...CATEGORIES];
      catTabsWrap.innerHTML = pills
        .map((c) => {
          const active = uiState.category === c.id ? ' active' : '';
          return `<button type="button" class="bg-cat-pill${active}" data-cat="${c.id}">${c.label} <small>${counts[c.id] || 0}</small></button>`;
        })
        .join('');

      catTabsWrap.querySelectorAll('.bg-cat-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          uiState.category = btn.dataset.cat;
          render();
        });
      });
    }

    function matchesFilters(item) {
      if (uiState.category !== 'ALL' && item.category !== uiState.category) return false;

      if (uiState.quickFilter === 'high' && item.priority !== '높음') return false;
      if (uiState.quickFilter === 'hospital' && !item.hospital) return false;
      if (uiState.quickFilter === 'pending' && userData.done[item.id]) return false;

      if (uiState.search.trim()) {
        const q = uiState.search.trim().toLowerCase();
        const myNote = userData.notes[item.id] || '';
        const haystack = `${item.name} ${item.category} ${item.tip || ''} ${myNote}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    }

    function priorityBadgeHtml(priority) {
      if (priority === '높음') return '<span class="prio-badge prio-high">필수·높음</span>';
      if (priority === '보통') return '<span class="prio-badge prio-mid">보통</span>';
      if (priority === '낮음') return '<span class="prio-badge prio-low">낮음</span>';
      if (priority === '미정') return '<span class="prio-badge prio-tbd">미정</span>';
      return '';
    }

    function render() {
      const allItems = getAllItems();
      const total = allItems.length;
      const doneCount = allItems.filter((it) => Boolean(userData.done[it.id])).length;
      const highCount = allItems.filter((it) => it.priority === '높음').length;
      const hospitalCount = allItems.filter((it) => it.hospital).length;
      const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

      // Update Hero & Sticky Progress
      if (heroTotalEl) heroTotalEl.textContent = `${total}개`;
      if (heroHighEl) heroHighEl.textContent = `${highCount}개`;
      if (heroHospitalEl) heroHospitalEl.textContent = `${hospitalCount}개`;
      if (heroDoneEl) heroDoneEl.textContent = `${doneCount} / ${total}`;
      if (homeProgressEl) {
        homeProgressEl.textContent = doneCount > 0 ? `내 진행 ${doneCount} / ${total} 완료` : `첫 달 필수 ${total}개 체크리스트`;
      }

      if (progressCountEl) progressCountEl.textContent = `${doneCount} / ${total} 완료`;
      if (progressPctEl) progressPctEl.textContent = `${pct}%`;
      if (progressFillEl) progressFillEl.style.width = `${pct}%`;

      if (searchClearBtn) {
        searchClearBtn.classList.toggle('hidden', !uiState.search.trim());
      }

      renderCategoryPills(allItems);

      // Update Quick Filter buttons
      quickFilterWrap.querySelectorAll('.bg-filter-chip').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.filter === uiState.quickFilter);
      });

      const filtered = allItems.filter(matchesFilters);

      if (filtered.length === 0) {
        listWrap.innerHTML = `
          <div class="card bg-empty">
            <strong>조건에 맞는 항목이 없어요</strong>
            <p>다른 카테고리나 필터를 선택하거나 검색어를 지워보세요.</p>
            <button type="button" class="btn-primary-sm" id="bg-clear-filters-btn">필터 전체 초기화</button>
          </div>
        `;
        const clearBtn = document.getElementById('bg-clear-filters-btn');
        if (clearBtn) {
          clearBtn.addEventListener('click', () => {
            uiState.category = 'ALL';
            uiState.quickFilter = 'all';
            uiState.search = '';
            searchInput.value = '';
            render();
          });
        }
        return;
      }

      // Group filtered items in category order
      const groupsHtml = CATEGORIES.map((cat) => {
        const catItems = filtered.filter((it) => it.category === cat.id);
        if (catItems.length === 0) return '';

        const catAllItems = allItems.filter((it) => it.category === cat.id);
        const catDone = catAllItems.filter((it) => Boolean(userData.done[it.id])).length;
        const isCollapsed = Boolean(uiState.collapsedCats[cat.id]) && uiState.category === 'ALL' && !uiState.search.trim();

        const itemsHtml = catItems
          .map((item) => {
            const isDone = Boolean(userData.done[item.id]);
            const myNote = userData.notes[item.id] || '';
            const isEditing = uiState.editingNoteId === item.id;
            const isCustom = item.id.startsWith('bg-custom-');

            return `
              <article class="bg-item${isDone ? ' is-done' : ''}" data-item-id="${item.id}">
                <div class="bg-item-main">
                  <label class="bg-check-tap" aria-label="${escapeHtml(item.name)} 구매 완료 표시">
                    <input type="checkbox" class="bg-item-chk" data-id="${item.id}" ${isDone ? 'checked' : ''} />
                    <span class="bg-check-box" aria-hidden="true"></span>
                  </label>

                  <div class="bg-item-body">
                    <div class="bg-item-top">
                      <span class="bg-item-name">${escapeHtml(item.name)}</span>
                      <span class="bg-status-pill ${isDone ? 'status-done' : 'status-todo'}">${isDone ? '구매 완료' : '구매 예정'}</span>
                    </div>

                    <div class="bg-item-badges">
                      ${priorityBadgeHtml(item.priority)}
                      ${item.hospital ? '<span class="hosp-badge">병원 수령</span>' : ''}
                      ${isCustom ? '<span class="custom-badge">직접 추가</span>' : ''}
                    </div>

                    ${item.tip ? `<p class="bg-emom-tip"><strong>E맘 팁</strong> ${escapeHtml(item.tip)}</p>` : ''}

                    ${
                      myNote && !isEditing
                        ? `<p class="bg-user-note"><strong>내 메모</strong> ${escapeHtml(myNote)}</p>`
                        : ''
                    }

                    ${
                      isEditing
                        ? `
                          <div class="bg-note-editor">
                            <input type="text" class="bg-note-input" data-note-input="${item.id}" value="${escapeHtml(myNote)}" placeholder="브랜드, 가격, 구매처 메모 (예: Target, 아마존)" maxlength="120" />
                            <div class="bg-note-actions">
                              <button type="button" class="btn-primary-sm bg-note-save" data-id="${item.id}">저장</button>
                              <button type="button" class="btn-soft-sm bg-note-cancel">취소</button>
                            </div>
                          </div>
                        `
                        : `
                          <div class="bg-item-actions">
                            <button type="button" class="bg-mini-btn bg-note-edit" data-id="${item.id}">${myNote ? '내 메모 수정' : '+ 내 메모'}</button>
                            ${isCustom ? `<button type="button" class="bg-mini-btn bg-mini-danger bg-delete-custom" data-id="${item.id}">삭제</button>` : ''}
                          </div>
                        `
                    }
                  </div>
                </div>
              </article>
            `;
          })
          .join('');

        return `
          <div class="bg-cat-group${isCollapsed ? ' collapsed' : ''}" data-cat-group="${cat.id}">
            <button type="button" class="bg-cat-header" data-toggle-cat="${cat.id}" aria-expanded="${String(!isCollapsed)}">
              <div class="bg-cat-title">
                <h3>${cat.label}</h3>
                <span class="chip-tag chip-gray">${catDone} / ${catAllItems.length}</span>
              </div>
              <span class="bg-chevron" aria-hidden="true">▾</span>
            </button>
            <div class="bg-items-list${isCollapsed ? ' hidden' : ''}">
              ${itemsHtml}
            </div>
          </div>
        `;
      }).join('');

      listWrap.innerHTML = groupsHtml;

      // Bind item events
      listWrap.querySelectorAll('.bg-item-chk').forEach((chk) => {
        chk.addEventListener('change', () => {
          const id = chk.dataset.id;
          if (chk.checked) {
            userData.done[id] = true;
          } else {
            delete userData.done[id];
          }
          saveStorage();
          render();
        });
      });

      listWrap.querySelectorAll('.bg-cat-header').forEach((btn) => {
        btn.addEventListener('click', () => {
          const catId = btn.dataset.toggleCat;
          uiState.collapsedCats[catId] = !uiState.collapsedCats[catId];
          render();
        });
      });

      listWrap.querySelectorAll('.bg-note-edit').forEach((btn) => {
        btn.addEventListener('click', () => {
          uiState.editingNoteId = btn.dataset.id;
          render();
          const input = listWrap.querySelector(`[data-note-input="${btn.dataset.id}"]`);
          if (input) input.focus();
        });
      });

      listWrap.querySelectorAll('.bg-note-save').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          const input = listWrap.querySelector(`[data-note-input="${id}"]`);
          const val = input ? input.value.trim() : '';
          if (val) {
            userData.notes[id] = val;
          } else {
            delete userData.notes[id];
          }
          uiState.editingNoteId = null;
          saveStorage();
          render();
        });
      });

      listWrap.querySelectorAll('.bg-note-input').forEach((input) => {
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const id = input.dataset.noteInput;
            const saveBtn = listWrap.querySelector(`.bg-note-save[data-id="${id}"]`);
            if (saveBtn) saveBtn.click();
          } else if (e.key === 'Escape') {
            uiState.editingNoteId = null;
            render();
          }
        });
      });

      listWrap.querySelectorAll('.bg-note-cancel').forEach((btn) => {
        btn.addEventListener('click', () => {
          uiState.editingNoteId = null;
          render();
        });
      });

      listWrap.querySelectorAll('.bg-delete-custom').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          userData.customItems = userData.customItems.filter((it) => it.id !== id);
          delete userData.done[id];
          delete userData.notes[id];
          saveStorage();
          render();
          showToast('추가한 항목이 삭제되었습니다.');
        });
      });
    }

    // Bind Quick Filter Chips
    quickFilterWrap.querySelectorAll('.bg-filter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.quickFilter = btn.dataset.filter;
        render();
      });
    });

    // Search Input
    searchInput.addEventListener('input', () => {
      uiState.search = searchInput.value;
      render();
    });

    if (searchClearBtn) {
      searchClearBtn.addEventListener('click', () => {
        uiState.search = '';
        searchInput.value = '';
        searchInput.focus();
        render();
      });
    }

    // Add Custom Item Drawer
    if (addToggleBtn && addForm) {
      addToggleBtn.addEventListener('click', () => {
        const isHidden = addForm.classList.toggle('hidden');
        addToggleBtn.setAttribute('aria-expanded', String(!isHidden));
        if (!isHidden && addNameInput) addNameInput.focus();
      });

      addCancelBtn.addEventListener('click', () => {
        addForm.classList.add('hidden');
        addToggleBtn.setAttribute('aria-expanded', 'false');
      });

      addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = addNameInput.value.trim();
        if (!name) return;

        const newItem = {
          id: `bg-custom-${Date.now()}`,
          category: addCatSelect.value,
          name,
          priority: addPrioritySelect.value,
          tip: '',
          hospital: false,
        };
        userData.customItems.push(newItem);
        const noteVal = addNoteInput.value.trim();
        if (noteVal) userData.notes[newItem.id] = noteVal;

        saveStorage();
        addNameInput.value = '';
        addNoteInput.value = '';
        addForm.classList.add('hidden');
        addToggleBtn.setAttribute('aria-expanded', 'false');
        uiState.category = newItem.category;
        uiState.quickFilter = 'all';
        render();
        showToast(`"${name}" 항목이 추가되었습니다!`);
      });
    }

    // CSV Export (User's customized checklist)
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', () => {
        const csvCell = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
        const headers = ['카테고리', '제품명', '중요도', '상태', '병원 수령 가능', 'E맘 메모', '내 메모'];
        const lines = [headers.map(csvCell).join(',')];
        getAllItems().forEach((item) => {
          lines.push(
            [
              item.category,
              item.name,
              item.priority || '-',
              userData.done[item.id] ? '구매 완료' : '구매 예정',
              item.hospital ? '가능' : '',
              item.tip || '',
              userData.notes[item.id] || '',
            ]
              .map(csvCell)
              .join(',')
          );
        });
        const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = '붉은양띠_예비맘_구매목록_내체크리스트.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('내 체크리스트가 CSV로 저장되었습니다!');
      });
    }

    // Reset Progress
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const hasData =
          Object.keys(userData.done).length > 0 ||
          Object.keys(userData.notes).length > 0 ||
          userData.customItems.length > 0;
        if (!hasData) {
          showToast('이미 초기 상태입니다.');
          return;
        }
        if (window.confirm('체크 상태, 내 메모, 직접 추가한 항목을 모두 초기화할까요?')) {
          userData = { done: {}, notes: {}, customItems: [] };
          uiState.editingNoteId = null;
          saveStorage();
          render();
          showToast('구매 목록 체크리스트가 초기화되었습니다.');
        }
      });
    }

    render();
  }

  document.addEventListener('DOMContentLoaded', initBuyingGuide);
})();
