/* ================= 字卡库 ================= */
const CARD_LIBRARY = [
  {
    id: 'role',
    name: '角色',
    desc: '默认角色字卡',
    icon: ICONS.role,
    tags: ['#日常', '#陪伴'],
    replies: [
      '今天也想和你聊聊天。',
      '嗯，我在听。',
      '然后呢？',
      '我也这么觉得。'
    ]
  },
  {
    id: 'mengjiao',
    name: '梦角',
    desc: '跨次元陪伴角色',
    icon: ICONS.moon,
    tags: ['#跨次元', '#陪伴'],
    replies: [
      '跨次元的信号收到了。',
      '今天也要一起听歌吗？',
      '刚刚想到你了。'
    ]
  },
  {
    id: 'cat',
    name: '小猫表情包',
    desc: '12 张',
    icon: ICONS.cat,
    tags: ['#表情包', '#可爱'],
    replies: [
      '喵～',
      '（蹭蹭）',
      '今天也要开心哦。'
    ]
  }
];

/* ================= 作用域字卡存储 ================= */
const SCOPED_CARDS_KEY = 'ciyuan_scoped_cards_v1';
const SCOPED_GROUPS_KEY = 'ciyuan_scoped_groups_v1';

function loadScopedCardData(){
  try{
    const rawCards = localStorage.getItem(SCOPED_CARDS_KEY);
    const rawGroups = localStorage.getItem(SCOPED_GROUPS_KEY);
    if (rawCards && rawGroups){
      const cardsObj = JSON.parse(rawCards);
      const groupsObj = JSON.parse(rawGroups);
      if (cardsObj && typeof cardsObj === 'object' && groupsObj && typeof groupsObj === 'object'){
        const cleanCards = {};
        Object.keys(cardsObj).forEach(scope => {
          const arr = Array.isArray(cardsObj[scope]) ? cardsObj[scope] : [];
          cleanCards[scope] = arr
            .filter(c => c && typeof c === 'object' && c.id && c.name)
            .map(c => ({
              id: String(c.id),
              sourceId: typeof c.sourceId === 'string' ? c.sourceId : '',
              name: String(c.name),
              desc: typeof c.desc === 'string' ? c.desc : '',
              icon: c.icon || ICONS.cards,
              tags: Array.isArray(c.tags) ? c.tags : [],
              replies: Array.isArray(c.replies)
                ? c.replies.filter(x => typeof x === 'string' && x.trim())
                : [],
              custom: !!c.custom,
              group: typeof c.group === 'string' && c.group.trim() ? c.group.trim() : '默认'
            }))
            .filter(c => c.replies.length);
        });

        const cleanGroups = {};
        Object.keys(groupsObj).forEach(scope => {
          const arr = Array.isArray(groupsObj[scope])
            ? groupsObj[scope].filter(x => typeof x === 'string' && x.trim())
            : [];
          if (!arr.includes('默认')) arr.unshift('默认');
          cleanGroups[scope] = arr;
        });

        if (!cleanCards.all) cleanCards.all = [];
        if (!cleanGroups.all) cleanGroups.all = ['默认'];

        return { cards: cleanCards, groups: cleanGroups };
      }
    }
  }catch(e){}

  const resultCards = { all: [] };
  const resultGroups = { all: ['默认'] };

  try{
    const oldGroupsRaw = localStorage.getItem('ciyuan_card_groups_v1');
    if (oldGroupsRaw){
      const arr = JSON.parse(oldGroupsRaw);
      if (Array.isArray(arr)){
        arr.filter(x => typeof x === 'string' && x.trim()).forEach(g => {
          if (!resultGroups.all.includes(g)) resultGroups.all.push(g);
        });
      }
    }

    const oldCustomRaw = localStorage.getItem('ciyuan_custom_cards_v1');
    let oldCustom = [];
    if (oldCustomRaw){
      const arr = JSON.parse(oldCustomRaw);
      if (Array.isArray(arr)) oldCustom = arr;
    }

    const oldMyRaw = localStorage.getItem('ciyuan_my_cards_v1');
    let oldMy = [];
    if (oldMyRaw){
      const arr = JSON.parse(oldMyRaw);
      if (Array.isArray(arr)) oldMy = arr;
    }

    const oldMyGroupsRaw = localStorage.getItem('ciyuan_my_card_groups_v1');
    let oldMyGroups = {};
    if (oldMyGroupsRaw){
      const obj = JSON.parse(oldMyGroupsRaw);
      if (obj && typeof obj === 'object') oldMyGroups = obj;
    }

    oldMy.forEach(id => {
      const custom = oldCustom.find(c => c && c.id === id);
      const lib = CARD_LIBRARY.find(c => c.id === id);
      const base = custom || lib;
      if (!base) return;

      const replies = Array.isArray(base.replies)
        ? base.replies.filter(x => typeof x === 'string' && x.trim())
        : [];
      if (!replies.length) return;

      const group = (oldMyGroups[id] && typeof oldMyGroups[id] === 'string' && oldMyGroups[id].trim())
        ? oldMyGroups[id].trim()
        : '默认';

      if (!resultGroups.all.includes(group)) resultGroups.all.push(group);

      resultCards.all.push({
        id: 'sc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
        sourceId: custom ? '' : (lib ? lib.id : ''),
        name: base.name || '字卡',
        desc: base.desc || '',
        icon: base.icon || ICONS.cards,
        tags: Array.isArray(base.tags) ? base.tags : [],
        replies: replies.slice(),
        custom: !!custom,
        group
      });
    });
  }catch(e){}

  try{
    localStorage.setItem(SCOPED_CARDS_KEY, JSON.stringify(resultCards));
    localStorage.setItem(SCOPED_GROUPS_KEY, JSON.stringify(resultGroups));
  }catch(e){}

  return { cards: resultCards, groups: resultGroups };
}

const scopedInitData = loadScopedCardData();
let scopeCards = scopedInitData.cards;
let scopeGroups = scopedInitData.groups;

let currentCardScope = 'all';
let currentCardGroup = '全部';

function saveScopeCards(){
  try{
    localStorage.setItem(SCOPED_CARDS_KEY, JSON.stringify(scopeCards));
    return true;
  }catch(e){
    toast('保存失败：本地存储不足');
    return false;
  }
}

function saveScopeGroups(){
  try{
    localStorage.setItem(SCOPED_GROUPS_KEY, JSON.stringify(scopeGroups));
    return true;
  }catch(e){
    toast('保存失败：本地存储不足');
    return false;
  }
}

function saveScopedData(){
  return saveScopeCards() && saveScopeGroups();
}

function currentScopeName(){
  if (currentCardScope === 'all') return '全部';
  const c = contacts.find(x => x.id === currentCardScope);
  return c ? c.name : '角色';
}

function ensureScope(scope){
  if (!scopeCards[scope]) scopeCards[scope] = [];
  if (!scopeGroups[scope]) scopeGroups[scope] = ['默认'];
}

function ensureAllRoleScopes(){
  contacts.forEach(c => ensureScope(c.id));
}

/* ================= 角色回复抽取 ================= */
function getCharacterReply(contact){
  const roleId = typeof contact === 'string'
    ? contact
    : (contact && contact.id ? contact.id : '');

  const allList = scopeCards['all'] || [];
  const roleList = roleId ? (scopeCards[roleId] || []) : [];
  const merged = allList.concat(roleList);

  const replies = merged.flatMap(c => c.replies || []);
  if (!replies.length) return '还没有添加字卡哦';

  return replies[Math.floor(Math.random() * replies.length)];
}

/* ================= 批量添加字卡 ================= */
function parseCardLines(text){
  const lines = String(text || '').split(/\r?\n/);
  const result = [];

  lines.forEach(raw => {
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith('#') || line.startsWith('//')) return;

    const parts = line.split(/[|｜]/).map(s => s.trim()).filter(Boolean);
    if (!parts.length) return;

    let name, replies;
    if (parts.length === 1){
      const t = parts[0];
      name = t.length > 10 ? t.slice(0, 10) + '…' : t;
      replies = [t];
    }else{
      name = parts[0];
      replies = parts.slice(1);
    }

    result.push({ name, replies });
  });

  return result;
}

function addCardsFromText(text, groupName){
  let group = (groupName || '').trim() || '默认';
  if (group === '全部') group = '默认';

  const items = parseCardLines(text);
  if (!items.length){
    toast('没有可添加的字卡');
    return 0;
  }

  const scope = currentCardScope;
  ensureScope(scope);

  const prevCards = scopeCards[scope].slice();
  const prevGroups = scopeGroups[scope].slice();

  if (!scopeGroups[scope].includes(group)) scopeGroups[scope].push(group);

  const newCards = items.map(item => ({
    id: 'custom_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    sourceId: '',
    name: item.name,
    desc: '自定义字卡 · ' + item.replies.length + ' 条回复',
    icon: ICONS.cards,
    tags: ['#自定义'],
    replies: item.replies.slice(),
    custom: true,
    group
  }));

  scopeCards[scope] = newCards.concat(scopeCards[scope]);

  if (!saveScopedData()){
    scopeCards[scope] = prevCards;
    scopeGroups[scope] = prevGroups;
    return 0;
  }

  return newCards.length;
}

/* .js / .json 文件转成「每行一张」文本 */
function jsCardFileToText(text){
  const s = String(text || '').trim();
  if (!s) return null;

  const tryParse = str => {
    try{ return JSON.parse(str); }catch(e){ return undefined; }
  };

  let data = tryParse(s);

  if (data === undefined){
    const stripped = s
      .replace(/export\s+default\s+/, '')
      .replace(/^\s*(?:const|let|var)\s+[\w$]+\s*=\s*/, '')
      .replace(/;\s*$/, '');
    data = tryParse(stripped);
  }

  if (data === undefined){
    const start = s.search(/[\[{]/);
    const end = Math.max(s.lastIndexOf(']'), s.lastIndexOf('}'));
    if (start >= 0 && end > start){
      data = tryParse(s.slice(start, end + 1));
    }
  }

  if (data === undefined) return null;

  const list = Array.isArray(data) ? data : [data];
  const lines = [];

  list.forEach(item => {
    if (typeof item === 'string'){
      const t = item.trim();
      if (t) lines.push(t);
      return;
    }
    if (item && typeof item === 'object'){
      const name = item.name || item.title || '';
      const rep = item.replies || item.reply || item.content || item.text || [];
      const arr = Array.isArray(rep) ? rep : [rep];
      const parts = [name].concat(arr)
        .map(x => String(x == null ? '' : x).trim())
        .filter(Boolean);
      if (parts.length) lines.push(parts.join('|'));
    }
  });

  return lines.filter(Boolean).join('\n');
}

function openCardAdder(defaultGroup, onDone){
  let dg = (defaultGroup || '默认').trim() || '默认';
  if (dg === '全部') dg = '默认';

  const scopeLabel = currentScopeName();

  const html = `
    <div class="cs-sub" style="margin-bottom:8px">
      当前添加到：<b>${esc(scopeLabel)}</b>
    </div>
    <div class="sheet-label">批量添加字卡 · 一行一张</div>
    <div class="cs-sub" style="margin-bottom:8px;line-height:1.8">
      格式：<code>字卡名|回复1|回复2|回复3</code><br>
      不写「|」时，整行会作为一张字卡，名称自动截取
    </div>
    <textarea class="beauty-textarea" id="cardBulkInput" placeholder="梦角|早上好|吃了吗&#10;小猫|喵～|蹭蹭"></textarea>
    <div class="sheet-label">分组</div>
    <input type="text" id="cardBulkGroup" maxlength="12" placeholder="默认" value="${esc(dg)}" />
    <div style="margin-top:10px">
      <span class="upload-btn-wrap">
        <span class="upload-btn">上传 txt / js 文件</span>
        <input type="file" id="cardBulkFile" accept=".txt,.js,.json,text/plain,application/javascript,text/javascript" class="file-hit" />
      </span>
    </div>
    <div class="sheet-actions">
      <button class="btn-cancel" id="cardBulkCancel">取消</button>
      <button class="btn-primary" id="cardBulkOk">添加</button>
    </div>
  `;

  openSheet({
    title: '添加字卡',
    html,
    onInit: (sheet, close) => {
      const ta = sheet.querySelector('#cardBulkInput');
      const groupInput = sheet.querySelector('#cardBulkGroup');
      const file = sheet.querySelector('#cardBulkFile');

      file.addEventListener('change', () => {
        const f = file.files && file.files[0];
        if (!f) return;

        const reader = new FileReader();
        reader.onload = () => {
          const raw = String(reader.result || '');
          let text = raw;

          if (/\.(js|json)$/i.test(f.name)){
            const converted = jsCardFileToText(raw);
            if (converted !== null) text = converted;
          }

          ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + String(text).trim();
          toast('已读取文件，请确认后点击添加');
        };
        reader.onerror = () => toast('读取文件失败');
        reader.readAsText(f);
        file.value = '';
      });

      sheet.querySelector('#cardBulkCancel').addEventListener('click', close);

      sheet.querySelector('#cardBulkOk').addEventListener('click', () => {
        const groupName = groupInput.value.trim() || dg;
        const n = addCardsFromText(ta.value, groupName);
        if (n > 0){
          toast('已添加 ' + n + ' 张字卡');
          close();
          if (onDone) onDone();
        }
      });
    }
  });
}

/* ================= 修改字卡 ================= */
function openEditCardSheet(cardId, onDone){
  const list = scopeCards[currentCardScope] || [];
  const card = list.find(c => c.id === cardId);
  if (!card){
    toast('字卡不存在');
    return;
  }

  const repliesText = (card.replies || []).join('\n');

  const html = `
    <div class="sheet-label">字卡名称</div>
    <input type="text" id="editCardName" maxlength="20" value="${esc(card.name)}" placeholder="请输入字卡名称" />

    <div class="sheet-label">回复内容（每行一条）</div>
    <textarea class="beauty-textarea" id="editCardReplies" placeholder="每行输入一条回复">${esc(repliesText)}</textarea>

    <div class="sheet-actions">
      <button class="btn-cancel" id="editCardCancel">取消</button>
      <button class="btn-primary" id="editCardOk">保存</button>
    </div>
  `;

  openSheet({
    title: '修改字卡',
    html,
    onInit: (sheet, close) => {
      const nameInput = sheet.querySelector('#editCardName');
      const repliesInput = sheet.querySelector('#editCardReplies');

      sheet.querySelector('#editCardCancel').addEventListener('click', close);

      sheet.querySelector('#editCardOk').addEventListener('click', () => {
        const name = nameInput.value.trim();
        const replies = repliesInput.value
          .split(/\r?\n/)
          .map(s => s.trim())
          .filter(Boolean);

        if (!name){
          toast('请输入字卡名称');
          return;
        }
        if (!replies.length){
          toast('请至少输入一条回复');
          return;
        }

        const oldName = card.name;
        const oldReplies = card.replies.slice();
        const oldDesc = card.desc;
        const oldCustom = card.custom;

        card.name = name;
        card.replies = replies.slice();
        card.desc = '自定义字卡 · ' + replies.length + ' 条回复';
        card.custom = true;

        if (!saveScopeCards()){
          card.name = oldName;
          card.replies = oldReplies;
          card.desc = oldDesc;
          card.custom = oldCustom;
          return;
        }

        toast('字卡已修改');
        close();
        if (onDone) onDone();
      });
    }
  });
}

/* ================= 字卡渲染 ================= */
function cardWordHtml(c){
  const group = c.group || '默认';

  return `
    <div class="word-card">
      <div class="wc-head">
        <span class="wc-name">${esc(c.name)}</span>
        <span class="wc-tag">${esc(group)}</span>
      </div>
      <div class="wc-actions">
        <button class="mini-btn card-edit-btn" data-id="${esc(c.id)}">修改</button>
        <button class="mini-btn card-group-btn" data-id="${esc(c.id)}">分组</button>
        <button class="mini-btn danger card-remove-btn" data-id="${esc(c.id)}">移除</button>
      </div>
    </div>
  `;
}

function cardSquareHtml(c, added){
  return `
    <div class="sq-card">
      <div class="sq-icon">${c.icon || ICONS.role}</div>
      <div class="sq-info">
        <div class="sq-name">${esc(c.name)}</div>
        <div class="sq-desc">${esc(c.desc)}</div>
      </div>
      <button class="mini-btn card-add-btn" data-id="${c.id}" ${added ? 'disabled' : ''}>${added ? '已添加' : '添加'}</button>
    </div>
  `;
}

function removeCardById(cardId){
  const scope = currentCardScope;
  ensureScope(scope);
  const prev = scopeCards[scope].slice();
  scopeCards[scope] = scopeCards[scope].filter(c => c.id !== cardId);

  if (!saveScopeCards()){
    scopeCards[scope] = prev;
    return false;
  }
  return true;
}

function renderWordCards(container){
  ensureAllRoleScopes();

  const scopeExists = currentCardScope === 'all' || contacts.some(c => c.id === currentCardScope);
  if (!scopeExists) currentCardScope = 'all';

  ensureScope(currentCardScope);

  if (currentCardGroup !== '全部' && !scopeGroups[currentCardScope].includes(currentCardGroup)){
    currentCardGroup = '全部';
  }

  const scopeList = [{ id:'all', name:'全部' }].concat(contacts.map(c => ({ id:c.id, name:c.name })));
  const scopeTabs = scopeList.map(s => {
    const on = s.id === currentCardScope ? ' on' : '';
    return `<button class="card-scope-tab${on}" data-scope="${esc(s.id)}">${esc(s.name)}</button>`;
  }).join('');

  const groups = ['全部'].concat(scopeGroups[currentCardScope] || ['默认']);
  const groupTabs = groups.map(g => {
    const on = g === currentCardGroup ? ' on' : '';
    return `<button class="card-group-tab${on}" data-group="${esc(g)}">${esc(g)}</button>`;
  }).join('');

  const allList = scopeCards[currentCardScope] || [];
  const filtered = currentCardGroup === '全部'
    ? allList
    : allList.filter(c => (c.group || '默认') === currentCardGroup);

  const listHtml = filtered.length
    ? filtered.map(cardWordHtml).join('')
    : `<div class="empty-hint">${allList.length ? '该分组下还没有字卡' : '还没有字卡，点击下方按钮添加吧。'}</div>`;

  container.innerHTML = `
    <div class="card-scope-bar">
      ${scopeTabs}
    </div>
    <div class="card-group-bar">
      ${groupTabs}
      <button class="card-group-tab card-group-add" id="cardGroupAdd">＋</button>
      <button class="card-group-tab card-group-manage" id="cardGroupManage">⋯</button>
    </div>
    <div class="card-group-list">${listHtml}</div>
    <div class="card-add-trigger">
      <button class="mini-btn" id="cardAddTrigger">＋ 添加字卡</button>
    </div>
  `;

  container.querySelectorAll('.card-scope-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      currentCardScope = btn.dataset.scope;
      currentCardGroup = '全部';
      renderWordCards(container);
    });
  });

  container.querySelectorAll('.card-group-tab[data-group]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentCardGroup = btn.dataset.group;
      renderWordCards(container);
    });
  });

  const addGroupBtn = container.querySelector('#cardGroupAdd');
  if (addGroupBtn){
    addGroupBtn.addEventListener('click', () => {
      openNewGroupSheet(() => renderWordCards(container));
    });
  }

  const manageBtn = container.querySelector('#cardGroupManage');
  if (manageBtn){
    manageBtn.addEventListener('click', () => {
      openManageGroups(() => renderWordCards(container));
    });
  }

  container.querySelectorAll('.card-edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      openEditCardSheet(id, () => renderWordCards(container));
    });
  });

  container.querySelectorAll('.card-group-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      openCardGroupPicker(id, () => renderWordCards(container));
    });
  });

  container.querySelectorAll('.card-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (removeCardById(id)){
        toast('已移除字卡');
        renderWordCards(container);
      }
    });
  });

  const addTrigger = container.querySelector('#cardAddTrigger');
  if (addTrigger){
    addTrigger.addEventListener('click', () => {
      const defaultGroup = currentCardGroup === '全部' ? '默认' : currentCardGroup;
      openCardAdder(defaultGroup, () => {
        if (document.body.contains(container)){
          renderWordCards(container);
        }
      });
    });
  }
}

function renderCardList(container, mode){
  if (!container) return;

  if (mode === 'square'){
    ensureScope('all');
    const allScopeCards = scopeCards['all'] || [];

    container.innerHTML = CARD_LIBRARY.map(c => {
      const added = allScopeCards.some(x => x.sourceId === c.id);
      return cardSquareHtml(c, added);
    }).join('') || '<div class="empty-hint">暂无字卡</div>';

    container.querySelectorAll('.card-add-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (!id) return;

        ensureScope('all');
        const already = scopeCards['all'].some(x => x.sourceId === id);
        if (already){
          toast('已添加到「全部」字卡');
          return;
        }

        const base = CARD_LIBRARY.find(c => c.id === id);
        if (!base) return;

        if (!scopeGroups['all'].includes('默认')) scopeGroups['all'].unshift('默认');

        const newCard = {
          id: 'sc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          sourceId: base.id,
          name: base.name,
          desc: base.desc || '',
          icon: base.icon || ICONS.cards,
          tags: Array.isArray(base.tags) ? base.tags : [],
          replies: (base.replies || []).slice(),
          custom: false,
          group: '默认'
        };

        scopeCards['all'].unshift(newCard);

        if (!saveScopedData()){
          scopeCards['all'].shift();
          return;
        }

        toast('已添加到「全部」字卡');
        renderCardList(container, mode);
      });
    });
    return;
  }

  if (mode === 'word'){
    renderWordCards(container);
  }
}

/* ================= 字卡分组操作 ================= */
function openNewGroupSheet(onDone){
  const html = `
    <div class="sheet-label">分组名称</div>
    <input type="text" id="newGroupName" maxlength="12" placeholder="例如：日常" />
    <div class="sheet-actions">
      <button class="btn-cancel" id="newGroupCancel">取消</button>
      <button class="btn-primary" id="newGroupOk">创建</button>
    </div>
  `;

  openSheet({
    title: '新建分组',
    html,
    onInit: (sheet, close) => {
      const input = sheet.querySelector('#newGroupName');
      setTimeout(() => { input.focus(); }, 60);

      sheet.querySelector('#newGroupCancel').addEventListener('click', close);

      sheet.querySelector('#newGroupOk').addEventListener('click', () => {
        const name = input.value.trim();
        if (!name){
          toast('请输入分组名称');
          return;
        }
        if (name === '全部'){
          toast('分组名不能为全部');
          return;
        }

        ensureScope(currentCardScope);
        if (scopeGroups[currentCardScope].includes(name)){
          toast('该分组已存在');
          return;
        }

        scopeGroups[currentCardScope].push(name);
        if (!saveScopeGroups()){
          scopeGroups[currentCardScope].pop();
          return;
        }

        toast('已创建分组「' + name + '」');
        close();
        if (onDone) onDone();
      });
    }
  });
}

function openCardGroupPicker(cardId, onDone){
  const scope = currentCardScope;
  ensureScope(scope);

  const card = scopeCards[scope].find(c => c.id === cardId);
  if (!card) return;

  const current = card.group || '默认';

  const html = `
    <div class="sheet-label">选择分组</div>
    <div class="group-pick-list" id="groupPickList">
      ${scopeGroups[scope].map(g => `<button class="group-pick-btn${g === current ? ' on' : ''}" data-group="${esc(g)}">${esc(g)}</button>`).join('')}
    </div>
    <div class="sheet-label">新建分组（可选）</div>
    <input type="text" id="groupPickNew" maxlength="12" placeholder="输入新分组名称，留空则使用所选分组" />
    <div class="sheet-actions">
      <button class="btn-cancel" id="groupPickCancel">取消</button>
      <button class="btn-primary" id="groupPickOk">保存</button>
    </div>
  `;

  openSheet({
    title: '字卡分组',
    html,
    onInit: (sheet, close) => {
      let chosen = current;
      const btns = sheet.querySelectorAll('.group-pick-btn');
      btns.forEach(btn => {
        btn.addEventListener('click', () => {
          chosen = btn.dataset.group;
          btns.forEach(b => b.classList.toggle('on', b === btn));
        });
      });

      sheet.querySelector('#groupPickCancel').addEventListener('click', close);

      sheet.querySelector('#groupPickOk').addEventListener('click', () => {
        const newName = sheet.querySelector('#groupPickNew').value.trim();
        const group = newName || chosen;

        if (!group){
          toast('请选择分组');
          return;
        }
        if (group === '全部'){
          toast('分组名不能为全部');
          return;
        }

        if (!scopeGroups[scope].includes(group)){
          scopeGroups[scope].push(group);
        }

        const oldGroup = card.group;
        card.group = group;

        if (!saveScopedData()){
          card.group = oldGroup;
          return;
        }

        toast('已移动到「' + group + '」');
        close();
        if (onDone) onDone();
      });
    }
  });
}

function openManageGroups(onDone){
  const scope = currentCardScope;
  ensureScope(scope);

  const buildRows = () => scopeGroups[scope].map(g => `
    <div class="group-manage-row">
      <span>${esc(g)}</span>
      ${g === '默认'
        ? '<span class="cs-sub">默认分组</span>'
        : `<button class="mini-btn danger group-del-btn" data-group="${esc(g)}">删除</button>`}
    </div>
  `).join('');

  const html = `
    <div class="sheet-label">${esc(currentScopeName())} 的分组</div>
    <div id="groupManageList">${buildRows()}</div>
    <div class="sheet-actions">
      <button class="btn-primary" id="groupManageOk">完成</button>
    </div>
  `;

  openSheet({
    title: '管理分组',
    html,
    onInit: (sheet, close) => {
      const list = sheet.querySelector('#groupManageList');

      function bindDel(){
        list.querySelectorAll('.group-del-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const g = btn.dataset.group;
            if (g === '默认') return;

            scopeGroups[scope] = scopeGroups[scope].filter(x => x !== g);

            (scopeCards[scope] || []).forEach(c => {
              if ((c.group || '默认') === g){
                c.group = '默认';
              }
            });

            if (currentCardGroup === g) currentCardGroup = '全部';

            saveScopeCards();
            saveScopeGroups();

            toast('已删除分组「' + g + '」');
            list.innerHTML = buildRows();
            bindDel();
          });
        });
      }
      bindDel();

      sheet.querySelector('#groupManageOk').addEventListener('click', () => {
        close();
        if (onDone) onDone();
      });
    }
  });
}