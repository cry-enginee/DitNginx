let cfg = null;
let lastStatus = null;
let lastHealth = {};
let certsCache = [];
let currentLogType = 'access';
let logsData = [];

const TAB_META = {
  studio: ['可视化 nginx.conf 配置工坊', '无损 AST 双向同步：左侧块结构树 + 中间可视化指令表单 + 右侧实时高亮 nginx.conf'],
  dashboard: ['监控大盘', '跨平台原生多核 Proactor (IOCP / io_uring / epoll / kqueue) + Tier B JIT 高性能网关'],
  http: ['HTTP 站点向导', '快速向导式配置多端口监听、SNI SSL 终结、静态文件缓存、Gzip、限流与反向代理'],
  upstreams: ['负载均衡与容灾中心', 'WRR / Least-Conn / IP-Hash / 一致性哈希、主动健康探针、熔断器与降级策略'],
  stream: ['Stream 四层转发', 'TCP / UDP 负载均衡、TLS 终结与 ssl_preread SNI 无解密透传路由'],
  ssl: ['SSL 证书中心', '零外部依赖纯 DIT 跨平台 X.509/RSA-2048 签发、多域名 SNI 匹配与 TLS 终结'],
  nginxconf: ['全局参数与快照回滚', '全局运行参数配置、nginx.conf 快照历史与一键容灾回滚'],
  logs: ['实时访问与错误日志', '无锁异步通道实时日志流']
};

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    document.getElementById('tab-' + tab).classList.add('active');
    document.getElementById('pageTitle').textContent = TAB_META[tab][0];
    document.getElementById('pageSub').textContent = TAB_META[tab][1];
    if (tab === 'studio') studioLoadAst();
    if (tab === 'logs') fetchLogs();
    if (tab === 'ssl') loadCerts();
    if (tab === 'nginxconf') { refreshNginxConf(); loadSnapshots(); }
  });
});

function toast(msg, kind = 'ok') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast ' + kind;
  setTimeout(() => el.classList.add('hidden'), 3200);
}

const ADMIN_TOKEN = document.querySelector('meta[name="ditnginx-token"]')?.getAttribute('content') || '';

async function api(path, method = 'GET', body = null) {
  const opts = { method, headers: {} };
  if (ADMIN_TOKEN) {
    opts.headers['X-DitNginx-Token'] = ADMIN_TOKEN;
  }
  if (body !== null) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  const r = await fetch(path, opts);
  return await r.json();
}

function fmtBytes(bps) {
  if (bps < 1024) return bps + ' B/s';
  if (bps < 1024 * 1024) return (bps / 1024).toFixed(1) + ' KB/s';
  return (bps / (1024 * 1024)).toFixed(2) + ' MB/s';
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function pollStatus() {
  try {
    const st = await api('/api/status');
    lastStatus = st;
    const h = await api('/api/upstreams/health');
    if (h.ok) lastHealth = h.upstreams || {};
    renderDashboard(st);
    if (document.getElementById('tab-upstreams').classList.contains('active')) {
      renderUpstreamsHealthBadges();
    }
  } catch (e) {}
}

function renderDashboard(st) {
  const pill = document.getElementById('sidebarStatusPill');
  const txt = document.getElementById('sidebarStatusText');
  pill.className = 'status-pill ' + (st.running ? 'running' : 'stopped');
  txt.textContent = st.running ? `运行中 (${st.workers} Workers)` : '已停止';
  document.getElementById('sidebarBackend').textContent = `Backend: ${st.backend || 'iocp'} / ${st.tlsBackend || 'schannel'}`;

  document.getElementById('btnStart').disabled = st.running;
  document.getElementById('btnStop').disabled = !st.running;

  document.getElementById('kpiQps').textContent = st.qps ?? 0;
  document.getElementById('kpiReqTotal').textContent = st.reqTotal ?? 0;
  document.getElementById('kpiConns').textContent = `${st.connActive ?? 0} / ${st.reqActive ?? 0}`;
  document.getElementById('kpiConnAcc').textContent = st.connAccepted ?? 0;
  document.getElementById('kpiBw').textContent = `${fmtBytes(st.rxBps || 0)} / ${fmtBytes(st.txBps || 0)}`;
  document.getElementById('kpiLat').textContent = `${st.avgLatMs ?? 0} ms`;
  document.getElementById('kpiFailover').textContent = `${st.cacheHits ?? 0} / ${st.failoverRetries ?? 0}`;
  document.getElementById('kpiCircuit').textContent = st.circuitTrips ?? 0;
  document.getElementById('kpiRateLim').textContent = st.rateLimited ?? 0;
  document.getElementById('badgeUptime').textContent = `Uptime: ${st.uptimeSec ?? 0}s`;

  document.getElementById('engineInfoGrid').innerHTML = `
    <div class="info-item"><span>异步模型</span><b>${esc(st.backend)} (Multi-Core Cluster)</b></div>
    <div class="info-item"><span>TLS 后端</span><b>${esc(st.tlsBackend)} (SNI + ALPN)</b></div>
    <div class="info-item"><span>内存占用 (WS / Priv)</span><b>${st.memWorkingSetMB ?? 0} / ${st.memPrivateMB ?? 0} MB</b></div>
    <div class="info-item"><span>Stream 四层连接 / UDP包</span><b>${st.streamConns ?? 0} / ${st.udpPackets ?? 0}</b></div>
  `;

  document.getElementById('statusBars').innerHTML = `
    <div class="sbar"><span class="muted">2xx OK</span><div class="accent-green"><b>${st.status2xx ?? 0}</b></div></div>
    <div class="sbar"><span class="muted">3xx Redir</span><div class="accent-cyan"><b>${st.status3xx ?? 0}</b></div></div>
    <div class="sbar"><span class="muted">4xx Client</span><div class="accent-amber"><b>${st.status4xx ?? 0}</b></div></div>
    <div class="sbar"><span class="muted">5xx Err</span><div style="color:var(--red)"><b>${st.status5xx ?? 0}</b></div></div>
  `;

  renderSparkline(st.history || []);
  renderDashHealthSummary(st);
}

function renderSparkline(hist) {
  const svg = document.getElementById('qpsChart');
  if (!hist || hist.length < 2) {
    svg.innerHTML = `<text x="20" y="85" fill="#64748b" font-size="13">等待流量采样...</text>`;
    return;
  }
  const w = 600, h = 160, pad = 12;
  const maxQ = Math.max(10, ...hist.map(x => x.qps || 0));
  const pts = hist.map((x, idx) => {
    const px = pad + (idx / Math.max(1, hist.length - 1)) * (w - pad * 2);
    const py = h - pad - ((x.qps || 0) / maxQ) * (h - pad * 2);
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  });
  const area = `${pad},${h - pad} ${pts.join(' ')} ${w - pad},${h - pad}`;
  svg.innerHTML = `
    <defs>
      <linearGradient id="qg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38" />
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.02" />
      </linearGradient>
    </defs>
    <polygon points="${area}" fill="url(#qg)" />
    <polyline points="${pts.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2.2" />
    <text x="14" y="20" fill="#94a3b8" font-size="11">Peak: ${maxQ} req/s</text>
  `;
}

function renderDashHealthSummary(st) {
  const httpL = (st.httpListeners || []).map(x => `<span class="badge badge-ok">HTTP/S ${esc(x.ip)}:${x.port}</span>`).join(' ');
  const strmL = (st.streamListeners || []).map(x => `<span class="badge">${esc(x.proto.toUpperCase())} ${esc(x.ip)}:${x.port}</span>`).join(' ');
  let upsHtml = '';
  for (const [uname, u] of Object.entries(lastHealth || {})) {
    const cbBadge = u.circuitState === 'OPEN' ? 'badge-err' : (u.circuitState === 'HALF_OPEN' ? 'badge-warn' : 'badge-ok');
    const nodes = (u.nodes || []).map(n => {
      const dead = n.down || n.manualDown || n.passiveDown || n.activeHealthy === false;
      const cls = dead ? 'badge-err' : (n.backup ? 'badge-warn' : 'badge-ok');
      const stTxt = n.manualDown ? 'DRAIN' : (n.down ? 'DOWN' : (dead ? 'UNHEALTHY' : (n.backup ? 'BACKUP' : 'UP')));
      return `<span class="badge ${cls}">${esc(n.host)}:${n.port} (${stTxt} ${n.latencyMs ?? 0}ms)</span>`;
    }).join(' ');
    upsHtml += `<div class="sub-box"><div class="flex-gap"><b>${esc(uname)}</b><span class="badge ${cbBadge}">熔断: ${esc(u.circuitState)}</span></div><div class="flex-gap mt-12">${nodes}</div></div>`;
  }
  document.getElementById('dashHealthSummary').innerHTML = `
    <div class="flex-gap">${httpL || '<span class="muted">无活动 HTTP 监听</span>'} ${strmL}</div>
    ${upsHtml || '<div class="muted mt-12">暂无 Upstream 集群</div>'}
  `;
}

async function loadAll() {
  const res = await api('/api/config');
  if (res.ok) {
    cfg = res.config;
    renderAllEditors();
  }
  await loadCerts();
  await studioLoadAst();
  await pollStatus();
}

async function saveCurrentActiveTab() {
  if (document.getElementById('tab-studio')?.classList.contains('active')) {
    return studioSaveAndReload();
  }
  return saveAndReload();
}

function renderAllEditors() {
  renderHttpServers();
  renderUpstreams();
  renderStreamServers();
  renderGlobalForm();
}

function renderHttpServers() {
  const wrap = document.getElementById('httpServersList');
  const srvs = cfg.http_servers || [];
  const certOpts = (cfg.ssl_certs || []).map(c => `<option value="${esc(c.id)}">${esc(c.name || c.id)}</option>`).join('');
  const upOpts = `<option value="">-- 无 / 直接 proxy_pass --</option>` +
    (cfg.upstreams || []).filter(u => (u.type || 'http') === 'http').map(u => `<option value="${esc(u.name)}">${esc(u.name)}</option>`).join('');

  wrap.innerHTML = srvs.map((s, si) => {
    const locsHtml = (s.locations || []).map((l, li) => `
      <div class="sub-box">
        <div class="card-head">
          <div class="flex-gap">
            <span class="badge">${esc(l.match_type || 'prefix')}</span>
            <b class="mono">${esc(l.path || '/')}</b>
            <span class="badge badge-ok">${esc(l.type || 'static')}</span>
          </div>
          <button class="btn btn-xs btn-danger" onclick="removeLocation(${si}, ${li})">删除路由</button>
        </div>
        <div class="form-grid">
          <label>匹配方式
            <select onchange="cfg.http_servers[${si}].locations[${li}].match_type=this.value">
              ${['exact','prefix_stop','prefix','regex','regex_ci'].map(m => `<option value="${m}" ${(l.match_type||'prefix')===m?'selected':''}>${m}</option>`).join('')}
            </select>
          </label>
          <label>路径 Path <input value="${esc(l.path||'/')}" onchange="cfg.http_servers[${si}].locations[${li}].path=this.value" /></label>
          <label>处理类型
            <select onchange="cfg.http_servers[${si}].locations[${li}].type=this.value; renderHttpServers();">
              ${['static','proxy','return','status'].map(t => `<option value="${t}" ${(l.type||'static')===t?'selected':''}>${t}</option>`).join('')}
            </select>
          </label>
          ${l.type === 'proxy' ? `
            <label>目标 Upstream
              <select onchange="cfg.http_servers[${si}].locations[${li}].proxy_upstream=this.value">
                ${(cfg.upstreams || []).filter(u => (u.type || 'http') === 'http').map(u => `<option value="${esc(u.name)}" ${l.proxy_upstream===u.name?'selected':''}>${esc(u.name)}</option>`).join('')}
                <option value="" ${!l.proxy_upstream?'selected':''}>(使用 proxy_pass)</option>
              </select>
            </label>
            <label>proxy_pass URL <input value="${esc(l.proxy_pass||'')}" onchange="cfg.http_servers[${si}].locations[${li}].proxy_pass=this.value" /></label>
            <label>响应缓存 TTL (秒) <input type="number" value="${l.cache_ttl||0}" onchange="cfg.http_servers[${si}].locations[${li}].cache_ttl=+this.value" /></label>
            <label class="inline"><input type="checkbox" ${l.websocket?'checked':''} onchange="cfg.http_servers[${si}].locations[${li}].websocket=this.checked" /> WebSocket 透传</label>
          ` : l.type === 'return' ? `
            <label>返回状态码 <input type="number" value="${l.return_code||200}" onchange="cfg.http_servers[${si}].locations[${li}].return_code=+this.value" /></label>
            <label>返回内容 / Redirect URL <input value="${esc(l.return_body||'')}" onchange="cfg.http_servers[${si}].locations[${li}].return_body=this.value" /></label>
          ` : l.type === 'static' ? `
            <label>根目录 root <input value="${esc(l.root||'')}" placeholder="继承 server.root" onchange="cfg.http_servers[${si}].locations[${li}].root=this.value" /></label>
            <label>try_files <input value="${esc(l.try_files||'')}" placeholder="$uri $uri/ /index.html" onchange="cfg.http_servers[${si}].locations[${li}].try_files=this.value" /></label>
            <label class="inline"><input type="checkbox" ${l.autoindex?'checked':''} onchange="cfg.http_servers[${si}].locations[${li}].autoindex=this.checked" /> 目录浏览 autoindex</label>
          ` : ''}
        </div>
      </div>
    `).join('');

    return `
      <div class="card">
        <div class="card-head">
          <div class="flex-gap">
            <label class="inline"><input type="checkbox" ${s.enabled!==false?'checked':''} onchange="cfg.http_servers[${si}].enabled=this.checked" /> <b>${esc(s.name || ('Server #' + (si+1)))}</b></label>
            <span class="badge ${s.ssl?'badge-ok':''}">${s.ssl ? 'HTTPS / SNI' : 'HTTP'} :${s.listen_port}</span>
          </div>
          <div class="flex-gap">
            <button class="btn btn-xs btn-ghost" onclick="addLocation(${si})">+ 添加 Location</button>
            <button class="btn btn-xs btn-danger" onclick="removeHttpServer(${si})">删除主机</button>
          </div>
        </div>
        <div class="form-grid">
          <label>名称 <input value="${esc(s.name||'')}" onchange="cfg.http_servers[${si}].name=this.value" /></label>
          <label>监听 IP <input value="${esc(s.listen_ip||'0.0.0.0')}" onchange="cfg.http_servers[${si}].listen_ip=this.value" /></label>
          <label>监听端口 <input type="number" value="${s.listen_port||8080}" onchange="cfg.http_servers[${si}].listen_port=+this.value" /></label>
          <label>域名 server_name (空格分隔) <input value="${esc((s.server_names||[]).join(' '))}" onchange="cfg.http_servers[${si}].server_names=this.value.trim().split(/\\s+/)" /></label>
          <label>默认 Root <input value="${esc(s.root||'html')}" onchange="cfg.http_servers[${si}].root=this.value" /></label>
          <label class="inline"><input type="checkbox" ${s.ssl?'checked':''} onchange="cfg.http_servers[${si}].ssl=this.checked; renderHttpServers();" /> 启用 SSL/TLS</label>
          ${s.ssl ? `
            <label>SSL 证书配置
              <select onchange="cfg.http_servers[${si}].ssl_cert_id=this.value">
                ${(cfg.ssl_certs||[]).map(c => `<option value="${esc(c.id)}" ${s.ssl_cert_id===c.id?'selected':''}>${esc(c.name||c.id)}</option>`).join('')}
              </select>
            </label>
          ` : `
            <label class="inline"><input type="checkbox" ${s.http_redirect_https?'checked':''} onchange="cfg.http_servers[${si}].http_redirect_https=this.checked" /> 自动 301 跳转 HTTPS</label>
          `}
          <label class="inline"><input type="checkbox" ${s.gzip!==false?'checked':''} onchange="cfg.http_servers[${si}].gzip=this.checked" /> Gzip 压缩</label>
          <label class="inline"><input type="checkbox" ${s.rate_limit?.enabled?'checked':''} onchange="cfg.http_servers[${si}].rate_limit=cfg.http_servers[${si}].rate_limit||{}; cfg.http_servers[${si}].rate_limit.enabled=this.checked; renderHttpServers();" /> 请求限流 (limit_req)</label>
          ${s.rate_limit?.enabled ? `
            <label>限流速率 (req/s) <input type="number" value="${s.rate_limit.rate_per_sec||100}" onchange="cfg.http_servers[${si}].rate_limit.rate_per_sec=+this.value" /></label>
            <label>突发容量 burst <input type="number" value="${s.rate_limit.burst||50}" onchange="cfg.http_servers[${si}].rate_limit.burst=+this.value" /></label>
          ` : ''}
        </div>
        ${locsHtml}
      </div>
    `;
  }).join('');
}

function addHttpServer() {
  cfg.http_servers.push({
    id: 'srv_' + Date.now(), name: 'New HTTP Site', enabled: true,
    listen_ip: '0.0.0.0', listen_port: 8081, ssl: false, ssl_cert_id: 'default',
    server_names: ['localhost'], root: 'html', index: ['index.html'], gzip: true,
    rate_limit: { enabled: false, rate_per_sec: 100, burst: 50 },
    locations: [{ match_type: 'prefix', path: '/', type: 'static', root: 'html', index: ['index.html'], autoindex: true }]
  });
  renderHttpServers();
}
function removeHttpServer(i) { cfg.http_servers.splice(i, 1); renderHttpServers(); }
function addLocation(si) {
  cfg.http_servers[si].locations = cfg.http_servers[si].locations || [];
  cfg.http_servers[si].locations.push({ match_type: 'prefix', path: '/new', type: 'proxy', proxy_upstream: (cfg.upstreams[0]?.name || ''), websocket: false });
  renderHttpServers();
}
function removeLocation(si, li) { cfg.http_servers[si].locations.splice(li, 1); renderHttpServers(); }

function renderUpstreams() {
  const wrap = document.getElementById('upstreamsList');
  wrap.innerHTML = (cfg.upstreams || []).map((u, ui) => {
    const hc = u.health_check || (u.health_check = { enabled: true, protocol: 'http', path: '/health', interval_ms: 3000, fall: 2, rise: 2, expected_status: 200 });
    const cb = u.circuit_breaker || (u.circuit_breaker = { enabled: true, error_threshold: 5, open_ms: 10000 });
    const fb = u.fallback || (u.fallback = { enabled: false, status: 503, content_type: 'application/json', body: '{"error":"unavailable"}' });
    const hInfo = lastHealth[u.name] || {};

    const nodesHtml = (u.nodes || []).map((nd, ni) => {
      const hn = (hInfo.nodes || [])[ni] || {};
      const dead = nd.down || hn.manualDown || hn.passiveDown || hn.activeHealthy === false;
      return `
        <tr>
          <td><input value="${esc(nd.host)}" onchange="cfg.upstreams[${ui}].nodes[${ni}].host=this.value" style="width:130px" /></td>
          <td><input type="number" value="${nd.port}" onchange="cfg.upstreams[${ui}].nodes[${ni}].port=+this.value" style="width:80px" /></td>
          <td><input type="number" value="${nd.weight||1}" onchange="cfg.upstreams[${ui}].nodes[${ni}].weight=+this.value" style="width:65px" /></td>
          <td><input type="number" value="${nd.max_fails||3}" onchange="cfg.upstreams[${ui}].nodes[${ni}].max_fails=+this.value" style="width:65px" /></td>
          <td><input type="checkbox" ${nd.backup?'checked':''} onchange="cfg.upstreams[${ui}].nodes[${ni}].backup=this.checked" /></td>
          <td><input type="checkbox" ${nd.down?'checked':''} onchange="cfg.upstreams[${ui}].nodes[${ni}].down=this.checked" /></td>
          <td data-hbadge="${esc(u.name)}:${ni}">
            <span class="badge ${dead?'badge-err':'badge-ok'}">${hn.manualDown?'DRAIN':(dead?'DOWN':'UP')} (${hn.latencyMs??0}ms)</span>
          </td>
          <td class="flex-gap">
            <button class="btn btn-xs btn-ghost" onclick="toggleDrain('${esc(u.name)}', ${ni+1}, ${hn.manualDown?false:true})">${hn.manualDown?'恢复':'摘除'}</button>
            <button class="btn btn-xs btn-danger" onclick="cfg.upstreams[${ui}].nodes.splice(${ni},1); renderUpstreams();">删</button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="card">
        <div class="card-head">
          <div class="flex-gap">
            <b>${esc(u.name)}</b>
            <span class="badge">${esc(u.type||'http')}</span>
            <span class="badge badge-ok">${esc(u.lb||'round_robin')}</span>
            <span class="badge ${hInfo.circuitState==='OPEN'?'badge-err':'badge-ok'}" data-cb="${esc(u.name)}">熔断: ${esc(hInfo.circuitState||'CLOSED')}</span>
          </div>
          <div class="flex-gap">
            <button class="btn btn-xs btn-ghost" onclick="cfg.upstreams[${ui}].nodes.push({host:'127.0.0.1',port:18080,weight:1,max_fails:3,fail_timeout:10}); renderUpstreams();">+ 添加节点</button>
            <button class="btn btn-xs btn-danger" onclick="cfg.upstreams.splice(${ui},1); renderUpstreams();">删除集群</button>
          </div>
        </div>
        <div class="form-grid">
          <label>集群名称 <input value="${esc(u.name)}" onchange="cfg.upstreams[${ui}].name=this.value" /></label>
          <label>类型
            <select onchange="cfg.upstreams[${ui}].type=this.value">
              <option value="http" ${(u.type||'http')==='http'?'selected':''}>http</option>
              <option value="stream" ${u.type==='stream'?'selected':''}>stream</option>
            </select>
          </label>
          <label>负载均衡算法
            <select onchange="cfg.upstreams[${ui}].lb=this.value">
              ${['round_robin','least_conn','ip_hash','hash_consistent','random'].map(a => `<option value="${a}" ${u.lb===a?'selected':''}>${a}</option>`).join('')}
            </select>
          </label>
          <label>连接池 Keepalive <input type="number" value="${u.keepalive||32}" onchange="cfg.upstreams[${ui}].keepalive=+this.value" /></label>
        </div>

        <table class="table">
          <thead><tr><th>Host</th><th>Port</th><th>权重</th><th>max_fails</th><th>Backup</th><th>Down</th><th>实时健康</th><th>操作</th></tr></thead>
          <tbody>${nodesHtml}</tbody>
        </table>

        <div class="sub-box">
          <div class="form-grid">
            <label class="inline"><input type="checkbox" ${hc.enabled?'checked':''} onchange="cfg.upstreams[${ui}].health_check.enabled=this.checked" /> 启用主动健康检查</label>
            <label>探针协议
              <select onchange="cfg.upstreams[${ui}].health_check.protocol=this.value">
                ${['http','tcp','tls'].map(p => `<option value="${p}" ${hc.protocol===p?'selected':''}>${p}</option>`).join('')}
              </select>
            </label>
            <label>HTTP 探针路径 <input value="${esc(hc.path||'/health')}" onchange="cfg.upstreams[${ui}].health_check.path=this.value" /></label>
            <label>探针周期 (ms) <input type="number" value="${hc.interval_ms||3000}" onchange="cfg.upstreams[${ui}].health_check.interval_ms=+this.value" /></label>
            <label class="inline"><input type="checkbox" ${cb.enabled?'checked':''} onchange="cfg.upstreams[${ui}].circuit_breaker.enabled=this.checked" /> 启用熔断器</label>
            <label>熔断错误阈值 <input type="number" value="${cb.error_threshold||5}" onchange="cfg.upstreams[${ui}].circuit_breaker.error_threshold=+this.value" /></label>
            <label>熔断冷却 (ms) <input type="number" value="${cb.open_ms||10000}" onchange="cfg.upstreams[${ui}].circuit_breaker.open_ms=+this.value" /></label>
            <label class="inline"><input type="checkbox" ${fb.enabled?'checked':''} onchange="cfg.upstreams[${ui}].fallback.enabled=this.checked" /> 启用全挂降级兜底 (Fallback)</label>
            <label>兜底状态码 <input type="number" value="${fb.status||503}" onchange="cfg.upstreams[${ui}].fallback.status=+this.value" /></label>
            <label>兜底响应 Body <input value="${esc(fb.body||'')}" onchange="cfg.upstreams[${ui}].fallback.body=this.value" /></label>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderUpstreamsHealthBadges() {
  for (const [uname, u] of Object.entries(lastHealth || {})) {
    const cbEl = document.querySelector(`[data-cb="${uname}"]`);
    if (cbEl) {
      cbEl.textContent = `熔断: ${u.circuitState || 'CLOSED'}`;
      cbEl.className = `badge ${u.circuitState==='OPEN'?'badge-err':'badge-ok'}`;
    }
    (u.nodes || []).forEach((hn, ni) => {
      const td = document.querySelector(`[data-hbadge="${uname}:${ni}"]`);
      if (td) {
        const dead = hn.down || hn.manualDown || hn.passiveDown || hn.activeHealthy === false;
        td.innerHTML = `<span class="badge ${dead?'badge-err':'badge-ok'}">${hn.manualDown?'DRAIN':(dead?'DOWN':'UP')} (${hn.latencyMs??0}ms, conn=${hn.activeConns??0})</span>`;
      }
    });
  }
}

async function toggleDrain(upName, nodeIdx, down) {
  const res = await api('/api/upstreams/node-state', 'POST', { upstream: upName, nodeIdx, down });
  if (res.ok) {
    lastHealth = res.upstreams || {};
    renderUpstreamsHealthBadges();
    toast(down ? '节点已手动摘除 (DRAIN)' : '节点已恢复上线');
  }
}

function addUpstream() {
  cfg.upstreams.push({
    id: 'up_' + Date.now(), name: 'new_pool_' + (cfg.upstreams.length + 1), type: 'http', lb: 'round_robin', keepalive: 32,
    proxy_next_upstream: ['error', 'timeout', 'http_502', 'http_503', 'http_504'],
    health_check: { enabled: true, protocol: 'http', path: '/health', interval_ms: 3000, timeout_ms: 1200, fall: 2, rise: 2, expected_status: 200 },
    circuit_breaker: { enabled: true, error_threshold: 5, open_ms: 10000 },
    fallback: { enabled: true, status: 503, content_type: 'application/json', body: '{"error":"fallback"}' },
    nodes: [{ host: '127.0.0.1', port: 18090, weight: 1, max_fails: 3, fail_timeout: 10, backup: false, down: false }]
  });
  renderUpstreams();
}

function renderStreamServers() {
  const wrap = document.getElementById('streamServersList');
  wrap.innerHTML = (cfg.stream_servers || []).map((ss, si) => `
    <div class="card">
      <div class="card-head">
        <div class="flex-gap">
          <label class="inline"><input type="checkbox" ${ss.enabled!==false?'checked':''} onchange="cfg.stream_servers[${si}].enabled=this.checked" /> <b>${esc(ss.name||('Stream #'+(si+1)))}</b></label>
          <span class="badge">${esc((ss.protocol||'tcp').toUpperCase())} :${ss.listen_port}</span>
          ${ss.ssl_preread ? '<span class="badge badge-ok">ssl_preread SNI</span>' : ''}
          ${ss.ssl ? '<span class="badge badge-ok">TLS 终结</span>' : ''}
        </div>
        <button class="btn btn-xs btn-danger" onclick="cfg.stream_servers.splice(${si},1); renderStreamServers();">删除</button>
      </div>
      <div class="form-grid">
        <label>名称 <input value="${esc(ss.name||'')}" onchange="cfg.stream_servers[${si}].name=this.value" /></label>
        <label>协议
          <select onchange="cfg.stream_servers[${si}].protocol=this.value">
            <option value="tcp" ${(ss.protocol||'tcp')==='tcp'?'selected':''}>TCP</option>
            <option value="udp" ${ss.protocol==='udp'?'selected':''}>UDP</option>
          </select>
        </label>
        <label>监听 IP <input value="${esc(ss.listen_ip||'0.0.0.0')}" onchange="cfg.stream_servers[${si}].listen_ip=this.value" /></label>
        <label>监听端口 <input type="number" value="${ss.listen_port||9000}" onchange="cfg.stream_servers[${si}].listen_port=+this.value" /></label>
        <label>默认目标 Upstream
          <select onchange="cfg.stream_servers[${si}].proxy_upstream=this.value">
            ${(cfg.upstreams||[]).map(u => `<option value="${esc(u.name)}" ${ss.proxy_upstream===u.name?'selected':''}>${esc(u.name)} (${esc(u.type||'http')})</option>`).join('')}
          </select>
        </label>
        <label>超时时间 (秒) <input type="number" value="${ss.proxy_timeout_sec||30}" onchange="cfg.stream_servers[${si}].proxy_timeout_sec=+this.value" /></label>
        <label class="inline"><input type="checkbox" ${ss.ssl?'checked':''} onchange="cfg.stream_servers[${si}].ssl=this.checked" /> TLS 终结</label>
        <label class="inline"><input type="checkbox" ${ss.ssl_preread?'checked':''} onchange="cfg.stream_servers[${si}].ssl_preread=this.checked" /> ssl_preread (SNI 无解密透传)</label>
      </div>
    </div>
  `).join('');
}

function addStreamServer() {
  cfg.stream_servers.push({
    id: 'stream_' + Date.now(), name: 'New Stream L4', enabled: true,
    listen_ip: '0.0.0.0', listen_port: 9001, protocol: 'tcp', ssl: false, ssl_cert_id: 'default',
    ssl_preread: false, proxy_upstream: (cfg.upstreams.find(u=>u.type==='stream')?.name || cfg.upstreams[0]?.name || ''),
    proxy_timeout_sec: 30, sni_routes: []
  });
  renderStreamServers();
}

async function loadCerts() {
  const res = await api('/api/certs');
  if (!res.ok) return;
  certsCache = res.certs || [];
  document.getElementById('certsList').innerHTML = `
    <table class="table">
      <thead><tr><th>ID</th><th>名称</th><th>域名 (SNI)</th><th>文件</th><th>签发主题 / 有效期</th></tr></thead>
      <tbody>
        ${certsCache.map(c => `
          <tr>
            <td class="mono">${esc(c.id)}</td>
            <td>${esc(c.name)}</td>
            <td class="mono">${esc((c.domains||[]).join(', '))}</td>
            <td class="mono">${esc(c.certFile || c.pfxFile)}</td>
            <td>${c.info?.valid ? `<span class="badge badge-ok">有效</span> ${esc(c.info.subject||'')} (${esc((c.info.notAfter||'').slice(0,10))})` : `<span class="badge badge-err">${esc(c.info?.error||'无效')}</span>`}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function generateSelfSignedCert() {
  const res = await api('/api/certs/self-signed', 'POST', {
    id: document.getElementById('genCertId').value.trim(),
    cn: document.getElementById('genCertCn').value.trim(),
    san: document.getElementById('genCertSan').value.trim(),
    days: +document.getElementById('genCertDays').value || 3650
  });
  if (res.ok) {
    toast('自签名 SSL 证书已生成并热加载！');
    await loadAll();
  } else {
    toast('生成失败: ' + (res.error || 'unknown'), 'err');
  }
}

async function addCustomCert() {
  const id = document.getElementById('addCertId').value.trim();
  const doms = document.getElementById('addCertDomains').value.split(',').map(s => s.trim()).filter(Boolean);
  const cf = document.getElementById('addCertFile').value.trim();
  const kf = document.getElementById('addKeyFile').value.trim();
  if (!id || !cf) return toast('请填写证书 ID 与文件路径', 'err');
  const entry = { id, name: id, domains: doms, alpn: 'http/1.1' };
  if (cf.toLowerCase().endsWith('.pfx')) { entry.pfxFile = cf; entry.password = kf; }
  else { entry.certFile = cf; entry.keyFile = kf; }
  cfg.ssl_certs.push(entry);
  await saveAndReload();
}

function renderGlobalForm() {
  const g = cfg.global || {};
  document.getElementById('globalSettingsForm').innerHTML = `
    <label>worker_processes <input value="${esc(g.worker_processes||'auto')}" onchange="cfg.global.worker_processes=this.value" /></label>
    <label>worker_connections <input type="number" value="${g.worker_connections||4096}" onchange="cfg.global.worker_connections=+this.value" /></label>
    <label>keepalive_timeout (s) <input type="number" value="${g.keepalive_timeout||65}" onchange="cfg.global.keepalive_timeout=+this.value" /></label>
    <label>keepalive_requests <input type="number" value="${g.keepalive_requests||1000}" onchange="cfg.global.keepalive_requests=+this.value" /></label>
    <label>client_max_body_size (B) <input type="number" value="${g.client_max_body_size||10485760}" onchange="cfg.global.client_max_body_size=+this.value" /></label>
    <label>gzip_min_length (B) <input type="number" value="${g.gzip_min_length||256}" onchange="cfg.global.gzip_min_length=+this.value" /></label>
    <label>gzip_comp_level (1-9) <input type="number" value="${g.gzip_comp_level||5}" onchange="cfg.global.gzip_comp_level=+this.value" /></label>
    <label class="inline"><input type="checkbox" ${g.gzip!==false?'checked':''} onchange="cfg.global.gzip=this.checked" /> 全局开启 Gzip</label>
  `;
}

async function refreshNginxConf() {
  const res = await api('/api/nginx-conf/export');
  if (res.ok) document.getElementById('nginxConfEditor').value = res.conf;
}

async function importNginxConfText() {
  const conf = document.getElementById('nginxConfEditor').value;
  const res = await api('/api/nginx-conf/import', 'POST', { conf });
  if (res.ok) {
    cfg = res.config;
    renderAllEditors();
    toast('nginx.conf 已成功解析并热重载！');
    loadSnapshots();
  } else {
    toast('导入失败: ' + (res.errors || []).join('; '), 'err');
  }
}

async function loadSnapshots() {
  const res = await api('/api/snapshots');
  if (!res.ok) return;
  const list = res.snapshots || [];
  document.getElementById('snapshotsList').innerHTML = list.length ? `
    <table class="table">
      <thead><tr><th>快照 ID</th><th>大小</th><th>操作</th></tr></thead>
      <tbody>
        ${list.slice(0, 15).map(s => `
          <tr>
            <td class="mono">${esc(s.id)}</td>
            <td>${s.size} B</td>
            <td><button class="btn btn-xs btn-primary" onclick="rollbackSnap('${esc(s.id)}')">回滚到此快照</button></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : '<div class="muted">暂无历史快照（每次保存配置自动生成快照）</div>';
}

async function rollbackSnap(id) {
  const res = await api('/api/snapshots/rollback', 'POST', { id });
  if (res.ok) {
    cfg = res.config;
    renderAllEditors();
    toast('已回滚至快照 ' + id);
  } else {
    toast('回滚失败: ' + (res.error || ''), 'err');
  }
}

async function validateCurrentConfig() {
  const res = await api('/api/config/validate', 'POST', cfg);
  if (res.ok) toast('配置校验通过 (syntax ok)' + (res.warns?.length ? `，警告: ${res.warns.join('; ')}` : ''));
  else toast('校验失败: ' + (res.errors || []).join('; '), 'err');
}

async function saveAndReload() {
  const res = await api('/api/config', 'POST', cfg);
  if (res.ok) {
    cfg = res.config;
    await studioLoadAst();
    toast('配置已保存并热重载成功！');
    pollStatus();
  } else {
    toast('重载失败: ' + (res.errors || []).join('; '), 'err');
  }
}

async function startServer() {
  const res = await api('/api/server/start', 'POST');
  if (res.ok) { toast('DitNginx 已启动'); pollStatus(); }
  else toast('启动失败: ' + (res.error || ''), 'err');
}

async function stopServer() {
  await api('/api/server/stop', 'POST');
  toast('DitNginx 数据面已停止');
  pollStatus();
}

async function resetMetrics() {
  await api('/api/metrics/reset', 'POST');
  pollStatus();
}

async function runSelfBench() {
  const port = +document.getElementById('benchPort').value || 8080;
  const concurrency = +document.getElementById('benchConc').value || 16;
  const rounds = +document.getElementById('benchRounds').value || 100;
  document.getElementById('benchResultText').textContent = '压测运行中...';
  const res = await api('/api/bench/run', 'POST', { port, concurrency, rounds });
  if (res.ok && res.bench) {
    const b = res.bench;
    document.getElementById('benchResultText').textContent =
      `端口 ${b.port}: ${b.requests} 请求 / ${b.elapsedSec}s => ${b.qps.toLocaleString()} req/s (错误=${b.errors})`;
    pollStatus();
  }
}

function switchLogType(t) {
  currentLogType = t;
  document.getElementById('btnLogAccess').className = 'btn btn-sm ' + (t === 'access' ? 'btn-primary' : 'btn-ghost');
  document.getElementById('btnLogError').className = 'btn btn-sm ' + (t === 'error' ? 'btn-primary' : 'btn-ghost');
  fetchLogs();
}

async function fetchLogs() {
  const res = await api('/api/logs?type=' + currentLogType);
  if (res.ok) {
    logsData = res.logs || [];
    renderLogs();
  }
}

function renderLogs() {
  const kw = document.getElementById('logFilter').value.trim().toLowerCase();
  const filtered = kw ? logsData.filter(l => l.toLowerCase().includes(kw)) : logsData;
  document.getElementById('logsView').textContent = filtered.slice().reverse().join('\n') || '(暂无日志)';
}

async function clearLogs() {
  await api('/api/logs/clear', 'POST');
  logsData = [];
  renderLogs();
  toast('日志已清空');
}

loadAll();
setInterval(pollStatus, 1000);
setInterval(() => {
  if (document.getElementById('tab-logs').classList.contains('active')) fetchLogs();
}, 2000);
