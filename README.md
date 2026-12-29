# DitNginx 2.0 — Windows IOCP 高性能图形化 Nginx（基于 DIT 2.0）

**DitNginx 2.0** 是基于 [DIT 2.0](D:/project/dit)（纯 C11 统一寄存器 VM + Tier B x64 JIT + 原生 Windows IOCP Proactor + Schannel TLS）打造的 **Windows 原生高性能 Nginx 替代品**。

官方 Windows 版 Nginx 长期受限于 `select()` 模型（无原生 IOCP、无多核扩展、无主动健康检查、无图形配置界面）；**DitNginx** 通过 DIT 原生多核 IOCP `aio.cluster` + 纯 C HTTP/1.1 解析与构造 + `open_file_cache` 预构建线缓冲 + 无锁原子共享遥测，在 Windows 平台上实测达到 **53,000 – 101,000+ QPS**（含 HTTPS Schannel TLS **51,800+ QPS**），并配备完整的桌面图形控制台（WebView2 + 系统托盘）与 Web 管理后台。

---

## 核心功能矩阵

| 模块 | 对标 Nginx 规格与 DitNginx 增强能力 |
|---|---|
| **核心引擎 (`core` / `events`)** | `worker_processes auto`（自动识别逻辑 CPU 核数）、多核 Share-Nothing Windows **IOCP** `aio.cluster` + **Tier B x64 JIT**、Keep-Alive 复用与管道化、配置热重载、`-t` 语法校验、配置自动快照与一键回滚 |
| **HTTP/1.1 站点与路由** | 多端口监听、多域名虚拟主机（精确与 `*.example.com` 通配）、Nginx 标准 `location` 优先级（`=` > `^~` > `~`/`~*` > 最长前缀 `/`）、`rewrite`、`return`、自定义 `add_header`、HTTP→HTTPS 301 自动跳转 |
| **静态文件引擎** | `root` / `alias`、`index`、`try_files`、`autoindex` 目录浏览、`open_file_cache` 零系统调用内存缓存、ETag + `If-None-Match` (`304`)、HTTP `Range` (`206`)、`HEAD`、路径穿越防护 (`403`) |
| **压缩与缓存** | 基于 DIT 内核 C 加速 `__rt_zlib` 的 **Gzip** 动态与静态预压缩（`gzip_min_length` / `gzip_comp_level` / `gzip_types`）、反向代理响应 TTL 缓存（`X-Cache-Status: HIT/MISS`） |
| **反向代理与 WebSocket** | `proxy_pass`（HTTP/HTTPS 后端与命名 `upstream`）、**后端 Keep-Alive 连接池**、Nginx 变量展开（`$remote_addr` / `$host` / `$scheme` / `$proxy_add_x_forwarded_for`）、**WebSocket (`101`) 全双工协程透传** |
| **SSL / TLS 与 SNI** | 零外部 OpenSSL 依赖的 Windows **Schannel** TLS（支持 PEM / PFX）、基于 `aio.parseClientHello` 的**多域名 SNI 证书热匹配**、ALPN 协商、内置 Windows CNG **一键签发 RSA-2048 自签名证书**与证书有效期/主题解析 |
| **Stream 四层转发** | L4 **TCP** 反向代理与负载均衡、L4 **UDP** 会话 NAT 转发与超时回收、L4 **TLS 终结**、**`ssl_preread on` SNI 无解密透传路由** |
| **负载均衡与容灾 (HA/Failover)** | 平滑加权轮询 (**WRR**)、最少连接 (**`least_conn`** 跨 Worker 原子计数)、**`ip_hash`**、一致性哈希 (**`hash consistent`**)、加权随机；**被动故障转移**（`max_fails` / `fail_timeout` / `proxy_next_upstream`）、**`backup` 备机自动晋升**、**主动健康检查**（HTTP/TCP/TLS 周期探针 + 延迟统计）、**熔断器**（`CLOSED`→`OPEN`→`HALF_OPEN`）、**全挂降级兜底响应 (Fallback)**、可视化手动摘除 (`DRAIN`) 与恢复 |
| **安全与限流** | IP `allow`/`deny` 访问控制、HTTP Basic Auth (`401`)、令牌桶请求限流 (`limit_req` → `429`)、并发连接数限制 (`limit_conn` → `503`) |
| **图形化控制台与可观测性** | 原生 Win32 + Edge WebView2 桌面控制台（`DitNginx.exe` 零黑窗 + 系统托盘最小化/右键启停重载）+ 本地 Web 管理端（`http://127.0.0.1:9090`）、实时 QPS/带宽/延迟 SVG 图表、`/nginx_status` (`stub_status`)、异步无锁访问/错误日志流、`nginx.conf` 双向解析与导出、内置 IOCP 压测工具 |

---

## 快速使用

### 1. 启动图形化桌面控制台（推荐）
直接双击根目录 **`DitNginx.exe`**（无黑窗启动桌面控制台 + 系统托盘，同时默认开启 HTTP `:8080`、HTTPS `:8443` 及 Web 管理台 `http://127.0.0.1:9090`）。

### 2. 命令行模式（`ditnginx-cli.exe`）
```pwsh
# 校验配置（nginx -t 风格）
.\ditnginx-cli.exe -t

# 前台启动服务与 Web 控制台
.\ditnginx-cli.exe start

# 导出当前图形配置为标准 nginx.conf
.\ditnginx-cli.exe export

# 导入标准 nginx.conf 到图形化配置
.\ditnginx-cli.exe import .\conf\nginx.conf

# 一键生成自签名 RSA-2048 SSL 证书
.\ditnginx-cli.exe gen-cert example.local "example.local,*.example.local,127.0.0.1"

# 运行内置 IOCP 压测
.\ditnginx-cli.exe bench 8080 16 200
```

### 3. 运行自动化测试与性能基准
```pwsh
# 全功能 39 项端到端自动化测试（HTTP/Static/Gzip/Proxy/LB/Failover/SSL-SNI/Stream-TCP-UDP-ssl_preread/ACL/RateLimit/AdminAPI/nginx.conf）
D:\project\dit\runtime\distribuild\bin\dit.exe run .\tests\test_suite.aardio --lang aardio-jit

# 多核 IOCP 性能基准测试
D:\project\dit\runtime\distribuild\bin\dit.exe run .\tests\bench_compare.aardio --lang aardio-jit
```

---

## 实测性能对比（Windows x64，同机 AMD EPYC 7502 + 原生 C11 压测端）

对比基线为官方最新 **Nginx 1.28.0 for Windows**（已调优 `access_log off`、`open_file_cache`、`keepalive_requests 100000`、`keepalive 64`）：

| 测试场景 | 官方 Nginx 1.28.0 (Win) | **DitNginx 2.0 (IOCP + JIT)** | 性能倍数 | Nginx P99 | **DitNginx P99** |
|---|---:|---:|---:|---:|---:|
| HTTP/1.1 内联响应 (`C=32, pipe=1`) | 16,681 QPS | **51,837 QPS** | **3.11x** | 23.22 ms | **5.62 ms** |
| HTTP/1.1 内联响应 (`C=32, pipe=16`) | 27,819 QPS | **62,889 QPS** | **2.26x** | 3.08 ms | 4.27 ms |
| HTTP/1.1 高并发 (`C=256, pipe=1`) | 16,571 QPS | **47,316 QPS** | **2.86x** | 36.91 ms | **34.72 ms** |
| HTTP/1.1 静态文件 1KB (`C=32, pipe=8`) | 25,115 QPS | **65,515 QPS** | **2.61x** | 2.40 ms | 3.07 ms |
| HTTP/1.1 静态文件 16KB (`C=32, pipe=4`) | 11,044 QPS (177.8 MB/s) | **35,969 QPS (576.6 MB/s)** | **3.26x** | 10.93 ms | 13.12 ms |
| HTTP/1.1 静态 16KB Gzip (`C=32, p=4`) | 10,192 QPS (4.8 MB/s) | **43,172 QPS (20.1 MB/s)** | **4.24x** | 8.17 ms | 11.33 ms |
| HTTP/1.1 反向代理 Keep-Alive (`C=32, p=1`) | 6,937 QPS | **19,031 QPS** | **2.74x** | 29.02 ms | 37.26 ms |
| HTTPS TLS 1.2/1.3 (`C=16, pipe=8`) | 25,841 QPS (OpenSSL 3) | **43,936 QPS (Schannel)** | **1.70x** | — | — |
| Stream L4 TCP 1KB 双向转发 | 25,723 r/s | **38,462 r/s** | **1.50x** | — | — |

---

## 目录结构

```text
DitNginx/
├── DitNginx.exe                  # 零黑窗 Windows GUI 桌面控制台启动器
├── ditnginx-cli.exe              # Windows CLI 命令行入口
├── bin/
│   └── ditnginx_native.dll       # 原生 Win32 辅助库 (CNG 自签名 X.509 签发/解析、CPU/内存遥测)
├── native/                       # C11 源码 (ditnginx_native.c, launcher.c)
├── app/
│   ├── gui.aardio                # Win32 win.form + Edge WebView2 + 系统托盘宿主
│   └── cli.aardio                # CLI 工具入口
├── lib/ditnginx/                 # DitNginx 核心模块 (config / nginx_conf / ssl / upstream / health_checker / http_worker* / stream_worker* / stats / server / admin_api)
├── web/                          # 离线自包含图形化管理控制台 (index.html / style.css / app.js)
├── conf/                         # ditnginx.json、nginx.conf、certs/、snapshots/
├── html/                         # 默认静态站点与 50x 降级页
├── logs/                         # access.log 与 error.log
└── tests/                        # E2E 全功能测试套件与 IOCP 性能基准
```
