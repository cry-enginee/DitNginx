// DitNginx Visual nginx.conf Studio — Lossless AST Tree, Visual Directive Forms, Live Sync & SVG Topology
const NGX_DIRECTIVE_CATALOG = {
  root: [
    { name: 'worker_processes', label: '工作进程/核心数', type: 'text', def: ['auto'], desc: 'auto 自动匹配 CPU 逻辑核数，或指定 1-64' },
    { name: 'error_log', label: '错误日志路径', type: 'text', def: ['logs/error.log', 'warn'], desc: '错误日志文件与级别 (debug/info/warn/error)' },
    { name: 'pid', label: 'PID 文件路径', type: 'text', def: ['logs/nginx.pid'], desc: '主进程 PID 文件路径' },
    { name: 'include', label: '引入外部配置', type: 'text', def: ['conf.d/*.conf'], desc: '引入子配置文件' }
  ],
  events: [
    { name: 'worker_connections', label: '单 Worker 最大连接数', type: 'number', def: ['4096'], desc: '每个 IOCP Worker 并发连接上限' },
    { name: 'multi_accept', label: '批量接收连接', type: 'toggle', def: ['on'], desc: '单次事件循环接收全部就绪连接' }
  ],
  http: [
    { name: 'keepalive_timeout', label: 'Keep-Alive 超时', type: 'text', def: ['65s'], desc: '客户端长连接空闲超时时间' },
    { name: 'keepalive_requests', label: '单连接最大请求数', type: 'number', def: ['10000'], desc: '单个长连接可复用的最大请求数' },
    { name: 'client_max_body_size', label: '最大请求体大小', type: 'text', def: ['10m'], desc: '允许上传的最大 Body（如 10m / 100m）' },
    { name: 'gzip', label: '启用 Gzip 压缩', type: 'toggle', def: ['on'], desc: '开启响应体实时 Gzip 压缩' },
    { name: 'gzip_min_length', label: 'Gzip 最小触发字节', type: 'number', def: ['256'], desc: '小于该字节数的响应不压缩' },
    { name: 'gzip_comp_level', label: 'Gzip 压缩级别 (1-9)', type: 'number', def: ['5'], desc: '1 最快 / 9 压缩率最高' },
    { name: 'gzip_types', label: 'Gzip 压缩 MIME 类型', type: 'text', def: ['text/plain', 'text/css', 'application/json', 'application/javascript'], desc: '除 text/html 外启用压缩的 MIME' },
    { name: 'access_log', label: '访问日志路径', type: 'text', def: ['logs/access.log'], desc: '访问日志路径，或 off 关闭' },
    { name: 'server_tokens', label: '响应头显示版本号', type: 'toggle', def: ['off'], desc: 'off 隐藏详细版本增强安全性' },
    { name: 'sendfile', label: '零拷贝文件传输', type: 'toggle', def: ['on'], desc: '启用高效静态文件发送' },
    { name: 'limit_req_zone', label: '限流区域定义', type: 'text', def: ['$binary_remote_addr', 'zone=api_limit:10m', 'rate=50r/s'], desc: '定义令牌桶限流区域' },
    { name: 'limit_conn_zone', label: '并发连接限制区域', type: 'text', def: ['$binary_remote_addr', 'zone=conn_limit:10m'], desc: '定义单 IP 并发连接限制区' },
    { name: 'include', label: '引入配置文件', type: 'text', def: ['mime.types'], desc: '引入外部配置片段' }
  ],
  upstream: [
    { name: 'server', label: '后端节点', type: 'server_node', def: ['127.0.0.1:18081', 'weight=1', 'max_fails=3', 'fail_timeout=10s'], desc: '后端地址与权重/容灾参数 (weight/max_fails/fail_timeout/backup/down)' },
    { name: 'least_conn', label: '最少连接负载均衡', type: 'flag', def: [], desc: '优先转发给当前活跃连接最少的节点' },
    { name: 'ip_hash', label: '源 IP 哈希会话保持', type: 'flag', def: [], desc: '同一客户端 IP 固定路由到同一后端' },
    { name: 'hash', label: '一致性哈希', type: 'text', def: ['$remote_addr', 'consistent'], desc: '按变量做一致性哈希路由' },
    { name: 'random', label: '加权随机路由', type: 'flag', def: [], desc: '按权重随机分发请求' },
    { name: 'keepalive', label: '后端连接池大小', type: 'number', def: ['32'], desc: '每个 Worker 缓存的后端 Keep-Alive 空闲连接数' },
    { name: 'health_check', label: '主动健康探针 (容灾)', type: 'text', def: ['protocol=http', 'uri=/health', 'interval=3s', 'fails=2', 'passes=2'], desc: '周期主动探测后端节点健康状态' },
    { name: 'circuit_breaker', label: '集群熔断器 (容灾)', type: 'text', def: ['threshold=5', 'open=10s'], desc: '错误超阈值自动熔断并在冷却后半开恢复' },
    { name: 'failover_fallback', label: '全挂降级兜底 (容灾)', type: 'text', def: ['503', '{"error":"service_unavailable","fallback":true}'], desc: '所有主备节点均故障时返回的降级状态码与内容' }
  ],
  server: [
    { name: 'listen', label: '监听端口与协议', type: 'text', def: ['8080'], desc: '如 8080、443 ssl、127.0.0.1:8443 ssl' },
    { name: 'server_name', label: '绑定域名 (支持通配)', type: 'text', def: ['localhost'], desc: '空格分隔多个域名，支持 *.example.com 与 _' },
    { name: 'root', label: '站点根目录', type: 'text', def: ['html'], desc: '静态文件默认根目录' },
    { name: 'index', label: '默认首页文件', type: 'text', def: ['index.html', 'index.htm'], desc: '目录默认查找的索引文件' },
    { name: 'ssl_certificate', label: 'SSL 证书文件 (PEM)', type: 'cert_picker', def: ['conf/certs/default.crt'], desc: 'X.509 证书链文件路径' },
    { name: 'ssl_certificate_key', label: 'SSL 私钥文件 (PEM)', type: 'text', def: ['conf/certs/default.key'], desc: '对应证书的私钥文件路径' },
    { name: 'ssl_protocols', label: 'TLS 协议版本', type: 'text', def: ['TLSv1.2', 'TLSv1.3'], desc: '允许协商的 TLS 版本' },
    { name: 'gzip', label: '本站点 Gzip 开关', type: 'toggle', def: ['on'], desc: '覆盖全局 Gzip 开关' },
    { name: 'autoindex', label: '目录文件列表', type: 'toggle', def: ['off'], desc: '无 index 文件时是否展示目录索引' },
    { name: 'limit_req', label: '应用限流规则', type: 'text', def: ['zone=api_limit', 'burst=50', 'nodelay'], desc: '绑定 http 块中定义的 limit_req_zone' },
    { name: 'add_header', label: '自定义响应头', type: 'text', def: ['X-Frame-Options', 'SAMEORIGIN'], desc: '附加 HTTP 响应头（如 HSTS / CORS）' },
    { name: 'return', label: '直接返回 / 跳转', type: 'text', def: ['301', 'https://$host$request_uri'], desc: '常用于 HTTP 301 自动跳转 HTTPS' }
  ],
  location: [
    { name: 'proxy_pass', label: '反向代理目标', type: 'proxy_picker', def: ['http://backend_pool'], desc: '上游集群名 (http://backend_pool) 或直接地址 (http://127.0.0.1:8000)' },
    { name: 'proxy_set_header', label: '转发请求头', type: 'text', def: ['X-Real-IP', '$remote_addr'], desc: '向后端透传 Host / X-Real-IP / X-Forwarded-For / Upgrade' },
    { name: 'proxy_next_upstream', label: '故障自动重试条件', type: 'text', def: ['error', 'timeout', 'http_502', 'http_503', 'http_504'], desc: '后端异常时自动切换至下一个健康节点' },
    { name: 'proxy_cache_valid', label: '代理响应缓存 TTL', type: 'text', def: ['200', '30s'], desc: '缓存后端 200 响应的时长' },
    { name: 'root', label: '静态根目录', type: 'text', def: ['html'], desc: '静态资源根目录' },
    { name: 'alias', label: '路径别名映射', type: 'text', def: ['html/assets'], desc: '将当前 location 前缀替换为指定目录' },
    { name: 'index', label: '默认索引文件', type: 'text', def: ['index.html', 'index.htm'], desc: '目录默认文件' },
    { name: 'try_files', label: 'SPA/文件回退顺序', type: 'text', def: ['$uri', '$uri/', '/index.html'], desc: '按顺序尝试文件，常用于 Vue/React 单页应用' },
    { name: 'autoindex', label: '目录列表浏览', type: 'toggle', def: ['off'], desc: '开启 HTML 目录文件列表' },
    { name: 'add_header', label: '附加响应头', type: 'text', def: ['Cache-Control', 'public, max-age=3600'], desc: '追加自定义 HTTP 响应头' },
    { name: 'return', label: '直接返回状态/内容', type: 'text', def: ['200', 'OK'], desc: '不经后端直接返回状态码与响应文本或重定向 URL' },
    { name: 'rewrite', label: 'URL 正则重写', type: 'text', def: ['^/old/(.*)$', '/new/$1', 'permanent'], desc: '正则改写请求路径 (last/break/redirect/permanent)' },
    { name: 'stub_status', label: '状态监控端点', type: 'flag', def: [], desc: '暴露标准 Nginx Active connections 监控指标' },
    { name: 'allow', label: '允许访问 IP', type: 'text', def: ['127.0.0.1'], desc: 'IP 白名单' },
    { name: 'deny', label: '拒绝访问 IP', type: 'text', def: ['all'], desc: 'IP 黑名单（支持 all）' },
    { name: 'limit_req', label: '路由级限流', type: 'text', def: ['zone=api_limit', 'burst=20', 'nodelay'], desc: '对该 location 应用请求速率限制' }
  ],
  stream: [
    { name: 'proxy_timeout', label: '全局流转发超时', type: 'text', def: ['30s'], desc: '四层流连接空闲超时' },
    { name: 'proxy_connect_timeout', label: '上游建连超时', type: 'text', def: ['3s'], desc: '连接后端 TCP 上游的最大等待时间' }
  ],
  stream_server: [
    { name: 'listen', label: '监听端口 (TCP/UDP/SSL)', type: 'text', def: ['9000'], desc: '如 9000、9000 udp、9443 ssl' },
    { name: 'proxy_pass', label: '转发目标 Upstream', type: 'stream_proxy_picker', def: ['tcp_cluster'], desc: '目标 stream upstream 名称或 $sni_upstream 变量' },
    { name: 'ssl_preread', label: 'SNI 无解密透传', type: 'toggle', def: ['on'], desc: '不解密 TLS 直接读取 ClientHello SNI 路由转发' },
    { name: 'ssl_certificate', label: 'TLS 终结证书', type: 'cert_picker', def: ['conf/certs/default.crt'], desc: 'listen ... ssl 模式下使用的证书' },
    { name: 'ssl_certificate_key', label: 'TLS 终结私钥', type: 'text', def: ['conf/certs/default.key'], desc: 'listen ... ssl 模式下使用的私钥' },
    { name: 'proxy_timeout', label: '转发空闲超时', type: 'text', def: ['30s'], desc: 'TCP/UDP 会话无数据超时断开时间' },
    { name: 'proxy_connect_timeout', label: '上游建连超时', type: 'text', def: ['2s'], desc: '连接后端超时时间' }
  ],
  map: [
    { name: 'default', label: '默认回退目标', type: 'text', def: ['tcp_cluster'], desc: '未命中任何 SNI/键时的默认目标' }
  ]
};

const STUDIO_STATE = {
  ast: null,
  path: 'conf/nginx.conf',
  raw: '',
  selectedId: 'root',
  viewMode: 'visual', // 'visual' | 'topology'
  rawEditMode: false,
  dirty: false,
  idSeq: 1000
};

function studioNewId() {
  STUDIO_STATE.idSeq += 1;
  return 'v' + STUDIO_STATE.idSeq;
}

function studioFindNode(root, id, parent = null) {
  if (!root) return null;
  if (root.id === id) return { node: root, parent };
  for (const ch of (root.children || [])) {
    const f = studioFindNode(ch, id, root);
    if (f) return f;
  }
  return null;
}

function studioBlockContext(node, parent) {
  if (!node || node.type === 'root') return 'root';
  const nm = (node.name || '').toLowerCase();
  if (nm === 'server' && parent && (parent.name || '').toLowerCase() === 'stream') return 'stream_server';
  if (NGX_DIRECTIVE_CATALOG[nm]) return nm;
  return 'http';
}

function studioDirectiveMeta(ctx, dirName) {
  const list = NGX_DIRECTIVE_CATALOG[ctx] || [];
  const low = (dirName || '').toLowerCase();
  return list.find(x => x.name === low) ||
    Object.values(NGX_DIRECTIVE_CATALOG).flat().find(x => x.name === low) ||
    null;
}

function studioListUpstreamNames(typeFilter = null) {
  const names = [];
  if (!STUDIO_STATE.ast) return names;
  const walk = (blk, inStream) => {
    for (const ch of (blk.children || [])) {
      if (ch.type === 'block') {
        const nm = (ch.name || '').toLowerCase();
        if (nm === 'upstream' && ch.args && ch.args[0]) {
          if (!typeFilter || (typeFilter === 'stream' ? inStream : !inStream)) {
            names.push(ch.args[0]);
          }
        } else {
          walk(ch, inStream || nm === 'stream');
        }
      }
    }
  };
  walk(STUDIO_STATE.ast, false);
  return names;
}

// Client-side lossless serializer matching server `nginx_ast.serialize` for 0ms instant preview!
function studioQuoteArg(val, forcedQuote) {
  let s = String(val ?? '');
  let q = forcedQuote || '';
  if (!q) {
    if (s.length === 0 || /[\s;{}#"]/.test(s)) q = '"';
  }
  if (q === '"') return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  if (q === "'") return "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  return s;
}

function studioSerializeToLines(nodes, indent = 0, out = []) {
  const pad = '    '.repeat(indent);
  for (const nd of (nodes || [])) {
    if (nd.type === 'comment') {
      out.push({ id: nd.id, text: pad + (nd.text || '#') });
    } else if (nd.type === 'directive') {
      const parts = [nd.name || ''];
      const args = nd.args || [];
      const aq = nd.argQuotes || [];
      for (let i = 0; i < args.length; i++) parts.push(studioQuoteArg(args[i], aq[i]));
      out.push({ id: nd.id, text: pad + parts.join(' ') + ';' });
    } else if (nd.type === 'block') {
      const parts = [nd.name || ''];
      const args = nd.args || [];
      const aq = nd.argQuotes || [];
      for (let i = 0; i < args.length; i++) parts.push(studioQuoteArg(args[i], aq[i]));
      out.push({ id: nd.id, text: pad + parts.join(' ') + ' {' });
      studioSerializeToLines(nd.children || [], indent + 1, out);
      out.push({ id: nd.id, text: pad + '}' });
      if (indent === 0) out.push({ id: null, text: '' });
    }
  }
  return out;
}

function studioAstToText(ast) {
  const lines = studioSerializeToLines(ast?.children || [], 0, []);
  while (lines.length > 0 && lines[lines.length - 1].text === '') lines.pop();
  return lines.map(l => l.text).join('\n') + '\n';
}

function studioHighlightLine(line) {
  const t = line.trim();
  if (t.startsWith('#')) return `<span class="hl-com">${esc(line)}</span>`;
  const m = line.match(/^(\s*)([a-zA-Z_][a-zA-Z0-9_-]*)(.*)$/);
  if (!m) return esc(line);
  const [, sp, kw, rest] = m;
  const isBlockKw = ['http', 'events', 'server', 'location', 'upstream', 'stream', 'map'].includes(kw.toLowerCase());
  let restHtml = esc(rest)
    .replace(/(\$[a-zA-Z0-9_]+)/g, '<span class="hl-var">$1</span>')
    .replace(/(&quot;[^&]*?&quot;)/g, '<span class="hl-str">$1</span>')
    .replace(/([{};])/g, '<span class="hl-punc">$1</span>');
  return `${esc(sp)}<span class="${isBlockKw ? 'hl-blk' : 'hl-kw'}">${esc(kw)}</span>${restHtml}`;
}

async function studioLoadAst() {
  const res = await api('/api/nginx-conf/ast');
  if (!res.ok) return;
  STUDIO_STATE.ast = res.ast;
  STUDIO_STATE.path = res.path || 'conf/nginx.conf';
  STUDIO_STATE.raw = res.raw || studioAstToText(res.ast);
  STUDIO_STATE.dirty = false;
  const pathEl = document.getElementById('studioConfPath');
  if (pathEl) pathEl.value = STUDIO_STATE.path;
  if (!studioFindNode(STUDIO_STATE.ast, STUDIO_STATE.selectedId)) {
    // Select first http server by default for immediate visual impact
    const firstSrv = findFirstBlock(STUDIO_STATE.ast, 'server');
    STUDIO_STATE.selectedId = firstSrv ? firstSrv.id : 'root';
  }
  studioRenderAll();
}

function findFirstBlock(node, blockName) {
  if (!node) return null;
  if (node.type === 'block' && (node.name || '').toLowerCase() === blockName) return node;
  for (const ch of (node.children || [])) {
    const f = findFirstBlock(ch, blockName);
    if (f) return f;
  }
  return null;
}

function studioMarkDirty() {
  STUDIO_STATE.dirty = true;
  STUDIO_STATE.raw = studioAstToText(STUDIO_STATE.ast);
  const badge = document.getElementById('studioDirtyBadge');
  if (badge) {
    badge.textContent = '未保存更改';
    badge.className = 'badge badge-warn';
  }
  studioRenderLivePreview();
}

function studioRenderAll() {
  const badge = document.getElementById('studioDirtyBadge');
  if (badge) {
    badge.textContent = STUDIO_STATE.dirty ? '未保存更改' : '已同步';
    badge.className = 'badge ' + (STUDIO_STATE.dirty ? 'badge-warn' : 'badge-ok');
  }
  if (STUDIO_STATE.viewMode === 'topology') {
    document.getElementById('studioVisualGrid').classList.add('hidden');
    document.getElementById('studioTopologyWrap').classList.remove('hidden');
    studioRenderTopology();
  } else {
    document.getElementById('studioVisualGrid').classList.remove('hidden');
    document.getElementById('studioTopologyWrap').classList.add('hidden');
    studioRenderTree();
    studioRenderInspector();
    studioRenderLivePreview();
  }
}

function studioSetViewMode(mode) {
  STUDIO_STATE.viewMode = mode;
  document.getElementById('btnStudioVisual').className = 'btn btn-sm ' + (mode === 'visual' ? 'btn-primary' : 'btn-ghost');
  document.getElementById('btnStudioTopo').className = 'btn btn-sm ' + (mode === 'topology' ? 'btn-primary' : 'btn-ghost');
  studioRenderAll();
}

function studioBlockIcon(node, parent) {
  if (node.type === 'root') return '📄';
  const nm = (node.name || '').toLowerCase();
  if (nm === 'events') return '⚙️';
  if (nm === 'http') return '🌐';
  if (nm === 'stream') return '⚡';
  if (nm === 'upstream') return '🛡️';
  if (nm === 'location') return '↳';
  if (nm === 'map') return '🗺️';
  if (nm === 'server') {
    if (parent && (parent.name || '').toLowerCase() === 'stream') return '🔌';
    const hasSsl = (node.children || []).some(c => c.type === 'directive' && (
      (c.name === 'listen' && (c.args || []).some(a => a.toLowerCase() === 'ssl')) ||
      c.name === 'ssl_certificate'
    ));
    return hasSsl ? '🔒' : '🖥️';
  }
  return '📦';
}

function studioBlockLabel(node, parent) {
  if (node.type === 'root') return 'main (nginx.conf)';
  const nm = (node.name || '').toLowerCase();
  if (nm === 'server') {
    const listen = (node.children || []).find(c => c.type === 'directive' && c.name === 'listen');
    const sn = (node.children || []).find(c => c.type === 'directive' && c.name === 'server_name');
    const portStr = listen ? (listen.args || []).join(' ') : '';
    const domStr = sn && sn.args?.[0] ? ` (${sn.args[0]})` : '';
    return `server ${portStr}${domStr}`;
  }
  if (nm === 'location') return `location ${(node.args || []).join(' ')}`;
  if (nm === 'upstream') return `upstream ${(node.args || [])[0] || ''}`;
  if (nm === 'map') return `map ${(node.args || []).join(' ')}`;
  return nm + ((node.args && node.args.length) ? ' ' + node.args.join(' ') : '');
}

function studioRenderTree() {
  const wrap = document.getElementById('studioTree');
  if (!wrap || !STUDIO_STATE.ast) return;
  const rows = [];
  const walk = (node, parent, depth) => {
    const sel = node.id === STUDIO_STATE.selectedId ? 'active' : '';
    const nm = (node.name || '').toLowerCase();
    let badge = '';
    if (nm === 'upstream' && node.args?.[0]) {
      const uh = lastHealth[node.args[0]];
      if (uh && uh.nodes) {
        const upCnt = uh.nodes.filter(n => !n.down && !n.manualDown && !n.passiveDown && n.activeHealthy !== false).length;
        badge = `<span class="tree-badge ${upCnt === 0 ? 'err' : 'ok'}">${upCnt}/${uh.nodes.length}</span>`;
      }
    }
    rows.push(`
      <div class="tree-row ${sel}" style="padding-left:${10 + depth * 15}px" onclick="studioSelectNode('${esc(node.id)}')">
        <span class="tree-icon">${studioBlockIcon(node, parent)}</span>
        <span class="tree-label">${esc(studioBlockLabel(node, parent))}</span>
        ${badge}
      </div>
    `);
    for (const ch of (node.children || [])) {
      if (ch.type === 'block') walk(ch, node, depth + 1);
    }
  };
  walk(STUDIO_STATE.ast, null, 0);
  wrap.innerHTML = rows.join('');
}

function studioSelectNode(id) {
  STUDIO_STATE.selectedId = id;
  studioRenderTree();
  studioRenderInspector();
  studioRenderLivePreview();
}

function studioAddBlock(parentId, blockName) {
  const found = studioFindNode(STUDIO_STATE.ast, parentId);
  if (!found) return;
  const p = found.node;
  p.children = p.children || [];
  let newBlk = null;
  if (blockName === 'server_http') {
    newBlk = {
      id: studioNewId(), type: 'block', name: 'server', args: [], children: [
        { id: studioNewId(), type: 'directive', name: 'listen', args: ['8081'] },
        { id: studioNewId(), type: 'directive', name: 'server_name', args: ['site.local'] },
        { id: studioNewId(), type: 'block', name: 'location', args: ['/'], children: [
          { id: studioNewId(), type: 'directive', name: 'root', args: ['html'] },
          { id: studioNewId(), type: 'directive', name: 'index', args: ['index.html'] }
        ]}
      ]
    };
  } else if (blockName === 'server_https') {
    newBlk = {
      id: studioNewId(), type: 'block', name: 'server', args: [], children: [
        { id: studioNewId(), type: 'directive', name: 'listen', args: ['8444', 'ssl'] },
        { id: studioNewId(), type: 'directive', name: 'server_name', args: ['secure.local'] },
        { id: studioNewId(), type: 'directive', name: 'ssl_certificate', args: ['conf/certs/default.crt'] },
        { id: studioNewId(), type: 'directive', name: 'ssl_certificate_key', args: ['conf/certs/default.key'] },
        { id: studioNewId(), type: 'block', name: 'location', args: ['/'], children: [
          { id: studioNewId(), type: 'directive', name: 'root', args: ['html'] },
          { id: studioNewId(), type: 'directive', name: 'index', args: ['index.html'] }
        ]}
      ]
    };
  } else if (blockName === 'location') {
    newBlk = {
      id: studioNewId(), type: 'block', name: 'location', args: ['/api/'], children: [
        { id: studioNewId(), type: 'directive', name: 'proxy_pass', args: ['http://' + (studioListUpstreamNames('http')[0] || 'backend_pool')] },
        { id: studioNewId(), type: 'directive', name: 'proxy_set_header', args: ['Host', '$host'] },
        { id: studioNewId(), type: 'directive', name: 'proxy_set_header', args: ['X-Real-IP', '$remote_addr'] }
      ]
    };
  } else if (blockName === 'upstream') {
    const nm = 'pool_' + Math.floor(Math.random() * 900 + 100);
    newBlk = {
      id: studioNewId(), type: 'block', name: 'upstream', args: [nm], children: [
        { id: studioNewId(), type: 'directive', name: 'keepalive', args: ['32'] },
        { id: studioNewId(), type: 'directive', name: 'server', args: ['127.0.0.1:18081', 'weight=2', 'max_fails=3', 'fail_timeout=10s'] },
        { id: studioNewId(), type: 'directive', name: 'server', args: ['127.0.0.1:18082', 'backup'] },
        { id: studioNewId(), type: 'directive', name: 'health_check', args: ['protocol=http', 'uri=/health', 'interval=3s', 'fails=2', 'passes=2'] },
        { id: studioNewId(), type: 'directive', name: 'circuit_breaker', args: ['threshold=5', 'open=10s'] }
      ]
    };
  } else if (blockName === 'stream') {
    newBlk = {
      id: studioNewId(), type: 'block', name: 'stream', args: [], children: [
        { id: studioNewId(), type: 'block', name: 'upstream', args: ['tcp_pool'], children: [
          { id: studioNewId(), type: 'directive', name: 'least_conn', args: [] },
          { id: studioNewId(), type: 'directive', name: 'server', args: ['127.0.0.1:19001'] }
        ]},
        { id: studioNewId(), type: 'block', name: 'server', args: [], children: [
          { id: studioNewId(), type: 'directive', name: 'listen', args: ['9000'] },
          { id: studioNewId(), type: 'directive', name: 'proxy_pass', args: ['tcp_pool'] },
          { id: studioNewId(), type: 'directive', name: 'proxy_timeout', args: ['30s'] }
        ]}
      ]
    };
  } else if (blockName === 'server_stream') {
    newBlk = {
      id: studioNewId(), type: 'block', name: 'server', args: [], children: [
        { id: studioNewId(), type: 'directive', name: 'listen', args: ['9001'] },
        { id: studioNewId(), type: 'directive', name: 'proxy_pass', args: [studioListUpstreamNames('stream')[0] || 'tcp_cluster'] },
        { id: studioNewId(), type: 'directive', name: 'proxy_timeout', args: ['30s'] }
      ]
    };
  } else if (blockName === 'map_sni') {
    newBlk = {
      id: studioNewId(), type: 'block', name: 'map', args: ['$ssl_preread_server_name', '$sni_backend'], children: [
        { id: studioNewId(), type: 'directive', name: 'app1.local', args: ['tcp_cluster'] },
        { id: studioNewId(), type: 'directive', name: 'default', args: ['tcp_cluster'] }
      ]
    };
  }
  if (newBlk) {
    p.children.push(newBlk);
    STUDIO_STATE.selectedId = newBlk.id;
    studioMarkDirty();
    studioRenderTree();
    studioRenderInspector();
  }
}

function studioDeleteSelected() {
  if (STUDIO_STATE.selectedId === 'root') return;
  const found = studioFindNode(STUDIO_STATE.ast, STUDIO_STATE.selectedId);
  if (!found || !found.parent) return;
  found.parent.children = (found.parent.children || []).filter(c => c.id !== found.node.id);
  STUDIO_STATE.selectedId = found.parent.id;
  studioMarkDirty();
  studioRenderTree();
  studioRenderInspector();
}

function studioCloneSelected() {
  if (STUDIO_STATE.selectedId === 'root') return;
  const found = studioFindNode(STUDIO_STATE.ast, STUDIO_STATE.selectedId);
  if (!found || !found.parent) return;
  const reassignIds = (n) => {
    const cp = JSON.parse(JSON.stringify(n));
    const walk = (x) => { x.id = studioNewId(); (x.children || []).forEach(walk); };
    walk(cp);
    return cp;
  };
  const copy = reassignIds(found.node);
  const idx = found.parent.children.findIndex(c => c.id === found.node.id);
  found.parent.children.splice(idx + 1, 0, copy);
  STUDIO_STATE.selectedId = copy.id;
  studioMarkDirty();
  studioRenderTree();
  studioRenderInspector();
}

function studioGetDir(blk, name) {
  return (blk.children || []).find(c => c.type === 'directive' && (c.name || '').toLowerCase() === name.toLowerCase());
}

function studioSetSingleDir(blkId, name, argsArr) {
  const found = studioFindNode(STUDIO_STATE.ast, blkId);
  if (!found) return;
  const blk = found.node;
  blk.children = blk.children || [];
  let d = studioGetDir(blk, name);
  if (!argsArr) {
    blk.children = blk.children.filter(c => !(c.type === 'directive' && (c.name || '').toLowerCase() === name.toLowerCase()));
  } else if (d) {
    d.args = argsArr;
  } else {
    blk.children.unshift({ id: studioNewId(), type: 'directive', name, args: argsArr });
  }
  studioMarkDirty();
  studioRenderTree();
  studioRenderInspector();
}

function studioUpdateDirective(blkId, dirId, field, value) {
  const found = studioFindNode(STUDIO_STATE.ast, blkId);
  if (!found) return;
  const item = (found.node.children || []).find(c => c.id === dirId);
  if (!item) return;
  if (field === 'name') item.name = value.trim();
  else if (field === 'comment') item.text = value.startsWith('#') ? value : ('# ' + value);
  else if (field === 'args_str') {
    item.args = studioSplitArgs(value);
    item.argQuotes = [];
  } else if (field === 'toggle') {
    item.args = [value ? 'on' : 'off'];
  }
  studioMarkDirty();
  studioRenderTree();
}

function studioSplitArgs(str) {
  const out = [];
  let cur = '', q = null;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (q) {
      if (ch === '\\' && i + 1 < str.length) { cur += str[++i]; }
      else if (ch === q) { q = null; }
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      q = ch;
    } else if (/\s/.test(ch)) {
      if (cur.length > 0) { out.push(cur); cur = ''; }
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0) out.push(cur);
  return out;
}

function studioAddDirective(blkId, name, defArgs) {
  const found = studioFindNode(STUDIO_STATE.ast, blkId);
  if (!found) return;
  found.node.children = found.node.children || [];
  const d = { id: studioNewId(), type: 'directive', name: name || 'custom_directive', args: [...(defArgs || [])] };
  // Insert before first child block so directives stay grouped above sub-blocks
  const firstBlkIdx = found.node.children.findIndex(c => c.type === 'block');
  if (firstBlkIdx >= 0) found.node.children.splice(firstBlkIdx, 0, d);
  else found.node.children.push(d);
  studioMarkDirty();
  studioRenderInspector();
}

function studioAddComment(blkId) {
  const found = studioFindNode(STUDIO_STATE.ast, blkId);
  if (!found) return;
  found.node.children = found.node.children || [];
  found.node.children.push({ id: studioNewId(), type: 'comment', text: '# 自定义注释' });
  studioMarkDirty();
  studioRenderInspector();
}

function studioDeleteChild(blkId, childId) {
  const found = studioFindNode(STUDIO_STATE.ast, blkId);
  if (!found) return;
  found.node.children = (found.node.children || []).filter(c => c.id !== childId);
  studioMarkDirty();
  studioRenderTree();
  studioRenderInspector();
}

function studioMoveChild(blkId, childId, delta) {
  const found = studioFindNode(STUDIO_STATE.ast, blkId);
  if (!found) return;
  const arr = found.node.children || [];
  const i = arr.findIndex(c => c.id === childId);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
  studioMarkDirty();
  studioRenderInspector();
}

function studioUpdateBlockHeader(blkId, argsStr) {
  const found = studioFindNode(STUDIO_STATE.ast, blkId);
  if (!found) return;
  found.node.args = studioSplitArgs(argsStr);
  studioMarkDirty();
  studioRenderTree();
}

function studioApplyCertToServer(blkId, certId) {
  const cert = (cfg?.ssl_certs || []).find(c => c.id === certId);
  if (!cert) return;
  studioSetSingleDir(blkId, 'ssl_certificate', [cert.certFile || cert.pfxFile || 'conf/certs/default.crt']);
  if (cert.keyFile) studioSetSingleDir(blkId, 'ssl_certificate_key', [cert.keyFile]);
}

function studioRenderQuickCards(node, parent, ctx) {
  const id = node.id;
  if (ctx === 'upstream') {
    const dirs = (node.children || []).filter(c => c.type === 'directive');
    const lb = dirs.find(d => ['least_conn', 'ip_hash', 'hash', 'random'].includes(d.name))?.name || 'round_robin';
    const srvNodes = dirs.filter(d => d.name === 'server');
    const hcDir = studioGetDir(node, 'health_check');
    const cbDir = studioGetDir(node, 'circuit_breaker');
    const fbDir = studioGetDir(node, 'failover_fallback');
    return `
      <div class="studio-card">
        <div class="studio-card-title">🛡️ Upstream 负载均衡与容灾快捷配置</div>
        <div class="flex-gap mb-12">
          <span class="muted">调度算法:</span>
          ${['round_robin','least_conn','ip_hash','hash','random'].map(alg => `
            <button class="btn btn-xs ${lb===alg?'btn-primary':'btn-ghost'}" onclick="studioSetUpstreamLb('${id}','${alg}')">${alg}</button>
          `).join('')}
        </div>
        <div class="flex-gap">
          <button class="btn btn-xs btn-ghost" onclick="studioAddDirective('${id}','server',['127.0.0.1:18080','weight=1','max_fails=3','fail_timeout=10s'])">+ 添加后端 server</button>
          <button class="btn btn-xs ${hcDir?'btn-success':'btn-ghost'}" onclick="studioSetSingleDir('${id}','health_check', ${hcDir ? 'null' : "['protocol=http','uri=/health','interval=3s','fails=2','passes=2']"})">${hcDir ? '✓ 主动健康检查已开启' : '+ 开启主动健康检查'}</button>
          <button class="btn btn-xs ${cbDir?'btn-success':'btn-ghost'}" onclick="studioSetSingleDir('${id}','circuit_breaker', ${cbDir ? 'null' : "['threshold=5','open=10s']"})">${cbDir ? '✓ 熔断器已开启' : '+ 开启熔断器'}</button>
          <button class="btn btn-xs ${fbDir?'btn-success':'btn-ghost'}" onclick="studioSetSingleDir('${id}','failover_fallback', ${fbDir ? 'null' : "['503','{\"error\":\"fallback\"}']"})">${fbDir ? '✓ 全挂降级已开启' : '+ 开启降级兜底'}</button>
        </div>
      </div>
    `;
  }
  if (ctx === 'server') {
    const certOpts = (cfg?.ssl_certs || []).map(c => `<option value="${esc(c.id)}">${esc(c.name || c.id)} (${esc(c.certFile || '')})</option>`).join('');
    return `
      <div class="studio-card">
        <div class="studio-card-title">🖥️ Server 虚拟主机快捷操作</div>
        <div class="flex-gap">
          <button class="btn btn-xs btn-primary" onclick="studioAddBlock('${id}','location')">+ 添加 Location 路由</button>
          <select id="studioCertPick" style="max-width:260px">
            <option value="">选择已有 SSL 证书一键填入...</option>
            ${certOpts}
          </select>
          <button class="btn btn-xs btn-ghost" onclick="const v=document.getElementById('studioCertPick').value; if(v) studioApplyCertToServer('${id}',v);">应用证书</button>
        </div>
      </div>
    `;
  }
  if (ctx === 'location') {
    const ups = studioListUpstreamNames('http');
    return `
      <div class="studio-card">
        <div class="studio-card-title">↳ Location 路由模板一键套用</div>
        <div class="flex-gap">
          <button class="btn btn-xs btn-ghost" onclick="studioApplyLocationPreset('${id}','static')">📁 静态文件站点</button>
          <button class="btn btn-xs btn-ghost" onclick="studioApplyLocationPreset('${id}','proxy','${esc(ups[0]||'backend_pool')}')">🔀 反向代理</button>
          <button class="btn btn-xs btn-ghost" onclick="studioApplyLocationPreset('${id}','ws','${esc(ups[0]||'backend_pool')}')">🔌 WebSocket 代理</button>
          <button class="btn btn-xs btn-ghost" onclick="studioApplyLocationPreset('${id}','status')">📊 stub_status 监控</button>
          <button class="btn btn-xs btn-ghost" onclick="studioApplyLocationPreset('${id}','redirect')">↪ HTTPS 301 跳转</button>
        </div>
      </div>
    `;
  }
  if (ctx === 'http') {
    return `
      <div class="studio-card">
        <div class="studio-card-title">🌐 HTTP 块快捷新增子块</div>
        <div class="flex-gap">
          <button class="btn btn-xs btn-primary" onclick="studioAddBlock('${id}','server_http')">+ 新增 HTTP Server</button>
          <button class="btn btn-xs btn-success" onclick="studioAddBlock('${id}','server_https')">+ 新增 HTTPS (SSL) Server</button>
          <button class="btn btn-xs btn-ghost" onclick="studioAddBlock('${id}','upstream')">+ 新增 Upstream 集群</button>
        </div>
      </div>
    `;
  }
  if (ctx === 'stream') {
    return `
      <div class="studio-card">
        <div class="studio-card-title">⚡ Stream 四层转发块快捷新增</div>
        <div class="flex-gap">
          <button class="btn btn-xs btn-primary" onclick="studioAddBlock('${id}','server_stream')">+ 新增 TCP/UDP Server</button>
          <button class="btn btn-xs btn-ghost" onclick="studioAddBlock('${id}','upstream')">+ 新增 Stream Upstream</button>
          <button class="btn btn-xs btn-ghost" onclick="studioAddBlock('${id}','map_sni')">+ 新增 SNI Map 路由表</button>
        </div>
      </div>
    `;
  }
  if (ctx === 'root') {
    const hasStream = (node.children || []).some(c => c.type === 'block' && c.name === 'stream');
    return `
      <div class="studio-card">
        <div class="studio-card-title">📄 顶层配置快捷操作</div>
        <div class="flex-gap">
          ${!hasStream ? `<button class="btn btn-xs btn-primary" onclick="studioAddBlock('root','stream')">+ 添加 Stream 四层转发块</button>` : '<span class="badge badge-ok">已包含 http + stream 块</span>'}
        </div>
      </div>
    `;
  }
  return '';
}

function studioSetUpstreamLb(blkId, alg) {
  const found = studioFindNode(STUDIO_STATE.ast, blkId);
  if (!found) return;
  const blk = found.node;
  blk.children = (blk.children || []).filter(c => !(c.type === 'directive' && ['least_conn', 'ip_hash', 'hash', 'random'].includes(c.name)));
  if (alg === 'least_conn' || alg === 'ip_hash' || alg === 'random') {
    blk.children.unshift({ id: studioNewId(), type: 'directive', name: alg, args: [] });
  } else if (alg === 'hash') {
    blk.children.unshift({ id: studioNewId(), type: 'directive', name: 'hash', args: ['$remote_addr', 'consistent'] });
  }
  studioMarkDirty();
  studioRenderInspector();
}

function studioApplyLocationPreset(blkId, preset, upName) {
  const found = studioFindNode(STUDIO_STATE.ast, blkId);
  if (!found) return;
  const blk = found.node;
  if (preset === 'static') {
    blk.children = [
      { id: studioNewId(), type: 'directive', name: 'root', args: ['html'] },
      { id: studioNewId(), type: 'directive', name: 'index', args: ['index.html', 'index.htm'] },
      { id: studioNewId(), type: 'directive', name: 'try_files', args: ['$uri', '$uri/', '/index.html'] },
      { id: studioNewId(), type: 'directive', name: 'autoindex', args: ['on'] }
    ];
  } else if (preset === 'proxy') {
    blk.children = [
      { id: studioNewId(), type: 'directive', name: 'proxy_pass', args: ['http://' + (upName || 'backend_pool')] },
      { id: studioNewId(), type: 'directive', name: 'proxy_set_header', args: ['Host', '$host'] },
      { id: studioNewId(), type: 'directive', name: 'proxy_set_header', args: ['X-Real-IP', '$remote_addr'] },
      { id: studioNewId(), type: 'directive', name: 'proxy_set_header', args: ['X-Forwarded-For', '$proxy_add_x_forwarded_for'] },
      { id: studioNewId(), type: 'directive', name: 'proxy_next_upstream', args: ['error', 'timeout', 'http_502', 'http_503', 'http_504'] }
    ];
  } else if (preset === 'ws') {
    blk.children = [
      { id: studioNewId(), type: 'directive', name: 'proxy_pass', args: ['http://' + (upName || 'backend_pool')] },
      { id: studioNewId(), type: 'directive', name: 'proxy_set_header', args: ['Upgrade', '$http_upgrade'] },
      { id: studioNewId(), type: 'directive', name: 'proxy_set_header', args: ['Connection', 'upgrade'] },
      { id: studioNewId(), type: 'directive', name: 'proxy_set_header', args: ['Host', '$host'] }
    ];
  } else if (preset === 'status') {
    blk.args = ['=', '/nginx_status'];
    blk.children = [{ id: studioNewId(), type: 'directive', name: 'stub_status', args: [] }];
  } else if (preset === 'redirect') {
    blk.children = [{ id: studioNewId(), type: 'directive', name: 'return', args: ['301', 'https://$host$request_uri'] }];
  }
  studioMarkDirty();
  studioRenderTree();
  studioRenderInspector();
}

function studioRenderInspector() {
  const wrap = document.getElementById('studioInspector');
  if (!wrap || !STUDIO_STATE.ast) return;
  const found = studioFindNode(STUDIO_STATE.ast, STUDIO_STATE.selectedId) || { node: STUDIO_STATE.ast, parent: null };
  const node = found.node;
  const parent = found.parent;
  const ctx = studioBlockContext(node, parent);
  const catalog = NGX_DIRECTIVE_CATALOG[ctx] || NGX_DIRECTIVE_CATALOG.http;

  const isRoot = node.type === 'root';
  const hdrArgs = (node.args || []).join(' ');

  const directChildren = (node.children || []).filter(c => c.type === 'directive' || c.type === 'comment');

  const rowsHtml = directChildren.map(item => {
    if (item.type === 'comment') {
      return `
        <div class="dir-row comment-row">
          <span class="badge">注释</span>
          <input class="dir-val-input mono" value="${esc(item.text || '')}" oninput="studioUpdateDirective('${esc(node.id)}','${esc(item.id)}','comment',this.value)" />
          <button class="btn btn-xs btn-danger" onclick="studioDeleteChild('${esc(node.id)}','${esc(item.id)}')">×</button>
        </div>
      `;
    }
    const meta = studioDirectiveMeta(ctx, item.name);
    const argsText = (item.args || []).map((a, idx) => studioQuoteArg(a, (item.argQuotes || [])[idx])).join(' ');
    let inputHtml = `<input class="dir-val-input mono" value="${esc(argsText)}" oninput="studioUpdateDirective('${esc(node.id)}','${esc(item.id)}','args_str',this.value)" />`;
    if (meta?.type === 'toggle') {
      const isOn = (item.args?.[0] || '').toLowerCase() === 'on';
      inputHtml = `
        <label class="inline" style="flex:1">
          <input type="checkbox" ${isOn ? 'checked' : ''} onchange="studioUpdateDirective('${esc(node.id)}','${esc(item.id)}','toggle',this.checked)" />
          <span class="mono">${isOn ? 'on (启用)' : 'off (关闭)'}</span>
        </label>
      `;
    } else if (meta?.type === 'flag') {
      inputHtml = `<span class="muted mono" style="flex:1">（无参数开关指令）</span>`;
    }
    return `
      <div class="dir-row" title="${esc(meta?.desc || item.name)}">
        <div class="dir-key-col">
          <input class="dir-name-input mono" value="${esc(item.name)}" onchange="studioUpdateDirective('${esc(node.id)}','${esc(item.id)}','name',this.value)" />
          ${meta ? `<div class="dir-hint">${esc(meta.label)}</div>` : `<div class="dir-hint">自定义指令</div>`}
        </div>
        ${inputHtml}
        <div class="dir-ops">
          <button class="btn btn-xs btn-ghost" title="上移" onclick="studioMoveChild('${esc(node.id)}','${esc(item.id)}',-1)">↑</button>
          <button class="btn btn-xs btn-ghost" title="下移" onclick="studioMoveChild('${esc(node.id)}','${esc(item.id)}',1)">↓</button>
          <button class="btn btn-xs btn-danger" title="删除" onclick="studioDeleteChild('${esc(node.id)}','${esc(item.id)}')">×</button>
        </div>
      </div>
    `;
  }).join('');

  const addOpts = catalog.map((d, idx) => `<option value="${idx}">${esc(d.name)} — ${esc(d.label)}</option>`).join('');

  wrap.innerHTML = `
    <div class="inspector-head">
      <div class="flex-gap">
        <span style="font-size:18px">${studioBlockIcon(node, parent)}</span>
        <b class="mono" style="font-size:15px">${esc(isRoot ? 'nginx.conf (全局根)' : node.name)}</b>
        ${!isRoot && ['location', 'upstream', 'map'].includes((node.name || '').toLowerCase()) ? `
          <input class="mono" style="min-width:190px" value="${esc(hdrArgs)}" placeholder="块参数 (如 = /api/ 或 pool_name)" oninput="studioUpdateBlockHeader('${node.id}',this.value)" />
        ` : ''}
      </div>
      <div class="flex-gap">
        ${!isRoot ? `<button class="btn btn-xs btn-ghost" onclick="studioCloneSelected()">复制块</button>` : ''}
        ${!isRoot && !['http','events'].includes((node.name||'').toLowerCase()) ? `<button class="btn btn-xs btn-danger" onclick="studioDeleteSelected()">删除块</button>` : ''}
      </div>
    </div>

    ${studioRenderQuickCards(node, parent, ctx)}

    <div class="studio-card">
      <div class="card-head">
        <div class="studio-card-title" style="margin:0">📝 指令列表 (${directChildren.length} 项 — 保留全部注释与自定义指令)</div>
        <div class="flex-gap">
          <select id="studioAddDirSelect" style="max-width:250px">${addOpts}</select>
          <button class="btn btn-xs btn-primary" onclick="studioAddSelectedCatalogDir('${node.id}','${ctx}')">+ 添加指令</button>
          <button class="btn btn-xs btn-ghost" onclick="studioAddDirective('${node.id}','custom_directive',['value'])">+ 自定义</button>
          <button class="btn btn-xs btn-ghost" onclick="studioAddComment('${node.id}')">+ 注释</button>
        </div>
      </div>
      <div class="dir-list">${rowsHtml || '<div class="muted" style="padding:12px">当前块暂无直接指令，可点击上方添加指令或从左侧选择子块。</div>'}</div>
    </div>
  `;
}

function studioAddSelectedCatalogDir(blkId, ctx) {
  const sel = document.getElementById('studioAddDirSelect');
  const catalog = NGX_DIRECTIVE_CATALOG[ctx] || NGX_DIRECTIVE_CATALOG.http;
  const item = catalog[Number(sel.value) || 0];
  if (item) studioAddDirective(blkId, item.name, item.def || []);
}

function studioRenderLivePreview() {
  const codeWrap = document.getElementById('studioLiveCode');
  const rawArea = document.getElementById('studioRawTextarea');
  if (!STUDIO_STATE.ast) return;

  if (STUDIO_STATE.rawEditMode) {
    codeWrap.classList.add('hidden');
    rawArea.classList.remove('hidden');
    rawArea.value = STUDIO_STATE.raw;
    return;
  }
  codeWrap.classList.remove('hidden');
  rawArea.classList.add('hidden');

  const lines = studioSerializeToLines(STUDIO_STATE.ast.children || [], 0, []);
  // Determine all descendant IDs of currently selected block for live highlight
  const activeIds = new Set();
  const selFound = studioFindNode(STUDIO_STATE.ast, STUDIO_STATE.selectedId);
  if (selFound && selFound.node.id !== 'root') {
    const collect = (n) => { activeIds.add(n.id); (n.children || []).forEach(collect); };
    collect(selFound.node);
  }
  codeWrap.innerHTML = lines.map((l, idx) => {
    const hi = l.id && activeIds.has(l.id) ? 'code-line-active' : '';
    return `<div class="code-line ${hi}"><span class="ln">${idx + 1}</span><span class="lc">${studioHighlightLine(l.text)}</span></div>`;
  }).join('');
}

function studioToggleRawEdit() {
  STUDIO_STATE.rawEditMode = !STUDIO_STATE.rawEditMode;
  document.getElementById('btnStudioRawToggle').textContent = STUDIO_STATE.rawEditMode ? '👁 返回语法高亮预览' : '✏️ 直接编辑源码';
  document.getElementById('btnStudioSyncVisual').classList.toggle('hidden', !STUDIO_STATE.rawEditMode);
  studioRenderLivePreview();
}

async function studioSyncRawToVisual() {
  const rawTxt = document.getElementById('studioRawTextarea').value;
  const res = await api('/api/nginx-conf/parse', 'POST', { raw: rawTxt });
  if (res.ast) {
    STUDIO_STATE.ast = res.ast;
    STUDIO_STATE.raw = rawTxt;
    STUDIO_STATE.dirty = true;
    STUDIO_STATE.rawEditMode = false;
    document.getElementById('btnStudioRawToggle').textContent = '✏️ 直接编辑源码';
    document.getElementById('btnStudioSyncVisual').classList.add('hidden');
    studioRenderAll();
    if (res.ok) toast('源码已解析并同步到可视化树！(校验通过)');
    else toast('已同步到可视化树，但校验存在错误: ' + (res.errors || []).join('; '), 'err');
  } else {
    toast('解析 nginx.conf 失败', 'err');
  }
}

async function studioOpenFile() {
  const path = document.getElementById('studioConfPath').value.trim();
  if (!path) return toast('请输入 nginx.conf 文件路径', 'err');
  const res = await api('/api/nginx-conf/open-file', 'POST', { path });
  if (res.ok) {
    STUDIO_STATE.ast = res.ast;
    STUDIO_STATE.path = res.path;
    STUDIO_STATE.raw = res.raw;
    STUDIO_STATE.dirty = false;
    STUDIO_STATE.selectedId = 'root';
    document.getElementById('studioConfPath').value = res.path;
    studioRenderAll();
    toast('已加载配置文件: ' + res.path);
  } else {
    toast(res.error || '打开文件失败', 'err');
  }
}

async function studioValidateAst() {
  const rawTxt = STUDIO_STATE.rawEditMode
    ? document.getElementById('studioRawTextarea').value
    : studioAstToText(STUDIO_STATE.ast);
  const res = await api('/api/nginx-conf/parse', 'POST', { raw: rawTxt });
  if (res.ok) {
    toast('✓ nginx.conf 语法与路由校验通过' + (res.warns?.length ? ` (警告: ${res.warns.join('; ')})` : ''));
  } else {
    toast('校验失败: ' + (res.errors || []).join('; '), 'err');
  }
}

async function studioSaveAndReload() {
  const rawTxt = STUDIO_STATE.rawEditMode
    ? document.getElementById('studioRawTextarea').value
    : studioAstToText(STUDIO_STATE.ast);
  const targetPath = document.getElementById('studioConfPath').value.trim();
  const res = await api('/api/nginx-conf/apply-ast', 'POST', { raw: rawTxt, path: targetPath });
  if (res.ok) {
    STUDIO_STATE.ast = res.ast;
    STUDIO_STATE.raw = res.raw;
    STUDIO_STATE.dirty = false;
    cfg = res.config;
    renderAllEditors();
    studioRenderAll();
    pollStatus();
    toast('💾 nginx.conf 已保存并热重载生效！');
  } else {
    toast('保存/重载失败: ' + (res.errors || []).join('; '), 'err');
  }
}

function studioDownloadConf() {
  const txt = studioAstToText(STUDIO_STATE.ast);
  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'nginx.conf';
  a.click();
}

// Interactive SVG Architecture Topology rendered live from nginx.conf AST!
function studioRenderTopology() {
  const svg = document.getElementById('studioTopoSvg');
  if (!svg || !STUDIO_STATE.ast) return;
  const servers = [];
  const upstreams = {};
  const walk = (blk, inStream) => {
    for (const ch of (blk.children || [])) {
      if (ch.type !== 'block') continue;
      const nm = (ch.name || '').toLowerCase();
      if (nm === 'upstream' && ch.args?.[0]) {
        const nodes = (ch.children || []).filter(d => d.type === 'directive' && d.name === 'server').map(d => ({
          addr: d.args?.[0] || '', backup: (d.args || []).includes('backup'), down: (d.args || []).includes('down')
        }));
        upstreams[ch.args[0]] = { id: ch.id, name: ch.args[0], stream: inStream, nodes };
      } else if (nm === 'server') {
        const listen = (ch.children || []).find(d => d.type === 'directive' && d.name === 'listen');
        const sn = (ch.children || []).find(d => d.type === 'directive' && d.name === 'server_name');
        const locs = (ch.children || []).filter(d => d.type === 'block' && d.name === 'location').map(l => {
          const pp = (l.children || []).find(d => d.type === 'directive' && d.name === 'proxy_pass');
          const st = (l.children || []).find(d => d.type === 'directive' && d.name === 'stub_status');
          let targetUp = null;
          if (pp && pp.args?.[0]) {
            targetUp = pp.args[0].replace(/^https?:\/\//, '').split('/')[0];
          }
          return { id: l.id, path: (l.args || []).join(' '), targetUp, isStatus: !!st };
        });
        const streamPp = inStream ? (ch.children || []).find(d => d.type === 'directive' && d.name === 'proxy_pass')?.args?.[0] : null;
        servers.push({
          id: ch.id, stream: inStream,
          listen: listen ? (listen.args || []).join(' ') : '80',
          domain: sn ? (sn.args || []).join(' ') : (inStream ? 'L4 Stream' : '_'),
          locs, streamPp
        });
      } else {
        walk(ch, inStream || nm === 'stream');
      }
    }
  };
  walk(STUDIO_STATE.ast, false);

  const upList = Object.values(upstreams);
  const h = Math.max(420, Math.max(servers.length * 110, upList.length * 115) + 80);
  svg.setAttribute('viewBox', `0 0 1040 ${h}`);
  svg.style.height = h + 'px';

  let els = [];
  // Client box
  const cy = Math.floor(h / 2);
  els.push(`<rect x="20" y="${cy - 34}" width="130" height="68" rx="10" fill="#161f33" stroke="#38bdf8" stroke-width="2" />`);
  els.push(`<text x="85" y="${cy - 4}" text-anchor="middle" fill="#e2e8f0" font-size="13" font-weight="700">Clients</text>`);
  els.push(`<text x="85" y="${cy + 16}" text-anchor="middle" fill="#94a3b8" font-size="11">HTTP / TLS / L4</text>`);

  const srvPos = {};
  servers.forEach((s, idx) => {
    const y = 36 + idx * 105;
    srvPos[s.id] = { x: 240, y: y + 36 };
    const col = s.stream ? '#fbbf24' : (s.listen.includes('ssl') ? '#34d399' : '#38bdf8');
    els.push(`<path d="M 150 ${cy} C 195 ${cy}, 195 ${y + 36}, 240 ${y + 36}" fill="none" stroke="${col}" stroke-width="1.8" stroke-opacity="0.7" />`);
    els.push(`<g class="topo-node" onclick="studioSetViewMode('visual');studioSelectNode('${s.id}')">`);
    els.push(`<rect x="240" y="${y}" width="230" height="72" rx="10" fill="#111827" stroke="${col}" stroke-width="2" />`);
    els.push(`<text x="254" y="${y + 24}" fill="${col}" font-size="12" font-weight="700">${esc(s.stream ? 'STREAM' : 'SERVER')} :${esc(s.listen)}</text>`);
    els.push(`<text x="254" y="${y + 43}" fill="#cbd5e1" font-size="11">${esc(s.domain.slice(0, 28))}</text>`);
    els.push(`<text x="254" y="${y + 60}" fill="#64748b" font-size="10">${s.stream ? ('proxy_pass ' + esc(s.streamPp || '-')) : (s.locs.length + ' locations (点击编辑)')}</text>`);
    els.push(`</g>`);
  });

  const upPos = {};
  upList.forEach((u, idx) => {
    const y = 36 + idx * 115;
    upPos[u.name] = { x: 580, y: y + 40 };
    const uh = lastHealth[u.name] || {};
    const cbOpen = uh.circuitState === 'OPEN';
    const stroke = cbOpen ? '#f87171' : '#10b981';
    els.push(`<g class="topo-node" onclick="studioSetViewMode('visual');studioSelectNode('${u.id}')">`);
    els.push(`<rect x="580" y="${y}" width="200" height="80" rx="10" fill="#111827" stroke="${stroke}" stroke-width="2" />`);
    els.push(`<text x="594" y="${y + 24}" fill="${stroke}" font-size="12" font-weight="700">upstream ${esc(u.name)}</text>`);
    els.push(`<text x="594" y="${y + 44}" fill="#cbd5e1" font-size="11">节点数: ${u.nodes.length} · 熔断: ${esc(uh.circuitState || 'CLOSED')}</text>`);
    els.push(`<text x="594" y="${y + 64}" fill="#64748b" font-size="10">点击进入容灾与权重配置</text>`);
    els.push(`</g>`);

    // Render backend nodes
    u.nodes.slice(0, 4).forEach((nd, ni) => {
      const ny = y + ni * 22;
      const hn = (uh.nodes || [])[ni] || {};
      const dead = nd.down || hn.manualDown || hn.passiveDown || hn.activeHealthy === false;
      const nc = dead ? '#f87171' : (nd.backup ? '#fbbf24' : '#34d399');
      els.push(`<line x1="780" y1="${y + 40}" x2="835" y2="${ny + 10}" stroke="${nc}" stroke-width="1.5" stroke-dasharray="${nd.backup ? '4 3' : ''}" />`);
      els.push(`<rect x="835" y="${ny}" width="185" height="20" rx="5" fill="#0f172a" stroke="${nc}" stroke-width="1.2" />`);
      els.push(`<text x="844" y="${ny + 14}" fill="#e2e8f0" font-size="10.5" font-family="Consolas,monospace">${esc(nd.addr)} ${nd.backup ? '[BK]' : (dead ? '[DOWN]' : '[UP]')}</text>`);
    });
  });

  // Connect servers -> upstreams
  servers.forEach(s => {
    const sp = srvPos[s.id];
    if (s.stream && s.streamPp && upPos[s.streamPp]) {
      const tp = upPos[s.streamPp];
      els.push(`<path d="M 470 ${sp.y} C 525 ${sp.y}, 525 ${tp.y}, 580 ${tp.y}" fill="none" stroke="#fbbf24" stroke-width="2" />`);
    }
    s.locs.forEach(l => {
      if (l.targetUp && upPos[l.targetUp]) {
        const tp = upPos[l.targetUp];
        els.push(`<path d="M 470 ${sp.y} C 525 ${sp.y}, 525 ${tp.y}, 580 ${tp.y}" fill="none" stroke="#38bdf8" stroke-width="1.8" />`);
        els.push(`<text x="524" y="${(sp.y + tp.y) / 2 - 4}" text-anchor="middle" fill="#94a3b8" font-size="10">${esc(l.path)}</text>`);
      }
    });
  });

  svg.innerHTML = els.join('');
}
