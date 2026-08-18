/* ==========================================================
   《青科怪谈》· 共享证据系统（沿用前作 evidence-panel 手感）
   1) 左下角「已收集证据」浮窗（夜梧对话完成后出现，跨标签页同步）
   2) .dl-btn 下载按钮：事件委托，下载后才计入证据（qgt-ev-*）
   3) 下载达到 1/4/7 条时，向手机短信发送匿名威胁（王老师）
   【解谜游戏】本页面为架空虚构内容，与现实无关
   ========================================================== */
(function() {
  'use strict';

  var EVIDENCE = [
    { flag: 'linlin',  name: '林霖的官方资料' },
    { flag: 'pijian',  name: '伦理审查批件' },
    { flag: 'dengji',  name: '夜间使用报备记录' },
    { flag: 'xunlou',  name: '治安巡查记录' },
    { flag: 'bingjia', name: '病假公示' },
    { flag: 'chugao',  name: '整改报告初稿' },
    { flag: 'qiujiu',  name: '被删的求救帖' },
    { flag: 'wang',    name: '王老师的论坛主页' }
  ];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function collectedCount() {
    // 证据①林霖资料：师资页或立项报道任一页下载即计入
    var linlin = lsGet('qgt-ev-linlin-p') === '1' || lsGet('qgt-ev-linlin-n') === '1';
    var rest = ['pijian', 'dengji', 'xunlou', 'bingjia', 'chugao', 'qiujiu', 'wang']
      .filter(function(f) { return lsGet('qgt-ev-' + f) === '1'; }).length;
    return rest + (linlin ? 1 : 0);
  }

  // ─── 威胁短信：下载达 1/4/7 条时，「未知号码」发来威胁 ───
  function checkThreats() {
    var n = collectedCount();
    var tiers = [
      { n: 1, t: '00:36', m: '别再查了。' },
      { n: 4, t: '00:51', m: '你查不到什么。到此为止。' },
      { n: 7, t: '01:04', m: '你朋友的下场，就是你的下场。' }
    ];
    var msgs = [];
    try { msgs = JSON.parse(lsGet('qgt-sms-msgs') || '[]') || []; } catch (e) {}
    var changed = false;
    tiers.forEach(function(t) {
      if (n >= t.n && !msgs.some(function(x) { return x.t === t.t; })) {
        msgs.push(t);
        changed = true;
      }
    });
    if (changed) {
      msgs.sort(function(a, b) { return a.t.localeCompare(b.t); });
      lsSet('qgt-sms-msgs', JSON.stringify(msgs));
      lsSet('qgt-sms-unread', '1');
    }
  }

  // ─── 左下角浮窗 ───
  var panel = document.createElement('div');
  panel.id = 'qgt-ev-panel';
  panel.style.display = 'none';
  panel.innerHTML =
    '<div class="qep-bar" id="qep-bar">' +
      '<span class="qep-icon">📋</span>' +
      '<span class="qep-label">已收集证据</span>' +
      '<span class="qep-arrow">▲</span>' +
    '</div>' +
    '<div class="qep-list" id="qep-list" style="display:none;"></div>' +
    '<div class="qep-report" id="qep-report" style="display:none;"></div>';
  document.body.appendChild(panel);

  var style = document.createElement('style');
  style.textContent =
    '#qgt-ev-panel { position:fixed; bottom:16px; left:16px; z-index:9999; font-family:"Source Han Sans SC","Noto Sans SC","Microsoft YaHei","微软雅黑",sans-serif; }' +
    '#qgt-ev-panel .qep-bar { background:#0F766E; color:#fff; padding:8px 14px; display:flex; align-items:center; gap:8px; cursor:pointer; user-select:none; border-radius:999px; box-shadow:0 4px 14px rgba(15,118,110,0.35); }' +
    '#qgt-ev-panel .qep-bar:hover { background:#14B8A6; }' +
    '#qgt-ev-panel .qep-icon { font-size:15px; }' +
    '#qgt-ev-panel .qep-label { font-size:13px; font-weight:700; }' +
    '#qgt-ev-panel .qep-arrow { font-size:10px; transition:transform 0.3s; }' +
    '#qgt-ev-panel.open .qep-arrow { transform:rotate(180deg); }' +
    '#qgt-ev-panel .qep-list { background:#fff; padding:10px 14px; border-radius:10px; margin-top:4px; box-shadow:0 6px 18px rgba(15,23,42,0.15); max-height:60vh; overflow-y:auto; }' +
    '#qgt-ev-panel .qep-list .qep-item { padding:6px 0; color:#15803D; font-size:12px; }' +
    '#qgt-ev-panel .qep-list .qep-item::before { content:"✓"; color:#16A34A; font-weight:700; margin-right:8px; }' +
    '#qgt-ev-panel .qep-report { padding:10px 14px 12px; text-align:center; }' +
    '#qgt-ev-panel .qep-report button { padding:8px 28px; background:#B91C1C; color:#fff; border:none; font-size:13px; font-weight:700; cursor:pointer; border-radius:999px; letter-spacing:2px; }' +
    '#qgt-ev-panel .qep-toast { position:fixed; bottom:64px; left:50%; transform:translateX(-50%); background:#15803D; color:#fff; padding:8px 20px; border-radius:999px; font-size:13px; z-index:9999; animation:qepFade 2s ease forwards; }' +
    '@keyframes qepFade { 0%{opacity:0;transform:translateX(-50%) translateY(10px);} 20%{opacity:1;transform:translateX(-50%) translateY(0);} 80%{opacity:1;} 100%{opacity:0;} }' +
    '.dl-btn { display:none; background:#0F766E; color:#fff; border:none; padding:7px 18px; border-radius:6px; font-size:13px; cursor:pointer; font-family:inherit; }' +
    'body.qgt-ev-on .dl-btn { display:inline-block; }' +
    '.dl-btn:hover { background:#14B8A6; }' +
    '.dl-btn.done { background:#E2E8F0; color:#64748B; cursor:default; }';
  document.head.appendChild(style);

  // 证据收集门控：整改报告解锁（备忘录调查板出现）后，「保存此页资料」等下载按钮才出现
  function syncEvidenceUI() {
    document.body.classList.toggle('qgt-ev-on', lsGet('qgt-report-open') === '1');
  }

  var panelOpen = false;
  document.getElementById('qep-bar').addEventListener('click', function() {
    panelOpen = !panelOpen;
    panel.classList.toggle('open', panelOpen);
    document.getElementById('qep-list').style.display = panelOpen ? 'block' : 'none';
    document.getElementById('qep-report').style.display = panelOpen ? 'block' : 'none';
  });

  function showToast(msg) {
    var t = document.createElement('div');
    t.className = 'qep-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function() { if (t.parentNode) t.parentNode.removeChild(t); }, 2000);
  }

  function updatePanel() {
    var collected = [];
    var linlin = lsGet('qgt-ev-linlin-p') === '1' || lsGet('qgt-ev-linlin-n') === '1';
    EVIDENCE.forEach(function(e) {
      var ok = (e.flag === 'linlin') ? linlin : (lsGet('qgt-ev-' + e.flag) === '1');
      if (ok) collected.push(e.name);
    });
    var count = collectedCount();
    // 门控：看完整改报告（qgt-report-open）且完成夜梧对话后才出现
    var done = lsGet('qgt-wechat-done') === '1' && lsGet('qgt-report-open') === '1';

    if (!done) { panel.style.display = 'none'; return; }
    panel.style.display = 'block';
    document.getElementById('qep-list').innerHTML =
      collected.map(function(n) { return '<div class="qep-item">' + n + '</div>'; }).join('') ||
      '<div style="font-size:12px;color:#94A3B8;padding:6px 0;">还没找到证据。打开手机备忘录，看看查到了什么。</div>';

    var reportEl = document.getElementById('qep-report');
    // 举报入口常驻：证据不足时也可以提交（举报平台按证据数分流 B/C 结局）
    reportEl.innerHTML = '<button id="qep-report-btn">📤 前往举报</button>';
    document.getElementById('qep-report-btn').addEventListener('click', function() {
      window.location.href = 'report-form.html';
    });
  }

  // ─── 下载按钮（事件委托，动态注入的内容也生效） ───
  function syncDlBtns() {
    var btns = document.querySelectorAll('.dl-btn');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      if (lsGet('qgt-ev-' + btn.dataset.flag) === '1') {
        btn.textContent = '✓ 已保存';
        btn.disabled = true;
        btn.classList.add('done');
      }
    }
  }
  document.addEventListener('click', function(e) {
    var btn = e.target.closest ? e.target.closest('.dl-btn') : null;
    if (!btn || btn.disabled) return;
    var flag = btn.dataset.flag;
    var name = btn.dataset.name || '证据';
    if (lsGet('qgt-ev-' + flag) === '1') {
      syncDlBtns();
      return;
    }
    lsSet('qgt-ev-' + flag, '1');
    btn.textContent = '✓ 已保存';
    btn.disabled = true;
    btn.classList.add('done');
    showToast('📥 已保存：' + name);
    updatePanel();
    checkThreats();
  });

  // 跨标签页同步
  window.addEventListener('storage', function(e) {
    if (e.key === 'qgt-report-open') { syncEvidenceUI(); updatePanel(); }
    if (e.key && (e.key.indexOf('qgt-ev-') === 0 || e.key === 'qgt-wechat-done')) {
      updatePanel();
      syncDlBtns();
    }
  });

  window.qgtCollect = function(flag, name) {
    lsSet('qgt-ev-' + flag, '1');
    showToast('📥 已保存：' + name);
    updatePanel();
    checkThreats();
    syncDlBtns();
  };

  // 暴露给页面脚本：同页内写入 flag 时手动同步（storage 事件只跨标签页）
  window.qgtSyncEvidenceUI = syncEvidenceUI;
  window.qgtUpdatePanel = updatePanel;

  syncDlBtns();
  checkThreats();
  updatePanel();
  syncEvidenceUI();
})();
