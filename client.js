window.__ModuleLoader__.load({
  id: '@frank-zzzzz/dsh-kanban',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef } = React;

    const PANEL_ID = 'kanban';
    const STORAGE_KEY = 'dsh-kanban-state-v1';
    const SYNC_EVENT = 'dsh-kanban-sync';
    function broadcastSync(source, text) {
      if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
      try {
        if (typeof CustomEvent === 'function') {
          window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { source: source, text: text } }));
        } else if (typeof document !== 'undefined' && document.createEvent) {
          const ev = document.createEvent('CustomEvent');
          ev.initCustomEvent(SYNC_EVENT, false, false, { source: source, text: text });
          window.dispatchEvent(ev);
        }
      } catch (_) {}
    }
    const LOCALE_NS = '@frank-zzzzz/dsh-kanban';

    const zh = {
      panel: '看板', title: '我的看板', dimension: '分组依据',
      status: '状态', priority: '优先级', project: '项目',
      todo: '待办', doing: '进行中', done: '已完成',
      high: '高', medium: '中', low: '低',
      cardTitle: '标题', description: '描述', delete: '删除',
      edit: '编辑', emptyCol: '暂无卡片', noMatch: '无匹配卡片',
      loading: '加载中…', untitled: '未命名记录', ungrouped: '未分组',
      confirmDelete: '确定删除这张卡片？', addProject: '项目名', add: '添加',
      search: '搜索卡片…', clearSearch: '清除搜索',
      owner: '相关人', due: '提交时间', note: '备注',
      fields: '卡片详情', close: '关闭', items: '项',
      undo: '撤销', saveError: '保存失败，请检查浏览器存储设置',
      updated: '更新于', more: '更多信息',
      tabDesc: '按状态、优先级或项目分组管理待办卡片',
      addColumn: '添加列', newColumn: '新列', rename: '重命名', deleteColumn: '删除列',
      confirmDeleteColumn: '删除这一列？其中卡片会移动到第一列。',
      addBoard: '新建看板', newBoard: '新看板', renameBoard: '重命名看板', deleteBoard: '删除看板',
      confirmDeleteBoard: '删除这个看板及其所有卡片？',
      boardMenu: '看板操作', cardMenu: '卡片操作', openCard: '打开详情',
      duplicate: '创建副本', insertAbove: '在上方插入卡片', insertBelow: '在下方插入卡片',
      removeCard: '删除卡片', createCard: '添加卡片', cancel: '取消', choose: '请选择', copySuffix: '副本', moveTo: '移动到', addHere: '在此列添加卡片', columnMenu: '列操作',
      deletedToast: '已删除卡片', back: '返回', addFromEmpty: '新建卡片',
      composerHint: '回车创建 · Esc 取消 · 点别处存为「未命名记录」',
      createdUntitled: '已创建「未命名记录」',
      undoDone: '已撤销', redoDone: '已重做', redo: '重做', dropHere: '松手放到这里',
      noBoards: '暂无看板', noBoardsHint: '点「新建看板」开始',
    };
    const en = {
      panel: 'Kanban', title: 'My board', dimension: 'Group by',
      status: 'Status', priority: 'Priority', project: 'Project',
      todo: 'To do', doing: 'In progress', done: 'Done',
      high: 'High', medium: 'Medium', low: 'Low',
      cardTitle: 'Title', description: 'Description', delete: 'Delete',
      edit: 'Edit', emptyCol: 'No cards', noMatch: 'No matching cards',
      loading: 'Loading…', untitled: 'Untitled record', ungrouped: 'Ungrouped',
      confirmDelete: 'Delete this card?', addProject: 'Project name', add: 'Add',
      search: 'Search cards…', clearSearch: 'Clear search',
      owner: 'Assignee', due: 'Due date', note: 'Note',
      fields: 'Card details', close: 'Close', items: 'items',
      undo: 'Undo', saveError: 'Save failed — check browser storage settings',
      updated: 'Updated', more: 'More',
      tabDesc: 'Manage todos grouped by status, priority, or project',
      addColumn: 'Add column', newColumn: 'New column', rename: 'Rename', deleteColumn: 'Delete column',
      confirmDeleteColumn: 'Delete this column? Its cards move to the first column.',
      addBoard: 'New board', newBoard: 'New board', renameBoard: 'Rename board', deleteBoard: 'Delete board',
      confirmDeleteBoard: 'Delete this board and all its cards?',
      boardMenu: 'Board actions', cardMenu: 'Card actions', openCard: 'Open details',
      duplicate: 'Duplicate', insertAbove: 'Insert card above', insertBelow: 'Insert card below',
      removeCard: 'Delete card', createCard: 'Add card', cancel: 'Cancel', choose: 'Select…', copySuffix: 'copy', moveTo: 'Move to', addHere: 'Add card here', columnMenu: 'Column actions',
      deletedToast: 'Card deleted', back: 'Back', addFromEmpty: 'New card',
      composerHint: 'Enter to create · Esc to cancel · clicking away saves as “Untitled record”',
      createdUntitled: 'Created “Untitled record”',
      undoDone: 'Undone', redoDone: 'Redone', redo: 'Redo', dropHere: 'Drop here',
      noBoards: 'No boards', noBoardsHint: 'Press “New board” to start',
    };

    let dict = zh;
    let _locale = null;
    function t(key) { return dict[key] || zh[key] || key; }
    function syncLocale(locale) {
      try {
        const active = locale && locale.getLocale ? locale.getLocale().active : '';
        dict = !active ? zh : (/^zh/i.test(active) ? zh : en);
      } catch (_) { dict = zh; }
    }

    const DIMS = {
      status: { field: 'status', values: ['todo', 'doing', 'done'], labelKey: 'status' },
      priority: { field: 'priority', values: ['high', 'medium', 'low'], labelKey: 'priority' },
      project: { field: 'project', values: null, labelKey: 'project' },
    };
    const VALUE_LABEL = { todo: 'todo', doing: 'doing', done: 'done', high: 'high', medium: 'medium', low: 'low' };
    const VALUE_COLOR = {
      todo: '#e8a33d', doing: '#c9a227', done: '#3aa675',
      high: '#e05252', medium: '#e8a33d', low: '#3aa675',
    };
    const PROJECT_COLORS = ['#5b8def', '#a05bd6', '#e06c9f', '#3aa6a6', '#d98e3a', '#7a9e3a'];
    const DEFAULT_COLUMNS = ['todo', 'doing', 'done'];
    const DEFAULT_BOARD_ID = 'board_default';

    function defaultColumns() {
      return DEFAULT_COLUMNS.map(function (id) { return { id: id, label: '', color: '' }; });
    }
    function boardLabel(board, index) {
      if (board && board.title) return board.title;
      return index === 0 ? t('title') : t('newBoard');
    }
    function readColumns(raw) {
      const out = [];
      const seen = Object.create(null);
      function push(id, label, color) {
        id = String(id || '').trim();
        if (!id || seen[id]) return;
        seen[id] = 1;
        out.push({ id: id, label: String(label || ''), color: String(color || '') });
      }
      if (raw && Array.isArray(raw.columns)) {
        raw.columns.forEach(function (c) {
          if (c && typeof c === 'object') push(c.id, c.label, c.color);
          else if (typeof c === 'string') push(c, '', '');
        });
      }
      if (!out.length && raw && Array.isArray(raw.columnOrder && raw.columnOrder.status)) {
        raw.columnOrder.status.forEach(function (id) { push(id, '', ''); });
      }
      if (!out.length) DEFAULT_COLUMNS.forEach(function (id) { push(id, '', ''); });
      return out;
    }
    function readBoards(raw) {
      const out = [];
      const seen = Object.create(null);
      function push(board) {
        const id = String((board && board.id) || '').trim() || ('b_' + uid());
        if (seen[id]) return;
        seen[id] = 1;
        out.push({ id: id, title: String((board && board.title) || ''), columns: readColumns(board) });
      }
      if (raw && Array.isArray(raw.boards)) raw.boards.forEach(function (b) { if (b && typeof b === 'object') push(b); });
      // 允许 boards:[] —— 最后一个看板删掉后不再自动补默认看板。
      // 只有「旧数据没有 boards 字段」这种升级场景才补默认看板，避免老数据丢失。
      if (!out.length && !(raw && Array.isArray(raw.boards))) push({ id: DEFAULT_BOARD_ID, title: '', columns: readColumns(raw) });
      return out;
    }

    function uid() {
      return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    }
    function projectValues(cards) {
      const seen = [];
      cards.forEach(function (c) { if (c.project && seen.indexOf(c.project) < 0) seen.push(c.project); });
      if (!seen.length || cards.some(function (c) { return !c.project; })) seen.push('');
      return seen;
    }
    function defaultBoard() {
      return { id: DEFAULT_BOARD_ID, title: '', columns: defaultColumns() };
    }
    function defaultState() {
      return {
        boards: [defaultBoard()],
        activeBoardId: DEFAULT_BOARD_ID,
        cards: [],
        cardOrder: [],
        dimension: 'status',
        columnOrder: { priority: ['high', 'medium', 'low'], project: [] },
      };
    }

    function normalize(raw) {
      const base = defaultState();
      if (!raw || typeof raw !== 'object') return base;
      const boards = readBoards(raw);
      const boardIds = boards.map(function (b) { return b.id; });
      const seen = Object.create(null);
      const cards = [];
      const source = Array.isArray(raw.cards) ? raw.cards : [];
      source.forEach(function (c) {
        if (!c || typeof c !== 'object') return;
        const id = String(c.id || uid());
        if (seen[id]) return;
        seen[id] = 1;
        // 没有看板时不再兜底到 boardIds[0]，这些卡片直接丢弃（看板都没了）
        const boardId = boardIds.indexOf(c.boardId) >= 0 ? c.boardId : boardIds[0];
        if (!boardId) return;
        const columnIds = boards[boardIds.indexOf(boardId)].columns.map(function (x) { return x.id; });
        cards.push({
          id: id,
          boardId: boardId,
          title: String(c.title || ''),
          description: String(c.description || ''),
          status: columnIds.indexOf(c.status) >= 0 ? c.status : columnIds[0],
          priority: DIMS.priority.values.indexOf(c.priority) >= 0 ? c.priority : '',
          project: String(c.project || ''),
          owner: String(c.owner || ''),
          due: String(c.due || ''),
          note: String(c.note || ''),
          updatedAt: String(c.updatedAt || ''),
        });
      });
      const ids = cards.map(function (c) { return c.id; });
      const orderSeen = Object.create(null);
      const cardOrder = (Array.isArray(raw.cardOrder) ? raw.cardOrder : ids).filter(function (id) {
        if (ids.indexOf(id) < 0 || orderSeen[id]) return false;
        orderSeen[id] = 1;
        return true;
      });
      ids.forEach(function (id) { if (cardOrder.indexOf(id) < 0) cardOrder.push(id); });
      const dimension = Object.prototype.hasOwnProperty.call(DIMS, raw.dimension) ? raw.dimension : 'status';
      const columnOrder = {};
      Object.keys(DIMS).forEach(function (dim) {
        if (dim === 'status') return;
        const vals = DIMS[dim].values || projectValues(cards);
        const saved = raw.columnOrder && Array.isArray(raw.columnOrder[dim]) ? raw.columnOrder[dim] : [];
        const valSeen = Object.create(null);
        const order = saved.filter(function (v) {
          if (vals.indexOf(v) < 0 || valSeen[v]) return false;
          valSeen[v] = 1;
          return true;
        });
        vals.forEach(function (v) { if (order.indexOf(v) < 0) order.push(v); });
        columnOrder[dim] = order;
      });
      const activeBoardId = boardIds.indexOf(raw.activeBoardId) >= 0 ? raw.activeBoardId : (boardIds[0] || '');
      return { boards: boards, activeBoardId: activeBoardId, cards: cards, cardOrder: cardOrder, dimension: dimension, columnOrder: columnOrder };
    }

    function loadState() {
      try {
        const rawText = window.localStorage.getItem(STORAGE_KEY);
        return normalize(rawText ? JSON.parse(rawText) : null);
      } catch (_) {
        return defaultState();
      }
    }

    function saveState(state) {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
      catch (e) { if (window.console) console.error('kanban save failed', e); return false; }
    }

    function textOn(hex) {
      const n = parseInt(String(hex).slice(1), 16);
      const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      const lin = function (v) {
        v = v / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const onWhite = 1.05 / (lum + 0.05);
      const onInk = (lum + 0.05) / 0.0569;
      return onInk >= onWhite ? '#151515' : '#ffffff';
    }

    const CSS = [
      '.kb-root{display:flex;flex-direction:column;height:100%;box-sizing:border-box;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:inherit;overflow:hidden;position:relative;color-scheme:light dark}',
      '.kb-root :focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.kb-top{display:flex;align-items:center;gap:10px;padding:14px 18px 10px;flex-wrap:nowrap;min-width:0;border-bottom:1px solid var(--dsw-alias-border-l1)}',
      '.kb-boards{display:flex;align-items:center;gap:4px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}',
      '.kb-boards::-webkit-scrollbar{display:none}',
      '.kb-board-tab{display:flex;align-items:center;gap:4px;padding:5px 9px;border-radius:7px;font-size:13px;color:var(--dsw-alias-label-secondary);cursor:pointer;white-space:nowrap;border:1px solid transparent;max-width:220px}',
      '.kb-board-tab:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.kb-board-tab.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 34%,transparent);color:var(--dsw-alias-label-primary);font-weight:600}',
      '.kb-board-label{overflow:hidden;text-overflow:ellipsis}',
      '.kb-board-more{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;color:var(--dsw-alias-label-dimmed);font-size:0;line-height:1;border-radius:4px;font-family:inherit;cursor:pointer;opacity:0;transition:opacity .12s}',
      '.kb-board-tab:hover .kb-board-more,.kb-board-tab.active .kb-board-more,.kb-board-more:focus-visible{opacity:1}',
      '.kb-board-more:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.kb-menu{position:fixed;z-index:40;min-width:172px;max-height:calc(100vh - 16px);overflow:auto;padding:4px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 10px 28px rgba(0,0,0,.45)}',
      '.kb-menu-item{display:flex;align-items:center;gap:8px;width:100%;min-height:28px;padding:6px 10px;border:none;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;font-family:inherit;text-align:left;cursor:pointer;white-space:nowrap}',
      '.kb-menu-item:hover{background:var(--dsw-alias-interactive-bg-hover)}',
      '.kb-menu-item.danger{color:#e05252}',
      '.kb-menu-item:disabled,.kb-icon-btn:disabled,.kb-col-act:disabled,.kb-board-more:disabled{opacity:.42;cursor:default;background:transparent}',
      '.kb-menu-item:disabled:hover,.kb-icon-btn:disabled:hover,.kb-col-act:disabled:hover,.kb-board-more:disabled:hover{background:transparent}',
      '.kb-menu-item:focus-visible,.kb-icon-btn:focus-visible,.kb-col-act:focus-visible,.kb-board-more:focus-visible,.kb-board-add:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.kb-menu-item .kb-icon{flex:none;width:16px;height:16px;color:var(--dsw-alias-label-secondary)}',
      '.kb-menu-sep{height:1px;margin:4px 6px;background:var(--dsw-alias-border-l1)}',
      '.kb-board-input{font-size:13px;font-weight:600;padding:4px 8px;border-radius:7px;border:1px solid var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-family:inherit;width:130px}',
      '.kb-board-add{flex:none;width:auto;min-width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:6px;font-size:12px;line-height:1;cursor:pointer;font-family:inherit;white-space:nowrap}',
      '.kb-board-add:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-interactive-bg-hover)}',
      '.kb-search{flex:0 1 auto;min-width:0;margin-left:auto;display:flex;align-items:center;gap:6px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:6px;padding:4px 8px}',
      '.kb-search input{border:none;background:transparent;color:var(--dsw-alias-label-primary);font-size:13px;width:150px;min-width:0;max-width:150px;font-family:inherit}',
      '.kb-search input:focus{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.kb-search input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.8}',
      '.kb-search .kb-icon{flex:none;color:var(--dsw-alias-label-secondary)}',
      '.kb-toolbar{display:flex;align-items:center;gap:10px;padding:8px 18px;flex-wrap:wrap;border-bottom:1px solid var(--dsw-alias-border-l1)}',
      '.kb-tool{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--dsw-alias-label-secondary);background:transparent;border:none;padding:4px 8px;border-radius:5px;font-family:inherit}',
      '.kb-tool:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.kb-toolbar-history{display:inline-flex;align-items:center;gap:4px;margin-left:auto}',
      '.kb-toolbar-undo{width:28px;height:28px;border-radius:6px}',
      '.kb-saveerr{color:#e05252;font-size:12px}',
      '.kb-toast{position:absolute;right:18px;bottom:16px;z-index:35;display:flex;align-items:center;gap:12px;padding:8px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 6px 20px rgba(0,0,0,.4);font-size:12px;color:var(--dsw-alias-label-primary)}',
      '.kb-toast-undo{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;font-size:12px}',
      '.kb-main{display:flex;flex:1;min-height:0;position:relative}',
      '.kb-board-wrap{flex:1;overflow:auto;overflow-x:auto;overflow-y:auto;padding:12px 18px 18px;min-width:0;min-height:0;position:relative}',
      '.kb-board{display:flex;gap:12px;align-items:stretch;height:100%;min-height:100%;width:max-content;min-width:100%;box-sizing:border-box}',
      '.kb-col{flex:0 0 258px;min-width:220px;display:flex;flex-direction:column;height:auto;align-self:stretch;max-height:100%;min-height:0;position:relative}',
      '.kb-col.colbody-over .kb-col-body{outline:2px dashed color-mix(in srgb,var(--dsw-alias-brand-primary) 65%,transparent);outline-offset:-2px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-1))}',
      '.kb-col.kb-col-dragging{opacity:.5}',
      '.kb-col.kb-col-dragging .kb-col-head{cursor:grabbing}',
      '.kb-col.kb-col-dragging .kb-col-head:hover .kb-col-acts{opacity:0}',
      '.kb-drop-line{position:absolute;z-index:3;pointer-events:none;background:var(--dsw-alias-brand-primary);border-radius:1px}',
      '.kb-drop-line.h{left:-4px;right:-4px;height:2px}',
      '.kb-drop-line.h.top{top:-3px}',
      '.kb-drop-line.h.bottom{bottom:-3px}',
      '.kb-col-ph{position:absolute;top:0;bottom:0;width:2px;z-index:3;pointer-events:none;background:var(--dsw-alias-brand-primary);border-radius:1px}',
      '.kb-col-ph.ph-before{left:-2px}',
      '.kb-col-ph.ph-after{right:-2px}',
      '.kb-drop-dot{position:absolute;width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-brand-primary)}',
      '.kb-drop-line.h .kb-drop-dot{top:-2px}',
      '.kb-drop-line.h .kb-drop-dot.a{left:-3px}',
      '.kb-drop-line.h .kb-drop-dot.b{right:-3px}',
      '.kb-col-ph .kb-drop-dot{left:-2px}',
      '.kb-col-ph .kb-drop-dot.a{top:-3px}',
      '.kb-col-ph .kb-drop-dot.b{bottom:-3px}',
      '.kb-col-head{display:flex;align-items:center;gap:8px;padding:6px 8px;cursor:grab;user-select:none;border-radius:6px 6px 0 0;background:var(--dsw-alias-bg-layer-1)}',
      '.kb-col.colhead-over .kb-col-head{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-1))}',
      '.kb-badge{display:inline-flex;align-items:center;max-width:170px;overflow:hidden;text-overflow:ellipsis;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:600;white-space:nowrap}',
      '.kb-col-count{flex:none;font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary);white-space:nowrap;font-variant-numeric:tabular-nums}',
      '.kb-col-acts{display:inline-flex;flex:none;margin-left:auto;gap:2px;opacity:1;transition:opacity .12s}',
      '.kb-col-head:hover .kb-col-acts,.kb-col-acts:focus-within{opacity:1}',
      '.kb-col-act{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1;border-radius:4px;font-family:inherit;cursor:pointer}',
      '.kb-col-acts.has-more{opacity:1}',
      '.kb-col-head:not(:hover) .kb-col-acts.has-more:not(:focus-within) .kb-col-act:not([aria-haspopup]){opacity:0}',
      '.kb-col.kb-col-dragging .kb-col-acts.has-more{opacity:0}',
      '.kb-col-acts.has-more .kb-col-act[aria-haspopup]{color:var(--dsw-alias-label-primary)}',
      '.kb-col-act:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.kb-col-input{flex:1;min-width:0;font-size:12px;font-weight:600;padding:2px 8px;border-radius:10px;border:1px solid var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-family:inherit}',
      '.kb-col-ghost{flex:0 0 150px;min-width:150px}',
      '.kb-col-add{width:100%;padding:10px 8px;border:1px dashed var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:8px;font-size:12px;font-family:inherit;cursor:pointer}',
      '.kb-col-add:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1)}',
      '.kb-col-body{flex:1;overflow:auto;display:flex;flex-direction:column;gap:6px;padding:8px;background:var(--dsw-alias-bg-layer-1);border-radius:0 0 8px 8px;min-height:120px}',
      '.kb-card{position:relative;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 30%,var(--dsw-alias-border-l2));background:var(--dsw-alias-bg-layer-2);border-radius:6px;padding:8px 10px;cursor:grab;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:border-color .12s,box-shadow .12s,background .12s,opacity .12s;user-select:none}',
      '.kb-card.kb-anchor{animation:kb-anchor 1.4s ease-out}',
      '@keyframes kb-anchor{0%{box-shadow:0 0 0 2px var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-3)}100%{box-shadow:0 1px 2px rgba(0,0,0,.12);background:var(--dsw-alias-bg-layer-2)}}',
      '.kb-card:hover{border-color:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,var(--dsw-alias-border-l1));box-shadow:0 2px 8px rgba(0,0,0,.16)}',
      '.kb-card.selected{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,var(--dsw-alias-bg-layer-2));box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 60%,transparent),0 6px 16px rgba(0,0,0,.28)}',
      '.kb-card.selected:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,var(--dsw-alias-bg-layer-2));border-color:var(--dsw-alias-brand-primary)}',
      '.kb-card.selected .kb-card-title{color:var(--dsw-alias-label-primary);font-weight:600}',
      '.kb-card.kb-dragging{opacity:.4;cursor:grabbing;border-style:dashed}',
      '.kb-card.drag-over-top::before,.kb-card.drag-over-bottom::after{content:"";position:absolute;left:-4px;right:-4px;height:2px;border-radius:1px;background:var(--dsw-alias-brand-primary)}',
      '.kb-card.drag-over-top::before{top:-3px}',
      '.kb-card.drag-over-bottom::after{bottom:-3px}',
      '.kb-card-drop-dot{position:absolute;z-index:3;pointer-events:none;width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-brand-primary)}',
      '.kb-card-drop-dot.top{top:-5px}',
      '.kb-card-drop-dot.bottom{bottom:-5px}',
      '.kb-card-drop-dot.a{left:-7px}',
      '.kb-card-drop-dot.b{right:-7px}',
      '.kb-card:focus-visible{outline:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 70%,transparent);outline-offset:1px}',
      '.kb-card.selected:focus-visible{outline-offset:2px}',
      '.kb-card-title{font-size:13px;line-height:1.4;color:var(--dsw-alias-label-primary);word-break:break-word;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.kb-card.kb-filtered{opacity:.55;border-style:dashed}',
      '.kb-card.kb-untitled:not(.selected) .kb-card-title{font-weight:550}',
      '.kb-card-foot{display:flex;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap}',
      '.kb-chip{font-size:12px;font-weight:600;padding:1px 7px;border-radius:10px;white-space:nowrap}',
      '.kb-chip-plain{font-size:11px;padding:1px 6px;border-radius:10px;background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);white-space:nowrap}',
      '.kb-card-desc{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:4px;word-break:break-word;white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.kb-add{display:flex;align-items:center;gap:8px;min-height:34px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:7px;padding:7px 10px;font-size:13px;cursor:pointer;font-family:inherit;width:100%;justify-content:flex-start;transition:background .12s,color .12s}',
      '.kb-add:hover,.kb-add:focus-visible{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l1)}',
      '.kb-add-icon{display:grid;place-items:center;width:16px;height:16px;box-sizing:border-box;flex:none;border:1px solid currentColor;border-radius:50%;font-size:0}',
      '.kb-add-icon::before,.kb-add-icon::after{content:"";grid-area:1/1;background:currentColor;border-radius:1px}',
      '.kb-add-icon::before{width:6px;height:1.6px}',
      '.kb-add-icon::after{width:1.6px;height:6px}',
      '.kb-composer{display:flex;flex-direction:column;gap:6px;padding:9px 10px;border:1px solid var(--dsw-alias-brand-primary);border-radius:8px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent)}',
      '.kb-composer-input{width:100%;box-sizing:border-box;border:none;background:transparent;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.4;font-family:inherit;padding:2px;resize:none;min-height:22px}',
      '.kb-composer-input:focus{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;border-radius:4px}',
      '.kb-composer-input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.8}',
      '.kb-composer-hint{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.4}',
      '.kb-empty{font-size:12px;color:var(--dsw-alias-label-secondary);text-align:center;padding:14px 4px;opacity:.9}',
      '.kb-empty-boards{display:flex;flex-direction:column;align-items:center;gap:10px;padding:56px 16px;font-size:13px}',
      '.kb-empty-hint{font-size:12px;color:var(--dsw-alias-label-secondary);opacity:.85}',
      '.kb-empty-col{margin:auto;padding:8px 4px}',
      '.kb-empty-add{display:inline-flex;align-items:center;gap:5px;margin-top:8px;padding:5px 11px;min-height:24px;font-size:12px}',
      '.kb-side{width:320px;flex:0 0 320px;border-left:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);overflow:auto;display:flex;flex-direction:column}',
      '.kb-side-head{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--dsw-alias-border-l1);position:sticky;top:0;background:var(--dsw-alias-bg-layer-1);z-index:1}',
      '.kb-side-title{font-size:14px;font-weight:600;flex:1}',
      '.kb-icon-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:28px;min-height:28px;background:transparent;border:none;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:0;line-height:1;padding:0;border-radius:5px;font-family:inherit}',
      '.kb-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.kb-icon-btn.has-text{font-size:15px;padding:4px 8px}',
      '.kb-field{display:flex;flex-direction:column;gap:4px;padding:10px 14px;border-bottom:1px solid var(--dsw-alias-border-l1)}',
      '.kb-field-label{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--dsw-alias-label-secondary);font-weight:500}',
      '.kb-field-value{font-size:13px;color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:5px 7px;min-height:32px;background:var(--dsw-alias-bg-layer-2);width:100%;box-sizing:border-box;font-family:inherit}',
      '.kb-field-value:hover{border-color:color-mix(in srgb,var(--dsw-alias-label-primary) 26%,var(--dsw-alias-border-l2))}',
      '.kb-field-value:focus{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-base);outline:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent)}',
      'textarea.kb-field-value{min-height:76px;resize:vertical}',
      'select.kb-field-value{background:var(--dsw-alias-bg-layer-2);cursor:pointer;min-height:34px}',
      '.kb-side-head-acts{display:flex;align-items:center;gap:2px;margin-left:auto}',
      '.kb-danger-icon{color:#e05252}',
      '.kb-danger-icon:hover{background:rgba(224,82,82,.14);color:#f06b6b}',
      '.kb-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:28px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:6px;padding:6px 12px;font-size:13px;cursor:pointer;font-family:inherit}',
      '.kb-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}',
      '.kb-btn-primary{background:var(--dsw-alias-button-primary-fill);border-color:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}',
      '.kb-btn-primary:hover,.kb-btn-primary:focus-visible{background:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 84%,#000);border-color:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 84%,#000);box-shadow:0 2px 10px rgba(0,0,0,.35)}',
      '.kb-btn-danger{color:#e05252;border-color:#e0525266;background:transparent}',
      '.kb-select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:6px;padding:5px 8px;font-size:12px;font-family:inherit}',
      '.kb-select option,select.kb-field-value option{background-color:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}',
      '.kb-select option:checked,select.kb-field-value option:checked{background-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-primary)}',
      '.kb-select,.kb-field-value{color-scheme:inherit}',
      '.kb-icon{flex:none;width:16px;height:16px;display:block;color:currentColor}',
      '.kb-panel-icon{flex:none;width:20px;height:20px;display:block;color:currentColor}',
      '.kb-search-mark{background:rgba(232,163,61,.35);border-radius:2px}',
      '.kb-detail-title{font-size:17px;font-weight:600;line-height:1.35;color:var(--dsw-alias-label-primary);border:1px solid transparent;border-radius:5px;padding:5px 6px;min-height:36px;background:transparent;width:calc(100% - 16px);box-sizing:border-box;font-family:inherit;margin:0 8px;padding-left:12px}',
      '.kb-detail-title:hover{border-color:var(--dsw-alias-border-l2)}',
      '.kb-detail-title:focus{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-base);outline:none}',
      '.kb-detail-meta{font-size:12px;color:var(--dsw-alias-label-secondary);padding:6px 14px 0}',
      '.kb-static{font-size:13px;color:var(--dsw-alias-label-secondary);padding:5px 6px;min-height:32px;display:flex;align-items:center;flex-wrap:wrap;gap:4px}',
      '.kb-more{background:transparent;border:none;color:var(--dsw-alias-brand-primary);font-size:12px;cursor:pointer;padding:8px 14px;font-family:inherit;text-align:left}',
      '.kb-more-body{border-top:1px solid var(--dsw-alias-border-l1)}',
      '.kb-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.45);z-index:9;cursor:pointer}',
      '.kb-side.overlay{position:absolute;top:0;right:0;bottom:0;width:min(360px,92%);max-width:none;z-index:10;box-shadow:-8px 0 24px rgba(0,0,0,.35)}',
    ].join('\n');

    function columnDef(v, cols) {
      if (!Array.isArray(cols)) return null;
      return cols.find(function (c) { return c.id === v; }) || null;
    }
    function valueLabel(v, dim, cols) {
      if (dim === 'project') return v === '' ? t('ungrouped') : v;
      if (v === '') return t('ungrouped');
      const def = dim === 'status' ? columnDef(v, cols) : null;
      if (def) return def.label || (VALUE_LABEL[v] ? t(VALUE_LABEL[v]) : t('newColumn'));
      return VALUE_LABEL[v] ? t(VALUE_LABEL[v]) : v;
    }
    function columnColor(v, dim, cols) {
      if (dim === 'project') return PROJECT_COLORS[Math.abs(String(v).split('').reduce(function (a, c) { return a + c.charCodeAt(0); }, 0)) % PROJECT_COLORS.length];
      const def = dim === 'status' ? columnDef(v, cols) : null;
      if (def && def.color) return def.color;
      return VALUE_COLOR[v] || '#6b7785';
    }
    function highlight(text, q) {
      const s = String(text);
      if (!q) return s;
      const needle = String(q).toLowerCase();
      const lower = s.toLowerCase();
      const out = [];
      let from = 0, i = lower.indexOf(needle);
      while (i >= 0) {
        if (i > from) out.push(s.slice(from, i));
        out.push(h('mark', { key: 'm' + i, className: 'kb-search-mark' }, s.slice(i, i + needle.length)));
        from = i + needle.length;
        i = lower.indexOf(needle, from);
      }
      if (from < s.length) out.push(s.slice(from));
      return out.length ? out : s;
    }

    function KanbanPanel() {
      const [state, setState] = useState(null);
      const [selectedId, setSelectedId] = useState(null);
      const [query, setQuery] = useState('');
      const [dragOver, setDragOver] = useState(null);
      const [localeTick, setLocaleTick] = useState(0);
      const [canUndo, setCanUndo] = useState(false);
      const [canRedo, setCanRedo] = useState(false);
      const [saveError, setSaveError] = useState(false);
      const [anchor, setAnchor] = useState(null);
      const [newCardId, setNewCardId] = useState(null);
      const [showMore, setShowMore] = useState(true);
      const [narrow, setNarrow] = useState(false);
      const [colEdit, setColEdit] = useState(null);
      const [boardEdit, setBoardEdit] = useState(null);
      const [menu, setMenu] = useState(null);
      const [toast, setToast] = useState(null);
      const [composer, setComposer] = useState(null);
      const [draggingId, setDraggingId] = useState(null);
      const [draggingCol, setDraggingCol] = useState(null);
      const dragRef = useRef(null);
      const undoRef = useRef([]);
      const redoRef = useRef([]);
      const rootRef = useRef(null);
      const panelIdRef = useRef('kb_' + Math.random().toString(36).slice(2, 10));
      const menuTriggerRef = useRef(null);
      const composerDoneRef = useRef(false);

      useEffect(function () {
        setState(loadState());
      }, []);

      useEffect(function () {
        if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
        const applyExternal = function (text) {
          if (!text) return;
          let incoming = null;
          try { incoming = normalize(JSON.parse(text)); } catch (_) { return; }
          undoRef.current = [];
          redoRef.current = [];
          setCanUndo(false);
          setCanRedo(false);
          setToast(null);
          setMenu(null);
          setState(incoming);
          setSelectedId(function (id) {
            return id && incoming.cards.some(function (c) { return c.id === id; }) ? id : null;
          });
        };
        const onSync = function (e) {
          const d = e && e.detail;
          if (!d || d.source === panelIdRef.current) return;
          applyExternal(d.text);
        };
        const onStorage = function (e) {
          if (!e || e.key !== STORAGE_KEY) return;
          applyExternal(e.newValue);
        };
        window.addEventListener(SYNC_EVENT, onSync);
        window.addEventListener('storage', onStorage);
        return function () {
          window.removeEventListener(SYNC_EVENT, onSync);
          window.removeEventListener('storage', onStorage);
        };
      }, []);

      useEffect(function () {
        if (!toast || typeof window.setTimeout !== 'function') return;
        const id = window.setTimeout(function () { setToast(null); }, 5000);
        return function () { if (typeof window.clearTimeout === 'function') window.clearTimeout(id); };
      }, [toast]);

      useEffect(function () {
        if (!menu || typeof requestAnimationFrame !== 'function') return;
        const id = requestAnimationFrame(function () {
          const el = document.querySelector('.kb-menu .kb-menu-item:not(:disabled)');
          if (el && typeof el.focus === 'function') el.focus();
        });
        return function () { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id); };
      }, [menu ? menu.type + ':' + menu.id + ':' + (menu.sub || '') : null]);

      useEffect(function () {
        if (!_locale || !_locale.subscribe) return;
        return _locale.subscribe(function () {
          syncLocale(_locale);
          setLocaleTick(function (n) { return n + 1; });
        });
      }, []);
      void localeTick;

      useEffect(function () {
        if (!anchor || typeof requestAnimationFrame !== 'function') return;
        const id = anchor.id;
        requestAnimationFrame(function () {
          const el = rootRef.current && rootRef.current.querySelector('[data-card-id="' + id + '"]');
          if (el) { el.scrollIntoView({ block: 'nearest' }); el.focus(); }
        });
      }, [anchor]);

      useEffect(function () {
        const el = rootRef.current;
        if (typeof ResizeObserver !== 'function') {
          if (el || (typeof window !== 'undefined' && typeof window.matchMedia === 'function')) {
            const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(max-width:700px)') : null;
            const fn = function () { setNarrow(mq ? !!mq.matches : false); };
            fn();
            if (mq && mq.addEventListener) { mq.addEventListener('change', fn); return function () { mq.removeEventListener('change', fn); }; }
          }
          return;
        }
        if (!el) return;
        const ro = new ResizeObserver(function (entries) {
          const w = entries && entries[0] ? entries[0].contentRect.width : el.clientWidth;
          setNarrow(w < 700);
        });
        ro.observe(el);
        setNarrow(el.clientWidth < 700);
        return function () { ro.disconnect(); };
        // state 就绪后 rootRef 才挂上，依赖 !!state 让观察器在节点存在时重新绑定
      }, [!!state]);

      useEffect(function () {
        if (typeof window.addEventListener !== 'function') return;
        const clear = function () { dragRef.current = null; setDragOver(null); setDraggingId(null); setDraggingCol(null); };
        window.addEventListener('dragend', clear);
        window.addEventListener('drop', clear);
        return function () {
          window.removeEventListener('dragend', clear);
          window.removeEventListener('drop', clear);
        };
      }, []);

      useEffect(function () {
        if (!menu || typeof document.addEventListener !== 'function') return;
        const down = function (e) {
          const el = e.target;
          if (el && el.closest && el.closest('.kb-menu')) return;
          closeMenu(false);
        };
        const key = function (e) {
          if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
        };
        document.addEventListener('mousedown', down);
        document.addEventListener('keydown', key);
        return function () {
          document.removeEventListener('mousedown', down);
          document.removeEventListener('keydown', key);
        };
      }, [menu]);

      function commit(next, recordUndo, keepToast) {
        if (!keepToast) setToast(null);
        if (recordUndo !== false) {
          undoRef.current = undoRef.current.concat([state]).slice(-20);
          redoRef.current = [];
          setCanUndo(true);
          setCanRedo(false);
        }
        setState(next);
        const ok = saveState(next);
        setSaveError(!ok);
        if (ok) broadcastSync(panelIdRef.current, JSON.stringify(next));
      }
      function applyHistory(next, toastText) {
        setMenu(null);
        setState(next);
        const ok = saveState(next);
        setSaveError(!ok);
        if (ok) broadcastSync(panelIdRef.current, JSON.stringify(next));
        if (toastText) setToast({ text: toastText, undoable: false });
      }
      function undo() {
        if (!undoRef.current.length) return;
        const prev = undoRef.current[undoRef.current.length - 1];
        undoRef.current = undoRef.current.slice(0, -1);
        redoRef.current = redoRef.current.concat([state]);
        setCanUndo(undoRef.current.length > 0);
        setCanRedo(true);
        applyHistory(prev, t('undoDone'));
      }
      function redo() {
        if (!redoRef.current.length) return;
        const next = redoRef.current[redoRef.current.length - 1];
        redoRef.current = redoRef.current.slice(0, -1);
        undoRef.current = undoRef.current.concat([state]);
        setCanUndo(true);
        setCanRedo(redoRef.current.length > 0);
        applyHistory(next, t('redoDone'));
      }

      const dim = state && Object.prototype.hasOwnProperty.call(DIMS, state.dimension) ? state.dimension : 'status';
      const dimDef = DIMS[dim];
      const field = dimDef.field;
      const boards = state && Array.isArray(state.boards) ? state.boards : [];
      const activeId = boards.some(function (b) { return b.id === (state && state.activeBoardId); })
        ? state.activeBoardId
        : (boards[0] ? boards[0].id : '');
      const board = boards.find(function (b) { return b.id === activeId; }) || null;
      const colDefs = board && Array.isArray(board.columns) ? board.columns : [];
      const colIds = colDefs.map(function (c) { return c.id; });
      const baseValues = dim === 'status' ? colIds : (dimDef.values || projectValues(state ? state.cards : []));
      const hasBlank = dim === 'priority' && ((composer && composer.value === '') || (!!state && state.cards.some(function (c) {
        return board && c.boardId === board.id && !c.priority;
      })));
      const values = hasBlank ? baseValues.concat(['']) : baseValues;
      const columns = dim === 'status'
        ? colIds.slice()
        : (state && state.columnOrder && Array.isArray(state.columnOrder[dim]) ? state.columnOrder[dim].slice() : []);
      values.forEach(function (v) { if (columns.indexOf(v) < 0) columns.push(v); });

      function cardsOf(value) {
        if (!state || !board) return [];
        return state.cardOrder.map(function (id) {
          return state.cards.find(function (c) { return c.id === id; });
        }).filter(function (c) {
          if (!c || c.boardId !== board.id || c[field] !== value) return false;
          if (!query || c.id === newCardId) return true;
          return (c.title + ' ' + c.description + ' ' + c.project + ' ' + c.owner + ' ' + c.due).toLowerCase().indexOf(query.toLowerCase()) >= 0;
        });
      }
      function totalOf(value) {
        if (!state || !board) return 0;
        return state.cardOrder.filter(function (id) {
          const c = state.cards.find(function (x) { return x.id === id; });
          return c && c.boardId === board.id && c[field] === value;
        }).length;
      }
      function anyMatch() {
        if (!state || !board || !query) return true;
        return state.cards.some(function (c) {
          if (c.boardId !== board.id) return false;
          if (c.id === newCardId) return true;
          return (c.title + ' ' + c.description + ' ' + c.project + ' ' + c.owner + ' ' + c.due).toLowerCase().indexOf(query.toLowerCase()) >= 0;
        });
      }

      const selected = state && selectedId ? state.cards.find(function (c) { return c.id === selectedId; }) : null;

      function closeEditor() {
        if (selected) {
          const anchorId = selected.id;
          if (!String(selected.title || '').trim()) {
            commit(normalize(Object.assign({}, state, {
              cards: state.cards.map(function (c) {
                return c.id === anchorId ? Object.assign({}, c, { title: t('untitled') }) : c;
              }),
            })), false);
          }
          setAnchor({ id: anchorId, n: Date.now() });
        }
        setSelectedId(null);
        setShowMore(false);
        setNewCardId(null);
      }
      function openComposer(value, beforeId) {
        composerDoneRef.current = false;
        setComposer({ value: value, text: '', beforeId: beforeId || null });
        setSelectedId(null);
        setShowMore(false);
      }
      function cancelComposer() {
        composerDoneRef.current = true;
        setComposer(null);
      }
      function commitComposer(autoCreate) {
        if (!composer || composerDoneRef.current) return;
        if (!board) return;
        const raw = String(composer.text || '').trim();
        const title = raw || (autoCreate ? t('untitled') : '');
        if (!title) return;
        composerDoneRef.current = true;
        const clean = {
          id: uid(), boardId: board.id, title: title, description: '',
          status: dim === 'status' ? composer.value : colIds[0],
          priority: dim === 'priority' ? composer.value : '',
          project: dim === 'project' ? composer.value : '',
          owner: '', due: '', note: '', updatedAt: new Date().toISOString(),
        };
        const nextOrder = state.cardOrder.slice();
        const at = composer.beforeId ? nextOrder.indexOf(composer.beforeId) : -1;
        if (at >= 0) nextOrder.splice(at, 0, clean.id);
        else nextOrder.push(clean.id);
        commit(normalize(Object.assign({}, state, {
          cards: state.cards.concat([clean]),
          cardOrder: nextOrder,
        })));
        setComposer(null);
        setAnchor({ id: clean.id, n: Date.now() });
        setNewCardId(clean.id);
        if (!raw) setToast({ text: t('createdUntitled'), undoable: false });
      }
      function siblingAfter(card) {
        const siblings = state.cardOrder.map(function (id) {
          return state.cards.find(function (c) { return c.id === id; });
        }).filter(function (c) { return c && c.boardId === card.boardId && c[field] === card[field]; });
        const at = siblings.findIndex(function (c) { return c.id === card.id; });
        return at >= 0 && siblings[at + 1] ? siblings[at + 1].id : null;
      }
      function duplicateCard(id) {
        const src = state.cards.find(function (c) { return c.id === id; });
        if (!src) return;
        const copy = Object.assign({}, src, {
          id: uid(),
          title: (src.title || t('untitled')) + ' ' + t('copySuffix'),
          updatedAt: new Date().toISOString(),
        });
        const nextOrder = state.cardOrder.slice();
        const at = nextOrder.indexOf(id);
        nextOrder.splice(at < 0 ? nextOrder.length : at + 1, 0, copy.id);
        commit(normalize(Object.assign({}, state, {
          cards: state.cards.concat([copy]),
          cardOrder: nextOrder,
        })));
        setAnchor({ id: copy.id, n: Date.now() });
      }
      function removeCard(id) {
        commit(normalize(Object.assign({}, state, {
          cards: state.cards.filter(function (c) { return c.id !== id; }),
          cardOrder: state.cardOrder.filter(function (cid) { return cid !== id; }),
        })), undefined, true);
        setToast({ id: id, text: t('deletedToast') });
        if (selectedId === id) { setSelectedId(null); setShowMore(false); }
      }
      function duplicateBoard(id) {
        const src = boards.find(function (b) { return b.id === id; });
        if (!src) return;
        const newId = 'board_' + uid();
        const copies = state.cards.filter(function (c) { return c.boardId === id; }).map(function (c) {
          return Object.assign({}, c, { id: uid(), boardId: newId, updatedAt: new Date().toISOString() });
        });
        const boardCopy = {
          id: newId,
          title: (src.title || boardLabel(src, boards.indexOf(src))) + ' ' + t('copySuffix'),
          columns: (src.columns || defaultColumns()).map(function (c) { return Object.assign({}, c); }),
        };
        commit(normalize(Object.assign({}, state, {
          boards: state.boards.concat([boardCopy]),
          activeBoardId: newId,
          cards: state.cards.concat(copies),
          cardOrder: state.cardOrder.concat(copies.map(function (c) { return c.id; })),
        })));
        setSelectedId(null);
        setShowMore(false);
      }
      function openMenu(type, id, x, y) {
        const vw = typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 0;
        const vh = typeof window !== 'undefined' && window.innerHeight ? window.innerHeight : 0;
        if (!menu && typeof document !== 'undefined') menuTriggerRef.current = document.activeElement;
        setMenu({
          type: type, id: id,
          x: vw ? Math.max(8, Math.min(x || 0, vw - 190)) : (x || 0),
          y: vh ? Math.max(8, Math.min(y || 0, vh - 240)) : (y || 0),
        });
      }
      function menuAt(type, id, e) {
        if (e.preventDefault) e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
        openMenu(type, id, e.clientX || 0, e.clientY || 0);
      }
      function closeMenu(restoreFocus) {
        const el = menuTriggerRef.current;
        menuTriggerRef.current = null;
        setMenu(null);
        if (restoreFocus && el && typeof el.focus === 'function' && (!document.contains || document.contains(el))) {
          try { el.focus(); } catch (_) {}
        }
      }
      function menuItems() {
        if (!menu) return [];
        if (menu.sub === 'move') {
          const card = state.cards.find(function (c) { return c.id === menu.id; });
          if (!card) return [];
          const back = { label: t('back'), icon: 'back', keepOpen: true, run: function () {
            setMenu(function (prev) { return prev ? Object.assign({}, prev, { sub: null }) : prev; });
          } };
          const targets = columns.map(function (v) {
            return {
              label: valueLabel(v, dim, colDefs), icon: 'move',
              disabled: v === card[field],
              run: function () { applyMove(card.id, v, null, false, true); setAnchor({ id: card.id, n: Date.now() }); },
            };
          });
          return [back, { sep: true }].concat(targets);
        }
        if (menu.type === 'board') {
          const items = [
            { label: t('renameBoard'), icon: 'rename', run: function () { startBoardEdit(menu.id); } },
            { label: t('duplicate'), icon: 'duplicate', run: function () { duplicateBoard(menu.id); } },
          ];
          items.push({ sep: true });
          items.push({ label: t('deleteBoard'), icon: 'trash', danger: true, run: function () { removeBoard(menu.id); } });
          return items;
        }
        if (menu.type === 'column') {
          const addHere = { label: t('addHere'), icon: 'add', run: function () { openComposer(menu.id); } };
          if (dim !== 'status') return [addHere];
          const items = [addHere];
          if (columnDef(menu.id, colDefs)) {
            items.push({ sep: true }, { label: t('rename'), icon: 'rename', run: function () { startColumnEdit(menu.id); } });
          }
          if (colIds.indexOf(menu.id) >= 0 && columns.length > 1) {
            items.push({ sep: true }, { label: t('deleteColumn'), icon: 'trash', danger: true, run: function () { removeColumn(menu.id); } });
          }
          return items;
        }
        const card = state.cards.find(function (c) { return c.id === menu.id; });
        if (!card) return [];
        return [
          { label: t('openCard'), icon: 'open', run: function () { setSelectedId(card.id); setShowMore(false); } },
          { label: t('duplicate'), icon: 'duplicate', run: function () { duplicateCard(card.id); } },
          { label: t('moveTo'), icon: 'move', hasSub: true, run: function () {
            setMenu(function (prev) { return prev ? Object.assign({}, prev, { sub: 'move' }) : prev; });
          } },
          { sep: true },
          { label: t('insertAbove'), icon: 'insertAbove', run: function () { openComposer(card[field], card.id); } },
          { label: t('insertBelow'), icon: 'insertBelow', run: function () { openComposer(card[field], siblingAfter(card)); } },
          { sep: true },
          { label: t('removeCard'), icon: 'trash', danger: true, run: function () { removeCard(card.id); } },
        ];
      }
      function onMenuKeyDown(e) {
        const all = e.currentTarget && e.currentTarget.querySelectorAll
          ? e.currentTarget.querySelectorAll('.kb-menu-item:not(:disabled)') : [];
        const items = Array.prototype.slice.call(all);
        if (!items.length) return;
        const idx = items.indexOf(typeof document !== 'undefined' ? document.activeElement : null);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); e.stopPropagation();
          const step = e.key === 'ArrowDown' ? 1 : -1;
          items[idx < 0 ? 0 : (idx + step + items.length) % items.length].focus();
        } else if (e.key === 'Home' || e.key === 'End') {
          e.preventDefault(); e.stopPropagation();
          items[e.key === 'Home' ? 0 : items.length - 1].focus();
        } else if (e.key === 'ArrowRight') {
          const cur = idx >= 0 ? items[idx] : null;
          if (cur && cur.getAttribute('data-hassub') === '1') {
            e.preventDefault(); e.stopPropagation(); cur.click();
          }
        } else if (e.key === 'ArrowLeft') {
          if (menu && menu.sub) {
            e.preventDefault(); e.stopPropagation();
            setMenu(function (prev) { return prev ? Object.assign({}, prev, { sub: null }) : prev; });
          }
        }
      }
      function updateSelected(patch, recordUndo) {
        if (!selected) return;
        commit(normalize(Object.assign({}, state, {
          cards: state.cards.map(function (c) { return c.id === selected.id ? Object.assign({}, c, patch, { updatedAt: new Date().toISOString() }) : c; }),
        })), recordUndo === true);
      }
      function deleteSelected() {
        if (selected) removeCard(selected.id);
      }

      function startColumnEdit(value) {
        const def = columnDef(value, colDefs);
        setColEdit({ id: value, draft: def ? def.label : '' });
      }
      function withColumns(nextCols) {
        return Object.assign({}, state, {
          boards: boards.map(function (b) {
            return board && b.id === board.id ? Object.assign({}, b, { columns: nextCols }) : b;
          }),
        });
      }
      function addColumn() {
        if (!state) return;
        const id = 'col_' + uid();
        const nextCols = colDefs.concat([{ id: id, label: '', color: PROJECT_COLORS[colDefs.length % PROJECT_COLORS.length] }]);
        commit(normalize(withColumns(nextCols)));
        setColEdit({ id: id, draft: '' });
      }
      function commitColumnLabel(id, draft) {
        if (!colEdit || colEdit.id !== id) return;
        const label = String(draft || '').trim();
        const nextCols = colDefs.map(function (c) {
          if (c.id !== id) return c;
          return Object.assign({}, c, { label: label || (VALUE_LABEL[id] ? '' : t('newColumn')) });
        });
        setColEdit(null);
        commit(normalize(withColumns(nextCols)));
      }
      function removeColumn(value) {
        if (!state || colDefs.length <= 1 || colIds.indexOf(value) < 0) return;
        if (typeof window.confirm !== 'function' || !window.confirm(t('confirmDeleteColumn'))) return;
        const rest = colDefs.filter(function (c) { return c.id !== value; });
        const fallback = rest[0].id;
        commit(normalize(Object.assign({}, withColumns(rest), {
          cards: state.cards.map(function (c) {
            return board && c.boardId === board.id && c.status === value ? Object.assign({}, c, { status: fallback, updatedAt: new Date().toISOString() }) : c;
          }),
        })));
        if (colEdit && colEdit.id === value) setColEdit(null);
      }
      function moveColumn(srcValue, targetValue, insertAfter) {
        const moved = columnDef(srcValue, colDefs);
        if (!moved) return;
        const rest = colDefs.filter(function (c) { return c.id !== srcValue; });
        const ti = rest.findIndex(function (c) { return c.id === targetValue; });
        rest.splice(ti >= 0 ? ti + (insertAfter ? 1 : 0) : rest.length, 0, moved);
        commit(normalize(withColumns(rest)));
      }

      function setActiveBoard(id) {
        if (!state || !id || (board && id === board.id)) return;
        const sel = selectedId ? state.cards.find(function (c) { return c.id === selectedId; }) : null;
        if (sel && sel.boardId !== id) { setSelectedId(null); setShowMore(false); }
        setBoardEdit(null);
        setColEdit(null);
        setComposer(null);
        setMenu(null);
        commit(Object.assign({}, state, { activeBoardId: id }), false);
      }
      function startBoardEdit(id) {
        const b = boards.find(function (x) { return x.id === id; });
        setBoardEdit({ id: id, draft: b ? b.title : '' });
      }
      function commitBoardTitle(id, draft) {
        if (!boardEdit || boardEdit.id !== id) return;
        const title = String(draft || '').trim();
        setBoardEdit(null);
        commit(normalize(Object.assign({}, state, {
          boards: boards.map(function (b) { return b.id === id ? Object.assign({}, b, { title: title }) : b; }),
        })));
      }
      function addBoard() {
        if (!state) return;
        const id = 'b_' + uid();
        commit(normalize(Object.assign({}, state, {
          boards: boards.concat([{ id: id, title: '', columns: defaultColumns() }]),
          activeBoardId: id,
        })));
        setBoardEdit({ id: id, draft: '' });
      }
      function removeBoard(id) {
        if (!state) return;
        if (window.confirm && !window.confirm(t('confirmDeleteBoard'))) return;
        const rest = boards.filter(function (b) { return b.id !== id; });
        const drop = Object.create(null);
        state.cards.forEach(function (c) { if (c.boardId === id) drop[c.id] = 1; });
        commit(normalize(Object.assign({}, state, {
          boards: rest,
          activeBoardId: id === (board && board.id) ? (rest[0] ? rest[0].id : '') : (board ? board.id : ''),
          cards: state.cards.filter(function (c) { return !drop[c.id]; }),
          cardOrder: state.cardOrder.filter(function (cid) { return !drop[cid]; }),
        })));
        if (boardEdit && boardEdit.id === id) setBoardEdit(null);
        if (selectedId && drop[selectedId]) { setSelectedId(null); setShowMore(false); }
      }

      function applyMove(srcId, value, targetId, insertAfter, append) {
        const next = Object.assign({}, state, {
          cards: state.cards.map(function (c) { return Object.assign({}, c); }),
          cardOrder: state.cardOrder.slice(),
        });
        const card = next.cards.find(function (c) { return c.id === srcId; });
        if (!card) return;
        card[field] = value;
        next.cardOrder = next.cardOrder.filter(function (id) { return id !== srcId; });
        if (targetId) {
          const ti = next.cardOrder.indexOf(targetId);
          if (ti >= 0) next.cardOrder.splice(ti + (insertAfter ? 1 : 0), 0, srcId);
          else next.cardOrder.push(srcId);
        } else if (append) next.cardOrder.push(srcId);
        else next.cardOrder.unshift(srcId);
        commit(next);
      }
      function onCardDragStart(e, card) {
        dragRef.current = { type: 'card', id: card.id, half: 'top' };
        setDragOver(null);
        setDraggingId(card.id);
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', card.id); } catch (_) {}
      }
      function blankDragImage(e) {
        if (!e.dataTransfer || typeof e.dataTransfer.setDragImage !== 'function') return;
        if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;
        const node = document.createElement('div');
        node.style.cssText = 'position:fixed;top:-1000px;left:-1000px;width:1px;height:1px;opacity:0;pointer-events:none';
        if (document.body) document.body.appendChild(node);
        try { e.dataTransfer.setDragImage(node, 0, 0); } catch (_) {}
        setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 0);
      }
      function columnDragImage(e) {
        const dt = e.dataTransfer;
        if (!dt || typeof dt.setDragImage !== 'function') return;
        if (typeof document === 'undefined' || typeof document.createElement !== 'function' || !document.body) return;
        let colEl = null;
        try { if (e.currentTarget && typeof e.currentTarget.closest === 'function') colEl = e.currentTarget.closest('.kb-col'); } catch (_) {}
        if (!colEl || typeof colEl.cloneNode !== 'function') { blankDragImage(e); return; }
        const rect = typeof colEl.getBoundingClientRect === 'function' ? colEl.getBoundingClientRect() : { left: 0, top: 0, width: 258, height: 300 };
        const ghost = colEl.cloneNode(true);
        if (ghost.classList && ghost.classList.remove) ghost.classList.remove('kb-col-dragging');
        ghost.style.position = 'fixed';
        ghost.style.left = '0';
        ghost.style.top = '-10000px';
        ghost.style.margin = '0';
        ghost.style.pointerEvents = 'none';
        ghost.style.opacity = '1';
        ghost.style.width = Math.round(rect.width) + 'px';
        ghost.style.height = Math.round(rect.height) + 'px';
        ghost.style.overflow = 'hidden';
        document.body.appendChild(ghost);
        const dx = Math.max(20, Math.min(rect.width - 12, (e.clientX || 0) - rect.left));
        const dy = Math.max(12, Math.min(rect.height - 12, (e.clientY || 0) - rect.top));
        try { dt.setDragImage(ghost, dx, dy); } catch (_) {}
        setTimeout(function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 0);
      }
      function onColDragStart(e, value) {
        dragRef.current = { type: 'column', value: value, half: 'before' };
        setDragOver(null);
        setDraggingCol(value);
        columnDragImage(e);
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', value); } catch (_) {}
      }
      function onDragEnd() { dragRef.current = null; setDragOver(null); setDraggingId(null); setDraggingCol(null); }
      function allowDrop(e) { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'; }

      function onCardDrop(e, targetCard, columnValue) {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(null);
        setDraggingId(null);
        setDraggingCol(null);
        const src = dragRef.current;
        dragRef.current = null;
        if (!src || src.type !== 'card' || src.id === targetCard.id) return;
        applyMove(src.id, columnValue, targetCard.id, src.half === 'bottom', false);
      }
      function onColBodyDrop(e, columnValue) {
        e.preventDefault();
        setDragOver(null);
        setDraggingId(null);
        setDraggingCol(null);
        const src = dragRef.current;
        dragRef.current = null;
        if (!src || src.type !== 'card') return;
        const card = state.cards.find(function (c) { return c.id === src.id; });
        if (!card || card[field] === columnValue) return;
        applyMove(src.id, columnValue, null, false, true);
      }
      function onColDrop(e, columnValue) {
        e.preventDefault();
        e.stopPropagation();
        const src = dragRef.current;
        if (src && src.type === 'card') { onColBodyDrop(e, columnValue); return; }
        if (!src || src.type !== 'column') return;
        applyColumnMove(src.value, columnValue, src.half === 'after');
      }
      function applyColumnMove(srcValue, columnValue, after) {
        setDragOver(null);
        dragRef.current = null;
        if (!srcValue || srcValue === columnValue) return;
        if (dim === 'status') { moveColumn(srcValue, columnValue, after); return; }
        const next = Object.assign({}, state, { columnOrder: Object.assign({}, state.columnOrder) });
        const order = next.columnOrder[dim].filter(function (v) { return v !== srcValue; });
        const ti = order.indexOf(columnValue);
        if (ti >= 0) order.splice(ti + (after ? 1 : 0), 0, srcValue);
        else order.push(srcValue);
        next.columnOrder[dim] = order;
        commit(next);
      }
      function lastColumnValue() {
        return columns.length ? columns[columns.length - 1] : null;
      }
      function onCardKeyDown(e, card, value, list) {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          e.stopPropagation();
          const r = e.currentTarget && typeof e.currentTarget.getBoundingClientRect === 'function'
            ? e.currentTarget.getBoundingClientRect() : null;
          openMenu('card', card.id, r ? r.left + 4 : 0, r ? r.bottom + 4 : 0);
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setSelectedId(card.id);
          return;
        }
        if (!e.ctrlKey && !e.metaKey) return;
        const ci = columns.indexOf(value);
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          const ni = e.key === 'ArrowLeft' ? ci - 1 : ci + 1;
          if (ni < 0 || ni >= columns.length) return;
          e.preventDefault();
          applyMove(card.id, columns[ni], null, false, true);
          setAnchor({ id: card.id, n: Date.now() });
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          const i = list.findIndex(function (c) { return c.id === card.id; });
          const ni = i + (e.key === 'ArrowUp' ? -1 : 1);
          if (ni < 0 || ni >= list.length) return;
          e.preventDefault();
          const before = e.key === 'ArrowUp';
          applyMove(card.id, value, before ? list[ni].id : list[ni].id, !before, false);
          setAnchor({ id: card.id, n: Date.now() });
        }
      }
      const undoFnRef = useRef(null);
      undoFnRef.current = undo;
      const redoFnRef = useRef(null);
      redoFnRef.current = redo;
      useEffect(function () {
        if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') return;
        const onKey = function (e) {
          if (!(e.ctrlKey || e.metaKey)) return;
          const k = String(e.key || '').toLowerCase();
          if (k !== 'z' && k !== 'y') return;
          const t = e.target;
          if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
          e.preventDefault();
          if (k === 'y' || (k === 'z' && e.shiftKey)) redoFnRef.current();
          else undoFnRef.current();
        };
        document.addEventListener('keydown', onKey);
        return function () { document.removeEventListener('keydown', onKey); };
      }, [canUndo, canRedo]);

      function setDim(nextDim) {
        setComposer(null);
        setMenu(null);
        commit(Object.assign({}, state, { dimension: nextDim }));
        setSelectedId(null);
      }

      function fieldRow(label, control) {
        return h('div', { className: 'kb-field' },
          h('div', { className: 'kb-field-label' }, label), control);
      }
      function textInput(prop, placeholder) {
        return h('input', {
          className: 'kb-field-value', value: selected[prop] || '', placeholder: placeholder || '',
          onChange: function (e) { const p = {}; p[prop] = e.target.value; updateSelected(p); },
        });
      }
      function selectInput(prop, opts, allowEmpty) {
        const list = opts.map(function (v) { return h('option', { key: v, value: v }, valueLabel(v, prop, colDefs)); });
        if (allowEmpty) list.unshift(h('option', { key: '__none', value: '' }, t('choose')));
        return h('select', {
          className: 'kb-field-value', value: selected[prop] || '',
          onChange: function (e) { const p = {}; p[prop] = e.target.value; updateSelected(p, true); },
        }, list);
      }
      function composerNode() {
        if (!composer) return null;
        return h('div', { className: 'kb-composer', key: 'composer' },
          h('input', {
            className: 'kb-composer-input', autoFocus: true, value: composer.text,
            placeholder: t('untitled'), 'aria-label': t('cardTitle'),
            onInput: function (e) { setComposer({ value: composer.value, text: e.target.value, beforeId: composer.beforeId }); },
            onBlur: function () { commitComposer(true); },
            onKeyDown: function (e) {
              if (e.key === 'Enter') {
                if (e.nativeEvent && e.nativeEvent.isComposing) return;
                e.preventDefault();
                e.stopPropagation();
                commitComposer(true);
                return;
              }
              if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelComposer(); return; }
              e.stopPropagation();
            },
          }),
          h('div', { className: 'kb-composer-hint' }, t('composerHint')),
        );
      }

      if (!state) return h('div', { className: 'kb-root', role: 'status', 'aria-live': 'polite' }, h('style', null, CSS), h('div', null, t('loading')));

      const side = selected ? h('div', { className: 'kb-side' + (narrow ? ' overlay' : ''), role: 'region', 'aria-label': t('fields') },
        h('div', { className: 'kb-side-head',
          onContextMenu: function (e) { menuAt('card', selected.id, e); },
        },
          h('span', { className: 'kb-side-title' }, t('fields')),
          h('div', { className: 'kb-side-head-acts' },
            h('button', { className: 'kb-icon-btn kb-danger-icon', title: t('removeCard'), 'aria-label': t('removeCard'), onClick: deleteSelected }, h(Icon, { name: 'trash' })),
            h('button', { className: 'kb-icon-btn', title: t('close'), 'aria-label': t('close'), onClick: closeEditor }, h(Icon, { name: 'close' })),
          ),
        ),
        h('input', {
          className: 'kb-detail-title', value: selected.title || '', placeholder: t('cardTitle'), 'aria-label': t('cardTitle'),
          onChange: function (e) { updateSelected({ title: e.target.value }); },
        }),
        selected.updatedAt ? h('div', { className: 'kb-detail-meta' }, t('updated') + (dict === en ? ': ' : '：') + selected.updatedAt) : null,
        fieldRow(t('status'), selectInput('status', colIds)),
        fieldRow(t('priority'), selectInput('priority', DIMS.priority.values, true)),
        fieldRow(t('project'), textInput('project', t('addProject'))),
        h('button', {
          className: 'kb-more', 'aria-expanded': showMore ? 'true' : 'false',
          onClick: function () { setShowMore(function (v) { return !v; }); },
        }, (showMore ? '▾ ' : '▸ ') + t('more')),
        showMore ? h('div', { className: 'kb-more-body' },
          fieldRow(t('owner'), textInput('owner', t('owner'))),
          fieldRow(t('due'), textInput('due', 'YYYY-MM-DD')),
          fieldRow(t('description'), h('textarea', { className: 'kb-field-value', value: selected.description || '', placeholder: t('description'), onChange: function (e) { updateSelected({ description: e.target.value }); } })),
          fieldRow(t('note'), h('textarea', { className: 'kb-field-value', value: selected.note || '', placeholder: t('note'), onChange: function (e) { updateSelected({ note: e.target.value }); } })),
        ) : null,
      ) : null;

      const showNoMatch = query && !composer && !anyMatch();
      return h('div', { className: 'kb-root', ref: rootRef },
        h('style', null, CSS),
        selected && narrow ? h('div', { className: 'kb-backdrop', onClick: closeEditor, 'aria-hidden': 'true' }) : null,
        menu ? h('div', {
          className: 'kb-menu',
          role: 'menu',
          'aria-label': menu.type === 'board' ? t('boardMenu') : (menu.type === 'column' ? t('columnMenu') : t('cardMenu')),
          style: { left: menu.x + 'px', top: menu.y + 'px' },
          onKeyDown: onMenuKeyDown,
        }, menuItems().map(function (item, i) {
          return item.sep
            ? h('div', { key: 'sep' + i, className: 'kb-menu-sep' })
            : h('button', {
              key: 'item' + i, role: 'menuitem', type: 'button',
              className: 'kb-menu-item' + (item.danger ? ' danger' : ''),
              disabled: !!item.disabled,
              title: item.label,
              'aria-label': item.label,
              'data-hassub': item.hasSub ? '1' : undefined,
              onClick: function () {
                if (item.hasSub || item.keepOpen) { item.run(); return; }
                closeMenu(true);
                item.run();
              },
            }, h(Icon, { name: item.icon || 'more' }), h('span', null, item.label));
        })) : null,
        toast ? h('div', { className: 'kb-toast', role: 'status' },
          h('span', null, toast.text),
          toast.undoable === false ? null : h('button', {
            className: 'kb-btn kb-toast-undo', title: t('undo'),
            onClick: function () { undo(); },
          }, h(Icon, { name: 'undo' }), h('span', null, t('undo'))),
        ) : null,
        h('div', { className: 'kb-top' },
          h('div', { className: 'kb-boards', role: 'tablist', 'aria-label': t('title'),
            onContextMenu: function (e) { if (board) menuAt('board', board.id, e); },
          },
            boards.map(function (b, i) {
              const active = !!board && b.id === board.id;
              if (boardEdit && boardEdit.id === b.id) {
                return h('input', {
                  key: b.id, className: 'kb-board-input', value: boardEdit.draft, autoFocus: true,
                  'aria-label': t('renameBoard'), placeholder: t('newBoard'),
                  onInput: function (e) { setBoardEdit({ id: b.id, draft: e.target.value }); },
                  onKeyDown: function (e) {
                    if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); return; }
                    if (e.key === 'Escape') { e.preventDefault(); setBoardEdit(null); return; }
                    e.stopPropagation();
                  },
                  onBlur: function (e) {
                    const to = e.relatedTarget;
                    if (to && to.closest && (to.closest('.kb-menu') || to.closest('.kb-board-more'))) return;
                    commitBoardTitle(b.id, boardEdit.draft);
                  },
                });
              }
              return h('div', {
                key: b.id,
                className: 'kb-board-tab' + (active ? ' active' : ''),
                role: 'tab', 'aria-selected': active, tabIndex: 0,
                onClick: function () { setActiveBoard(b.id); },
                onDoubleClick: function () { startBoardEdit(b.id); },
                onContextMenu: function (e) {
                  if (e.preventDefault) e.preventDefault();
                  e.stopPropagation();
                  const r = e.currentTarget && typeof e.currentTarget.getBoundingClientRect === 'function'
                    ? e.currentTarget.getBoundingClientRect() : { left: 0, bottom: 0 };
                  openMenu('board', b.id, e.clientX || r.left, e.clientY || r.bottom + 4);
                },
                onKeyDown: function (e) {
                  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveBoard(b.id); return; }
                  if (e.key === 'F2') { e.preventDefault(); startBoardEdit(b.id); return; }
                  if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
                    e.preventDefault(); e.stopPropagation();
                    const r = e.currentTarget && typeof e.currentTarget.getBoundingClientRect === 'function'
                      ? e.currentTarget.getBoundingClientRect() : { left: 0, bottom: 0 };
                    openMenu('board', b.id, r.left, r.bottom + 4);
                    return;
                  }
                  e.stopPropagation();
                },
              },
                h('span', { className: 'kb-board-label' }, boardLabel(b, i)),
                active ? h('button', {
                  className: 'kb-board-more',
                  title: t('boardMenu'),
                  'aria-label': t('boardMenu'),
                  'aria-haspopup': 'menu',
                  onClick: function (e) {
                    e.stopPropagation();
                    const r = e.currentTarget && e.currentTarget.getBoundingClientRect
                      ? e.currentTarget.getBoundingClientRect() : { left: 0, bottom: 0 };
                    openMenu('board', b.id, r.left, r.bottom + 4);
                  },
                }, h(Icon, { name: 'more' })) : null,
              );
            }),
            h('button', { className: 'kb-board-add', title: t('addBoard'), 'aria-label': t('addBoard'), onClick: addBoard }, h(Icon, { name: 'add' }), h('span', null, t('addBoard'))),
          ),
          h('div', { className: 'kb-search' },
            h(SearchIcon, null),
            h('input', { value: query, placeholder: t('search'), 'aria-label': t('search'), disabled: !board, onChange: function (e) { setQuery(e.target.value); } }),
            query ? h('button', { className: 'kb-icon-btn', title: t('clearSearch'), 'aria-label': t('clearSearch'), onClick: function () { setQuery(''); } }, h(Icon, { name: 'close' })) : null,
          ),
        ),
        h('div', { className: 'kb-toolbar' },
          h('span', { className: 'kb-tool' }, t('dimension') + (dict === en ? ': ' : '：')),
          h('select', { className: 'kb-select', 'aria-label': t('dimension'), value: dim, disabled: !board, onChange: function (e) { setDim(e.target.value); } },
            Object.keys(DIMS).map(function (d) { return h('option', { key: d, value: d }, t(DIMS[d].labelKey)); })),
          saveError ? h('span', { className: 'kb-saveerr', role: 'alert' }, t('saveError')) : null,
          h('div', { className: 'kb-toolbar-history' },
            h('button', {
              className: 'kb-icon-btn kb-toolbar-undo',
              title: t('undo') + ' (Ctrl+Z)', 'aria-label': t('undo'),
              disabled: !canUndo, onClick: undo,
            }, h(Icon, { name: 'undo' })),
            h('button', {
              className: 'kb-icon-btn kb-toolbar-redo',
              title: t('redo') + ' (Ctrl+Shift+Z)', 'aria-label': t('redo'),
              disabled: !canRedo, onClick: redo,
            }, h(Icon, { name: 'redo' })),
          ),
        ),
        h('div', { className: 'kb-main' },
          h('div', {
              className: 'kb-board-wrap',
              onContextMenu: function (e) { if (board) menuAt('board', board.id, e); },
              onDragOver: function (e) {
                allowDrop(e);
                const el = e.currentTarget;
                const src = dragRef.current;
                if (!el || !src) return;
                const r = el.getBoundingClientRect();
                if (e.clientX > r.right - 64) el.scrollLeft += 18;
                else if (e.clientX < r.left + 64) el.scrollLeft -= 18;
                // 空白区（最后一列右侧）也是合法落点：列拖拽追加到末尾
                if (src.type === 'column') {
                  const last = lastColumnValue();
                  const overCol = e.target && e.target.closest && e.target.closest('.kb-col');
                  if (last && src.value !== last && !overCol) {
                    src.half = 'after';
                    const key = 'colhead:' + last + ':after';
                    if (dragOver !== key) setDragOver(key);
                  }
                }
              },
              onDrop: function (e) {
                const src = dragRef.current;
                if (!src || src.type !== 'column') return;
                const last = lastColumnValue();
                if (!last || src.value === last) return;
                e.preventDefault();
                applyColumnMove(src.value, last, true);
              },
              onDragLeave: function (e) {
                const to = e.relatedTarget;
                if (to && e.currentTarget.contains(to)) return;
                setDragOver(null);
              },
            },
            showNoMatch ? h('div', { className: 'kb-empty' },
              h('div', null, t('noMatch')),
              h('button', {
                className: 'kb-btn kb-btn-primary kb-empty-add',
                onClick: function () { openComposer(columns[0]); },
              }, h(Icon, { name: 'add' }), h('span', null, t('addFromEmpty'))),
            ) : null,
            !board ? h('div', { className: 'kb-empty kb-empty-boards' },
              h('div', null, t('noBoards')),
              h('div', { className: 'kb-empty-hint' }, t('noBoardsHint')),
              h('button', {
                className: 'kb-btn kb-btn-primary kb-empty-add',
                onClick: addBoard,
              }, h(Icon, { name: 'add' }), h('span', null, t('addBoard'))),
            ) : null,
             h('div', { className: 'kb-board' },
                board ? columns.map(function (value) {
                  const list = cardsOf(value);
                  const total = totalOf(value);
                  const count = query ? (list.length + '/' + total) : String(total);
                  const countText = count + (dict === en ? ' ' + (!query && total === 1 ? 'item' : t('items')) : t('items'));
                  const editing = !!(colEdit && colEdit.id === value);
                  const hereAt = function (beforeId) {
                    return !!composer && composer.value === value && (composer.beforeId || null) === (beforeId || null);
                  };
                  const colHeadKey = 'colhead:' + value + ':';
                  const colOver = !!(dragOver && dragOver.indexOf(colHeadKey) === 0);
                  const colHalf = colOver ? (dragOver.slice(colHeadKey.length) === 'after' ? 'after' : 'before') : '';
                  const node = h('div', {
                    key: value,
                    className: 'kb-col'
                      + (draggingCol === value ? ' kb-col-dragging' : '')
                      + (dragOver === 'colbody:' + value ? ' colbody-over' : '')
                      + (colOver ? ' colhead-over' : ''),
                    role: 'region', 'aria-label': valueLabel(value, dim, colDefs),
                    onDragOver: function (e) {
                      allowDrop(e);
                      const src = dragRef.current;
                      if (!src) return;
                      if (src.type === 'card') {
                        if (dragOver !== 'colbody:' + value) setDragOver('colbody:' + value);
                      } else if (src.type === 'column') {
                        if (src.value === value) { if (dragOver !== null) setDragOver(null); return; }
                        // 按指针相对列竖直中线分前后半区，右半区=插到该列之后（支持插到最右末尾）
                        const rect = e.currentTarget.getBoundingClientRect();
                        const half = e.clientX > rect.left + rect.width / 2 ? 'after' : 'before';
                        src.half = half;
                        const key = colHeadKey + half;
                        if (dragOver !== key) setDragOver(key);
                      }
                    },
                    onDragLeave: function () {
                      const src = dragRef.current;
                      if (!src) return;
                      if (src.type === 'card') {
                        setDragOver(function (prev) {
                          return (prev === 'colbody:' + value || prev === colHeadKey + 'before' || prev === colHeadKey + 'after') ? null : prev;
                        });
                        return;
                      }
                      setDragOver(function (prev) { return prev === colHeadKey + 'before' || prev === colHeadKey + 'after' ? null : prev; });
                    },
                    onDrop: function (e) { onColDrop(e, value); },
                  },
                    colOver ? h('div', {
                      key: 'ph',
                      className: 'kb-col-ph ph-' + colHalf,
                      'aria-hidden': 'true',
                      onDragOver: function (e) { allowDrop(e); if (dragOver !== colHeadKey + colHalf) setDragOver(colHeadKey + colHalf); },
                      onDrop: function (e) { onColDrop(e, value); },
                    },
                      h('span', { className: 'kb-drop-dot a' }),
                      h('span', { className: 'kb-drop-dot b' }),
                    ) : null,
                    h('div', {
                      className: 'kb-col-head',
                      draggable: !editing,
                      onDragStart: function (e) { if (editing) return; onColDragStart(e, value); },
                      onDragEnd: onDragEnd,
                      onKeyDown: function (e) {
                        if (e.key !== 'ContextMenu' && !(e.shiftKey && e.key === 'F10')) return;
                        e.preventDefault();
                        e.stopPropagation();
                        const r = e.currentTarget.getBoundingClientRect();
                        openMenu('column', value, r.left, r.bottom + 4);
                      },
                      onDragOver: allowDrop,
                      onDrop: function (e) { onColDrop(e, value); },
                      onContextMenu: function (e) {
                        if (e.preventDefault) e.preventDefault();
                        e.stopPropagation();
                        const r = e.currentTarget && typeof e.currentTarget.getBoundingClientRect === 'function'
                          ? e.currentTarget.getBoundingClientRect() : { left: 0, bottom: 0 };
                        openMenu('column', value, e.clientX || r.left, e.clientY || r.bottom + 4);
                      },
                    },
                      editing
                        ? h('input', {
                          className: 'kb-col-input',
                          value: colEdit.draft,
                          autoFocus: true,
                          placeholder: t('newColumn'),
                          onInput: function (e) { setColEdit({ id: value, draft: e.target.value }); },
                          onKeyDown: function (e) {
                            if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); return; }
                            if (e.key === 'Escape') { e.preventDefault(); setColEdit(null); return; }
                            e.stopPropagation();
                          },
                          onBlur: function (e) {
                            const to = e.relatedTarget;
                            if (to && to.closest && to.closest('.kb-col-acts')) return;
                            commitColumnLabel(value, colEdit.draft);
                          },
                          onClick: function (e) { e.stopPropagation(); },
                        })
                        : h('span', {
                          className: 'kb-badge',
                          style: { background: columnColor(value, dim, colDefs), color: textOn(columnColor(value, dim, colDefs)) },
                          onDoubleClick: dim === 'status' ? function () { startColumnEdit(value); } : null,
                        }, valueLabel(value, dim, colDefs)),
                      h('span', { className: 'kb-col-count' }, countText),
                      dim === 'status'
                        ? h('span', { className: 'kb-col-acts' + (narrow && columns.length > 1 ? ' has-more' : '') },
                          h('button', {
                            className: 'kb-col-act',
                            title: t('rename'),
                            'aria-label': t('rename'),
                            onClick: function (e) { e.stopPropagation(); startColumnEdit(value); },
                          }, h(Icon, { name: 'rename' })),
                          columns.length > 1 ? h('button', {
                            className: 'kb-col-act',
                            title: t('deleteColumn'),
                            'aria-label': t('deleteColumn'),
                            'aria-haspopup': narrow ? 'menu' : undefined,
                            onClick: function (e) {
                              e.stopPropagation();
                              if (!narrow) { removeColumn(value); return; }
                              const r = e.currentTarget.getBoundingClientRect();
                              openMenu('column', value, r.left, r.bottom + 4);
                            },
                          }, h(Icon, { name: narrow ? 'more' : 'trash' })) : null,
                        )
                        : null,
                    ),
                    h('div', { className: 'kb-col-body',
                      onContextMenu: function (e) {
                        if (e.target && e.target.closest && e.target.closest('.kb-card')) return;
                        menuAt('column', value, e);
                      },
                    },
                      list.length === 0 && !hereAt(null)
                        ? h('div', { className: 'kb-empty kb-empty-col' }, dragOver === 'colbody:' + value ? t('dropHere') : t('emptyCol'))
                        : null,
                      list.map(function (card) {
                          const mark = dragOver === 'card:' + card.id + ':bottom' ? ' drag-over-bottom'
                            : (dragOver === 'card:' + card.id + ':top' ? ' drag-over-top' : '');
                          const isFiltered = !!(query && card.id !== newCardId && (card.title + ' ' + card.description + ' ' + card.project + ' ' + card.owner + ' ' + card.due).toLowerCase().indexOf(query.toLowerCase()) < 0);
                          const isAnchor = !!(anchor && anchor.id === card.id);
                          const hasFoot = (card.priority && dim !== 'priority') || (card.project && dim !== 'project') || card.owner || card.due;
                          const node = h('div', {
                            key: card.id,
                            'data-card-id': card.id,
                            className: 'kb-card' + (!card.title || card.title === t('untitled') || card.title === '未命名记录' ? ' kb-untitled' : '') + mark + (selectedId === card.id ? ' selected' : '') + (isFiltered ? ' kb-filtered' : '') + (isAnchor ? ' kb-anchor' : '') + (draggingId === card.id ? ' kb-dragging' : ''),
                            draggable: true,
                            tabIndex: 0,
                            role: 'button',
                            'aria-pressed': selectedId === card.id,
                            'aria-label': (card.title || t('untitled')) + ', ' + valueLabel(card[field], dim, colDefs),
                            onClick: function () { setSelectedId(card.id); },
                            onContextMenu: function (e) {
                              if (e.preventDefault) e.preventDefault();
                              e.stopPropagation();
                              const r = e.currentTarget && typeof e.currentTarget.getBoundingClientRect === 'function'
                                ? e.currentTarget.getBoundingClientRect() : null;
                              openMenu('card', card.id,
                                e.clientX || (r ? r.left + 4 : 0),
                                e.clientY || (r ? r.bottom + 4 : 0));
                            },
                            onKeyDown: function (e) { onCardKeyDown(e, card, value, list); },
                            onDragStart: function (e) { onCardDragStart(e, card); },
                            onDragEnd: onDragEnd,
                            onDragLeave: function () {
                              if (dragOver && dragOver.indexOf('card:' + card.id + ':') === 0) setDragOver(null);
                            },
                            onDragOver: function (e) {
                              allowDrop(e);
                              e.stopPropagation();
                              if (!dragRef.current || dragRef.current.type !== 'card') return;
                              const rect = e.currentTarget.getBoundingClientRect();
                              const half = e.clientY < rect.top + rect.height / 2 ? 'top' : 'bottom';
                              dragRef.current.half = half;
                              const key = 'card:' + card.id + ':' + half;
                              if (dragOver !== key) setDragOver(key);
                            },
                            onDrop: function (e) { onCardDrop(e, card, value); },
                          },
                            h('div', { className: 'kb-card-title' }, highlight(card.title || t('untitled'), query)),
                            hasFoot ? h('div', { className: 'kb-card-foot' },
                              (card.priority && dim !== 'priority') ? h('span', {
                                className: 'kb-chip',
                                style: { background: columnColor(card.priority, 'priority'), color: textOn(columnColor(card.priority, 'priority')) },
                              }, t(card.priority)) : null,
                              (card.project && dim !== 'project') ? h('span', { className: 'kb-chip-plain' }, highlight(card.project, query)) : null,
                              card.owner ? h('span', { className: 'kb-chip-plain' }, '@' + highlight(card.owner, query)) : null,
                              card.due ? h('span', { className: 'kb-chip-plain' }, card.due) : null,
                            ) : null,
                            mark ? h('span', { className: 'kb-card-drop-dot ' + (mark === ' drag-over-bottom' ? 'bottom' : 'top') + ' a', 'aria-hidden': 'true' }) : null,
                            mark ? h('span', { className: 'kb-card-drop-dot ' + (mark === ' drag-over-bottom' ? 'bottom' : 'top') + ' b', 'aria-hidden': 'true' }) : null,
                          );
                          return hereAt(card.id) ? [composerNode(), node] : node;
                        }),
                      hereAt(null) ? composerNode() : null,
                      h('button', { className: 'kb-add', onClick: function () { if (composer && composer.value === value) return; openComposer(value); } },
                         h(Icon, { name: 'add' }), t('add')),
                    ),
                  );
                  return node;
                }) : null,
                dim === 'status' && board
                  ? h('div', { key: '__addcol', className: 'kb-col kb-col-ghost',
                    onContextMenu: function (e) { if (board) menuAt('board', board.id, e); },
                  },
                    h('button', { className: 'kb-col-add', onClick: addColumn }, h(Icon, { name: 'add' }), h('span', null, t('addColumn'))),
                  )
                  : null,
              ),
          ),
          side,
        ),
      );
    }

    function SearchIcon(props) {
      const size = props && props.size ? props.size : 16;
      return h('svg', {
        viewBox: '0 0 16 16', width: size, height: size,
        className: 'kb-icon', 'aria-hidden': true,
      },
        h('circle', { cx: 7, cy: 7, r: 4.6, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }),
        h('line', { x1: 10.4, y1: 10.4, x2: 14, y2: 14, stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
      );
    }

    function Icon(props) {
      const name = props && props.name ? props.name : 'more';
      const size = props && props.size ? props.size : 16;
      const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };
      const shapes = {
        open: [h('rect', Object.assign({ key: 'r', x: 2.5, y: 3, width: 11, height: 10, rx: 1.5 }, S)), h('path', Object.assign({ key: 'p', d: 'M5.5 6.5h5M5.5 9.5h5' }, S))],
        duplicate: [h('rect', Object.assign({ key: 'a', x: 5.5, y: 5.5, width: 8, height: 8, rx: 1.5 }, S)), h('path', Object.assign({ key: 'b', d: 'M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5' }, S))],
        insertAbove: [h('path', Object.assign({ key: 'a', d: 'M2.5 12.5h11' }, S)), h('path', Object.assign({ key: 'b', d: 'M8 8.5V2.5M5.5 5 8 2.5 10.5 5' }, S))],
        insertBelow: [h('path', Object.assign({ key: 'a', d: 'M2.5 3.5h11' }, S)), h('path', Object.assign({ key: 'b', d: 'M8 7.5v6M5.5 11 8 13.5 10.5 11' }, S))],
        move: [h('path', Object.assign({ key: 'a', d: 'M8 1.8v12.4M1.8 8h12.4' }, S)), h('path', Object.assign({ key: 'b', d: 'M6 4 8 2l2 2M6 12l2 2 2-2M4 6 2 8l2 2M12 6l2 2-2 2' }, S))],
        trash: [h('path', Object.assign({ key: 'a', d: 'M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.2a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.6-8.2' }, S)), h('path', Object.assign({ key: 'b', d: 'M7 7v4M9 7v4' }, S))],
        add: [h('path', Object.assign({ key: 'a', d: 'M8 3v10M3 8h10' }, S))],
        rename: [h('path', Object.assign({ key: 'a', d: 'M11.2 2.9a1.4 1.4 0 0 1 2 2L6 12l-2.8.8L4 10z' }, S))],
        more: [h('circle', Object.assign({ key: 'a', cx: 3.5, cy: 8, r: 1, fill: 'currentColor', stroke: 'none' })), h('circle', Object.assign({ key: 'b', cx: 8, cy: 8, r: 1, fill: 'currentColor', stroke: 'none' })), h('circle', Object.assign({ key: 'c', cx: 12.5, cy: 8, r: 1, fill: 'currentColor', stroke: 'none' }))],
        back: [h('path', Object.assign({ key: 'a', d: 'M7 3 2.5 8 7 13M2.5 8H13' }, S))],
        undo: [h('path', Object.assign({ key: 'a', d: 'M3 7a5.2 5.2 0 1 1 .7 4.3' }, S)), h('path', Object.assign({ key: 'b', d: 'M3 3.5V7h3.5' }, S))],
        redo: [h('path', Object.assign({ key: 'a', d: 'M13 7a5.2 5.2 0 1 0-.7 4.3' }, S)), h('path', Object.assign({ key: 'b', d: 'M13 3.5V7h-3.5' }, S))],
        close: [h('path', Object.assign({ key: 'a', d: 'M4 4l8 8M12 4l-8 8' }, S))],
      };
      return h('svg', { viewBox: '0 0 16 16', width: size, height: size, className: 'kb-icon', 'aria-hidden': true }, shapes[name] || shapes.more);
    }

    function PanelIcon(props) {
      const size = props && props.size ? props.size : 20;
      return h('svg', {
        viewBox: '0 0 36 36', width: size, height: size,
        className: 'kb-panel-icon kb-icon', 'aria-hidden': true,
      },
        h('rect', { x: 4, y: 7, width: 7, height: 22, rx: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 2 }),
        h('rect', { x: 14.5, y: 7, width: 7, height: 15, rx: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 2 }),
        h('rect', { x: 25, y: 7, width: 7, height: 19, rx: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 2 }),
      );
    }

    function apply(ctx) {
      const locale = ctx.get && ctx.get('locale');
      _locale = locale;
      syncLocale(locale);
      if (locale && locale.subscribe) locale.subscribe(function () { syncLocale(locale); });
      if (ctx.locale && ctx.locale.register) {
        try { ctx.locale.register(LOCALE_NS, { zh: zh, en: en }); } catch (_) {}
      }

      const disposers = [];
      disposers.push(ctx.slots.inject('main', function () {
        return ctx.slots.register({ name: 'main', key: PANEL_ID, locale: LOCALE_NS }, KanbanPanel);
      }));
      disposers.push(ctx.slots.inject('sidebar.panellist', function () {
        return ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 50, locale: LOCALE_NS,
          label: function () { return t('panel'); },
        }, PanelIcon);
      }));

      // Better Sidebar: register a right-sidebar tab when the host offers the service.
      // Additive — the left panel above stays. Tab order is user-adjustable by dragging.
      function mountBetterSidebarTab(bs) {
        if (!bs || typeof bs.registerTab !== 'function') return;
        const disposeTab = bs.registerTab({
          id: 'kanban:board',
          title: function () { return t('panel'); },
          description: function () { return t('tabDesc'); },
          order: 60,
          single: true,
          icon: function (size) { return h(PanelIcon, { size: size || 20 }); },
          component: KanbanPanel,
        });
        disposers.push(function () { if (typeof disposeTab === 'function') disposeTab(); });
      }
      let bs = null;
      try { bs = ctx.get && ctx.get('betterSidebar'); } catch (_) { bs = null; }
      if (bs) {
        mountBetterSidebarTab(bs);
      } else if (typeof ctx.inject === 'function') {
        const d = ctx.inject(['betterSidebar'], function (bsCtx) {
          let svc = null;
          try { svc = typeof bsCtx.get === 'function' ? bsCtx.get('betterSidebar') : bsCtx.betterSidebar; } catch (_) { svc = null; }
          if (svc) mountBetterSidebarTab(svc);
        });
        if (d) disposers.push(d);
      }
      ctx.effect(function () {
        return function () { disposers.forEach(function (d) { if (typeof d === 'function') d(); }); };
      });
    }

    return { inject: ['slots', 'layout', 'locale'], apply: apply };
  },
});
