window.__ModuleLoader__.load({
  id: "@deepseek-ai/dsh-client-ui-remote-connection",
  factory: (require) => {
    const React = require("react");
    const h = React.createElement;

    const CSS = `
.dshRc{display:flex;flex-direction:column;gap:12px;width:100%;max-width:720px;min-width:0;padding:4px 2px 28px;color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px}
.dshRc h2{margin:0 0 2px;font-size:16px;font-weight:500;line-height:24px}
.dshRcSectionTitle{margin:12px 0 0;font-size:14px;line-height:22px;font-weight:500;color:var(--dsw-alias-label-primary)}
.dshRcSection{display:flex;flex-direction:column;gap:12px;min-width:0}
.dshRcCard{display:flex;flex-direction:column;gap:16px;box-sizing:border-box;min-width:0;padding:16px;border:.5px solid var(--dsw-alias-settings-card-stroke,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-xl,16px);background:var(--dsw-alias-settings-card-fill,var(--dsw-alias-bg-layer-1))}
.dshRcCardHeader{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;min-width:0}
.dshRcTitle{margin:0;font-size:14px;line-height:22px;font-weight:500}
.dshRcIntro{margin:0;font-size:14px;line-height:22px;color:var(--dsw-alias-label-tertiary)}
.dshRcDesc,.dshRcNotice,.dshRcError{overflow-wrap:anywhere}
.dshRcDesc{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.dshRcNotice{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);white-space:pre-line}
.dshRcError{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-state-error-primary,#d92d20)}
.dshRcNoticeWarning{color:var(--dsw-alias-state-warn-primary,#b45309)}
.dshRcLinkRow{display:flex;align-items:center;gap:12px;min-width:0}
.dshRcLinkPreview{display:flex;align-items:center;flex:1;box-sizing:border-box;height:28px;min-width:0;overflow:hidden;padding:0 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px)}
.dshRcLinkUrl{display:block;width:100%;min-width:0;overflow:hidden;white-space:nowrap;font-size:13px;line-height:20px;-webkit-mask-image:linear-gradient(to right,var(--dsw-alias-label-primary) 55%,transparent 98%);mask-image:linear-gradient(to right,var(--dsw-alias-label-primary) 55%,transparent 98%)}
.dshRcActions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.dshRcBtn{flex:none;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 10px;border:.5px solid transparent;border-radius:var(--dsw-radius-sm,8px);background:transparent;box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:18px;white-space:nowrap;cursor:pointer}
.dshRcBtn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.dshRcBtn:active:not(:disabled){background:var(--dsw-alias-interactive-bg-active)}
.dshRcBtn:disabled{opacity:.4;cursor:default}
.dshRcBtnPrimary{background:var(--dsw-alias-button-primary-fill);box-shadow:none;color:var(--dsw-alias-label-primary-foreground)}
.dshRcBtnPrimary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
.dshRcBtnDanger{color:var(--dsw-alias-state-error-primary,#d92d20)}
.dshRcCaution{display:flex;align-items:flex-start;gap:8px;padding:12px;border:.5px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d97706) 40%,transparent);border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-state-warn-tertiary,rgba(217,119,6,.08))}
.dshRcCautionIcon{display:inline-flex;flex:none;margin-top:2px;color:var(--dsw-alias-state-warn-primary,#d97706);font-weight:700}
.dshRcCautionBody{display:flex;flex-direction:column;gap:4px;min-width:0}
.dshRcCautionBody strong{font-size:13px;font-weight:500;line-height:20px}
.dshRcCautionBody p{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.dshRcStepList{margin:0;padding-inline-start:1.5em;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.dshRcQrWrap{display:flex;flex-direction:column;gap:10px;align-items:center}
.dshRcSymbol{display:flex;align-items:center;justify-content:center;width:220px;max-width:100%;aspect-ratio:1/1;margin-inline:auto}
.dshRcSymbol svg{display:block;width:100%;height:auto;aspect-ratio:1/1;border-radius:var(--dsw-radius-md,10px)}
.dshRcCountdown{font-variant-numeric:tabular-nums;white-space:nowrap}
.dshRcRequestRow{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:12px 0;border-top:1px solid var(--dsw-alias-border-l2)}
.dshRcRequestRow:first-of-type{border-top:none;padding-top:0}
.dshRcRequestDetails{display:flex;flex-direction:column;gap:4px;min-width:0}
.dshRcRequestIdentity{display:flex;align-items:center;gap:8px}
.dshRcLabel{font-size:12px;color:var(--dsw-alias-label-tertiary)}
.dshRcCode{font:600 16px/22px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.08em}
.dshRcSourceIp{display:flex;gap:6px;margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.dshRcDeviceList{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.dshRcDeviceRow{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--dsw-alias-border-l2)}
.dshRcDeviceRow:first-child{border-top:none;padding-top:0}
.dshRcDeviceMain{display:flex;flex-direction:column;gap:3px;flex:1;min-width:0}
.dshRcDeviceName{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:14px;line-height:20px;font-weight:500}
.dshRcBadge{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border-radius:999px;font-size:11px;line-height:17px;background:var(--dsw-alias-bg-module-platform,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-secondary)}
.dshRcBadgeLive{color:var(--dsw-alias-state-success-primary,#16a34a)}
.dshRcDeviceMeta{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.dshRcOverlay{position:fixed;inset:0;z-index:1200;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.35));padding:24px}
.dshRcDialog{width:min(420px,100%);box-sizing:border-box;padding:20px;border-radius:16px;background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-layer-1));border:1px solid var(--dsw-alias-border-l2);box-shadow:var(--dsw-shadow-lv3,0 16px 40px rgba(0,0,0,.18))}
.dshRcDialog h3{margin:0 0 8px;font-size:16px;line-height:24px;font-weight:600}
.dshRcDialog p{margin:0 0 16px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.dshRcDialogActions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}
@media(max-width:600px){.dshRcLinkRow{flex-wrap:wrap}.dshRcLinkRow>.dshRcLinkPreview{flex-basis:100%}}
`;

    const COPY = {
      title: "远程连接",
      qrTitle: "二维码登录",
      addressTitle: "访问地址",
      addressDescription: "通过以下方式，在其他设备上登录并使用 DeepSeek Harness。",
      copyLink: "复制链接",
      linkWarningTitle: "请勿公开分享登录链接",
      linkWarning: "此链接包含登录凭据，能访问此地址的人可凭链接登录，请仅发送给自己的设备，勿公开分享；重启服务后链接失效",
      linkCopied: "链接已复制",
      copyFailed: "无法复制登录链接，请检查剪贴板权限后重试",
      generate: "生成二维码",
      regenerate: "重新生成",
      cancel: "取消",
      retry: "重试",
      qr: "一次性登录二维码",
      warningTitle: "请勿分享登录二维码",
      warning: "二维码使用或过期前，持有它的人都可以登录，请勿传播",
      httpWarning: "HTTP 会明文传输登录凭据，请仅在可信网络中使用",
      expires: (seconds) => `${seconds} 秒后过期`,
      used: "二维码已使用，请在手机上确认是否已登录",
      expired: "二维码已过期，请生成新二维码登录",
      replaced: "此二维码已被替换，请生成新二维码继续",
      loading: "正在加载远程连接",
      creating: "正在生成登录二维码",
      cancelling: "正在取消登录二维码",
      "unreachable-host": "当前地址无法用于跨设备登录。请用另一台设备能访问的地址重新启动服务。\n两台设备在同一局域网时，可用局域网 IP。\n通过 VPN 或公网访问时，可用已开通访问的 VPN 地址或公网 IP。",
      "untrusted-host": "请先将此访问地址加入 Host 的可信主机配置，才能使用下方的登录方式",
      loadFailed: "无法加载远程连接设置，请重试",
      createFailed: "无法确认二维码是否生成，可能仍有有效二维码；生成新二维码会将其替换",
      cancelFailed: "无法确认是否已取消，此二维码可能仍然有效，请重试取消",
      statusFailed: "无法确认二维码状态，它可能仍然有效，请重试或取消",
      pairingTitle: "配对申请",
      pairingDescription: "在另一台设备上打开此应用并申请配对，核对两端配对码后再批准",
      pairingPermission: "批准后，该浏览器将获得此应用的完整访问权限，也可以批准其他设备",
      pairingCode: "配对码",
      pairingApprove: "批准",
      pairingDeny: "拒绝",
      pairingRetry: "重试",
      pairingLoading: "正在加载配对申请",
      pairingReadFailed: "无法加载申请，请重试以刷新列表",
      pairingApproved: "已批准申请",
      pairingDenied: "已拒绝申请",
      pairingUnavailable: "此申请已不在待审批状态",
      pairingFailed: "无法确认审批结果，请刷新列表后再试",
      sourceIp: "来源 IP",
      sourceIpUnknown: "未知",
      devicesTitle: "设备管理",
      devicesLoading: "正在加载设备列表",
      devicesLoadFailed: "无法加载设备列表",
      devicesReload: "重新加载",
      current: "当前设备",
      phone: "移动设备",
      desktop: "桌面客户端",
      browser: "浏览器",
      unknownDevice: "未知设备",
      recent: "最近登录",
      live: "在线",
      disconnected: "离线",
      pairing: "配对中",
      waitingForConnection: "等待连接",
      unknownPresence: "连接状态未知",
      logout: "退出登录",
      close: "关闭",
      confirmLogout: (name) => `退出 ${name} 的登录？`,
      impactLogout: "退出成功后，需要重新登录才能在该设备上访问",
      actionFor: (action, name) => `${action}：${name}`,
      logoutCompleted: (name) => `已退出 ${name} 的相关登录`,
      logoutPartial: (name) => `${name} 的部分登录已退出，其他登录未能确认`,
      logoutFailed: (name) => `未能完成 ${name} 的退出登录`,
      logoutUnknown: (name) => `无法确认 ${name} 的退出结果`,
      logoutNotFound: (name) => `${name} 已不在设备列表中`,
      logoutInProgress: (name) => `${name} 正在退出登录`,
      logoutNoKnownIssuer: (name) => `未找到 ${name} 的相关登录`,
      logoutUnsupported: (name) => `${name} 不支持远程退出登录`,
      logoutCurrent: (name) => `请在另一台设备上退出 ${name} 的登录`,
      logoutDeviceRequired: (name) => `识别出当前浏览器后才能退出 ${name} 的登录`,
    };

    function api(action, extra, signal) {
      return fetch("/__dsh-remote-connection", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.assign({ action }, extra || {})),
        signal,
      }).then(async (response) => {
        let value = null;
        try { value = await response.json(); } catch (_) { value = null; }
        if (!response.ok) {
          const error = new Error((value && value.error) || `请求失败（HTTP ${response.status}）`);
          error.code = value && value.code;
          error.status = response.status;
          throw error;
        }
        return value;
      });
    }

    function platformName(platform) {
      if (!platform) return "";
      const key = String(platform).toLowerCase().replace(/\s+/g, "");
      const names = { macos: "macOS", ios: "iOS", android: "Android", windows: "Windows", chromeos: "Chrome OS", linux: "Linux" };
      return names[key] || String(platform);
    }

    function browserName(browser) {
      if (!browser) return "";
      if (typeof browser === "string") return browser;
      return browser.name || "";
    }

    function deviceName(device) {
      if (!device) return COPY.unknownDevice;
      const platform = platformName(device.platform);
      const browser = browserName(device.browser);
      if (device.model) return device.model;
      if (device.kind === "phone") return platform || COPY.phone;
      if (platform && browser) return `${platform} 上的 ${browser}`;
      if (browser) return browser;
      if (platform) return platform;
      return COPY.unknownDevice;
    }

    function presenceLabel(device) {
      const states = Array.isArray(device.states) ? device.states : [];
      if (states.length === 1 && states[0] && states[0].source === "dsh/admission") {
        if (states[0].status === "pending") return { label: COPY.pairing, live: false, pairing: true };
        if (states[0].status === "preparing") return { label: COPY.waitingForConnection, live: false, pairing: false };
      }
      if (states.some((state) => state && state.source === "dsh/gateway" && state.status === "live")) return { label: COPY.live, live: true, pairing: false };
      if (states.length > 0 && states.every((state) => state && state.source === "dsh/gateway" && state.status === "disconnected")) return { label: COPY.disconnected, live: false, pairing: false };
      if (states.length === 0) return { label: COPY.unknownPresence, live: false, pairing: false };
      return { label: COPY.disconnected, live: false, pairing: false };
    }

    function logoutOutcome(value, error) {
      if (error) {
        if (error.code === "device-hub/current-device") return "current-device";
        if (error.code === "device-hub/device-required") return "device-required";
        return "unknown";
      }
      if (!value || typeof value !== "object") return "unknown";
      if (value.status === "rejected") {
        switch (value.reason) {
          case "not-found": return "not-found";
          case "in-progress": return "in-progress";
          case "no-known-issuer": return "no-known-issuer";
          case "unsupported": return "unsupported";
          default: return "unknown";
        }
      }
      if (value.status === "completed") return "completed";
      if (value.status === "failed") {
        const issuers = Array.isArray(value.issuers) ? value.issuers : [];
        const partial = issuers.some((issuer) => issuer && (issuer.state === "revoked" || issuer.state === "partial"));
        return partial ? "partial" : "failed";
      }
      switch (value.status) {
        case "partial":
        case "not-found":
        case "current-device":
        case "device-required":
        case "in-progress":
        case "no-known-issuer":
        case "unsupported":
        case "failed":
        case "unknown":
          return value.status;
        default:
          return "unknown";
      }
    }

    function logoutNoticeFor(outcome, name) {
      switch (outcome) {
        case "completed": return { text: COPY.logoutCompleted(name), warning: false };
        case "partial": return { text: COPY.logoutPartial(name), warning: true };
        case "not-found": return { text: COPY.logoutNotFound(name), warning: true };
        case "in-progress": return { text: COPY.logoutInProgress(name), warning: true };
        case "no-known-issuer": return { text: COPY.logoutNoKnownIssuer(name), warning: true };
        case "unsupported": return { text: COPY.logoutUnsupported(name), warning: true };
        case "current-device": return { text: COPY.logoutCurrent(name), warning: true };
        case "device-required": return { text: COPY.logoutDeviceRequired(name), warning: true };
        case "failed": return { text: COPY.logoutFailed(name), warning: true };
        default: return { text: COPY.logoutUnknown(name), warning: true };
      }
    }

    function formatRecent(ms) {
      if (!ms) return "";
      const date = new Date(ms);
      if (Number.isNaN(date.getTime())) return "";
      const pad = (n) => String(n).padStart(2, "0");
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }

    async function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (!ok) throw new Error("copy failed");
    }

    function RemoteConnectionSection() {
      React.useEffect(() => {
        const style = document.createElement("style");
        style.dataset.dshRemoteConnection = "1";
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => style.remove();
      }, []);

      const [status, setStatus] = React.useState(null);
      const [statusError, setStatusError] = React.useState("");
      const [ticket, setTicket] = React.useState(null);
      const [ticketState, setTicketState] = React.useState("none");
      const [qrError, setQrError] = React.useState("");
      const [creating, setCreating] = React.useState(false);
      const [cancelling, setCancelling] = React.useState(false);
      const [now, setNow] = React.useState(Date.now());
      const [linkBusy, setLinkBusy] = React.useState(false);
      const [linkNotice, setLinkNotice] = React.useState("");
      const [linkError, setLinkError] = React.useState("");
      const [requests, setRequests] = React.useState([]);
      const [pairingError, setPairingError] = React.useState("");
      const [pairingNotice, setPairingNotice] = React.useState("");
      const [pairingBusy, setPairingBusy] = React.useState(false);
      const [devices, setDevices] = React.useState(null);
      const [devicesError, setDevicesError] = React.useState("");
      const [pendingLogouts, setPendingLogouts] = React.useState([]);
      const [confirmDevice, setConfirmDevice] = React.useState(null);
      const [actionNotice, setActionNotice] = React.useState(null);

      const mounted = React.useRef(true);
      const controllerRef = React.useRef(null);
      const ticketRef = React.useRef(null);
      ticketRef.current = ticket;
      const pairingTimerRef = React.useRef(null);
      const devicesTimerRef = React.useRef(null);
      const noticeTimerRef = React.useRef(null);

      const loadStatus = React.useCallback(async () => {
        setStatusError("");
        try {
          const value = await api("status", {}, controllerRef.current && controllerRef.current.signal);
          if (!mounted.current) return;
          setStatus(value);
        } catch (error) {
          if (!mounted.current || (error && error.name === "AbortError")) return;
          setStatusError(COPY.loadFailed);
        }
      }, []);

      const loadPairing = React.useCallback(async () => {
        try {
          const value = await api("pairingRequests");
          if (!mounted.current) return;
          setRequests(Array.isArray(value.requests) ? value.requests : []);
          setPairingError("");
        } catch (error) {
          if (!mounted.current) return;
          setPairingError(COPY.pairingReadFailed);
        }
      }, []);

      const loadDevices = React.useCallback(async () => {
        try {
          const value = await api("devices");
          if (!mounted.current) return;
          setDevices(value);
          setDevicesError("");
        } catch (error) {
          if (!mounted.current) return;
          setDevicesError(COPY.devicesLoadFailed);
        }
      }, []);

      React.useEffect(() => {
        mounted.current = true;
        controllerRef.current = new AbortController();
        loadStatus();
        loadPairing();
        loadDevices();
        pairingTimerRef.current = setInterval(loadPairing, 2000);
        devicesTimerRef.current = setInterval(loadDevices, 10000);
        return () => {
          mounted.current = false;
          if (controllerRef.current) controllerRef.current.abort();
          if (pairingTimerRef.current) clearInterval(pairingTimerRef.current);
          if (devicesTimerRef.current) clearInterval(devicesTimerRef.current);
          if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        };
      }, [loadStatus, loadPairing, loadDevices]);

      // Countdown tick while a QR is visible.
      React.useEffect(() => {
        if (!ticket || ticketState !== "pending") return undefined;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
      }, [ticket, ticketState]);

      // Poll ticket state while pending.
      React.useEffect(() => {
        if (!ticket || ticketState !== "pending") return undefined;
        const pollMs = (status && status.pollIntervalMs) || 1000;
        let stopped = false;
        const timer = setInterval(async () => {
          try {
            const value = await api("status", { ticketId: ticket.id });
            if (!mounted.current || stopped) return;
            if (value && typeof value.ticket === "string" && value.ticket !== "pending") {
              setTicketState(value.ticket);
            }
          } catch (_) {
            if (mounted.current && !stopped) setQrError(COPY.statusFailed);
          }
        }, pollMs);
        return () => {
          stopped = true;
          clearInterval(timer);
        };
      }, [ticket, ticketState, status]);

      const showTransient = (setter, text) => {
        setter(text);
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        noticeTimerRef.current = setTimeout(() => {
          if (mounted.current) setter("");
        }, 3500);
      };

      const showActionNotice = (text, warning) => {
        setActionNotice({ text, warning: Boolean(warning) });
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        noticeTimerRef.current = setTimeout(() => {
          if (mounted.current) setActionNotice(null);
        }, warning ? 6500 : 4000);
      };

      const onCopyLink = async () => {
        if (linkBusy) return;
        setLinkBusy(true);
        setLinkError("");
        setLinkNotice("");
        try {
          const value = await api("loginUrl");
          await copyText(value.url);
          showTransient(setLinkNotice, COPY.linkCopied);
        } catch (error) {
          setLinkError(COPY.copyFailed);
        } finally {
          if (mounted.current) setLinkBusy(false);
        }
      };

      const onGenerate = async () => {
        if (creating) return;
        setCreating(true);
        setQrError("");
        try {
          const value = await api("create");
          if (!mounted.current) return;
          setTicket(Object.assign({}, value, { createdAt: Date.now() }));
          setTicketState("pending");
          setNow(Date.now());
        } catch (error) {
          if (!mounted.current) return;
          setQrError(error && error.message && error.code ? error.message : COPY.createFailed);
        } finally {
          if (mounted.current) setCreating(false);
        }
      };

      const onCancel = async () => {
        if (cancelling || !ticket) return;
        setCancelling(true);
        setQrError("");
        try {
          const value = await api("cancel", { id: ticket.id });
          if (!mounted.current) return;
          setTicketState(value && value.ticket ? value.ticket : "cancelled");
        } catch (error) {
          if (!mounted.current) return;
          setQrError(COPY.cancelFailed);
        } finally {
          if (mounted.current) setCancelling(false);
        }
      };

      const onDecide = async (id, decision) => {
        if (pairingBusy) return;
        setPairingBusy(true);
        setPairingNotice("");
        try {
          const value = await api("decidePairing", { id, decision });
          if (!mounted.current) return;
          if (value.status === "approved") showTransient(setPairingNotice, COPY.pairingApproved);
          else if (value.status === "denied") showTransient(setPairingNotice, COPY.pairingDenied);
          else if (value.status === "unavailable") showTransient(setPairingNotice, COPY.pairingUnavailable);
          else showTransient(setPairingNotice, COPY.pairingFailed);
          loadPairing();
          loadDevices();
        } catch (error) {
          if (mounted.current) showTransient(setPairingNotice, COPY.pairingFailed);
        } finally {
          if (mounted.current) setPairingBusy(false);
        }
      };

      const onConfirmLogout = async () => {
        const device = confirmDevice;
        if (!device || pendingLogouts.includes(device.id)) return;
        const name = deviceName(device);
        setConfirmDevice(null);
        setPendingLogouts((prev) => (prev.includes(device.id) ? prev : [...prev, device.id]));
        try {
          let value = null;
          let error = null;
          try {
            value = await api("logoutDevice", { id: device.id });
          } catch (requestError) {
            error = requestError;
          }
          if (!mounted.current) return;
          const outcome = logoutOutcome(value, error);
          const notice = logoutNoticeFor(outcome, name);
          showActionNotice(notice.text, notice.warning);
          loadDevices();
        } finally {
          if (mounted.current) setPendingLogouts((prev) => prev.filter((id) => id !== device.id));
        }
      };

      const availability = status ? status.availability : "unreachable-host";
      const qrAvailable = availability === "available";
      const remainingSeconds = ticket ? Math.max(0, Math.ceil((ticket.createdAt + ticket.lifetimeMs - now) / 1000)) : 0;
      const isHttp = status && typeof status.url === "string" && status.url.startsWith("http://");

      const card = (title, body, extraProps) =>
        h("section", Object.assign({ className: "dshRcSection" }, extraProps || {}),
          h("div", { className: "dshRcCard" },
            h("header", { className: "dshRcCardHeader" }, h("h3", { className: "dshRcTitle" }, title)),
            body));

      const renderQrBody = () => {
        if (!qrAvailable) {
          return h("p", { className: "dshRcNotice", role: "note" }, COPY[availability] || COPY["unreachable-host"]);
        }
        if (ticket && ticketState === "pending") {
          return h(React.Fragment, null,
            h("div", { className: "dshRcQrWrap" },
              h("div", { className: "dshRcSymbol", "data-dsh-rc-qr": "1", dangerouslySetInnerHTML: { __html: ticket.qrSvg || "" } }),
              h("div", null,
                h("p", { className: "dshRcDesc", style: { textAlign: "center" } }, COPY.qr),
                h("p", { className: "dshRcDesc", style: { textAlign: "center" } }, COPY.warning),
                isHttp && h("p", { className: "dshRcDesc", style: { textAlign: "center" } }, COPY.httpWarning),
                h("p", { className: "dshRcDesc dshRcCountdown", style: { textAlign: "center" }, "data-dsh-rc-countdown": "1" }, COPY.expires(remainingSeconds))
              )
            ),
            qrError && h("p", { className: "dshRcError", role: "alert" }, qrError),
            h("div", { className: "dshRcActions", style: { justifyContent: "flex-end" } },
              h("button", { type: "button", className: "dshRcBtn", disabled: cancelling || creating, "data-dsh-rc-cancel": "1", onClick: onCancel }, cancelling ? COPY.cancelling : COPY.cancel),
              h("button", { type: "button", className: "dshRcBtn dshRcBtnPrimary", disabled: creating || cancelling, "data-dsh-rc-generate": "1", onClick: onGenerate }, creating ? COPY.creating : COPY.regenerate)
            )
          );
        }
        const stateMessage =
          ticketState === "used" ? COPY.used :
          ticketState === "expired" ? COPY.expired :
          ticketState === "replaced" ? COPY.replaced : "";
        return h(React.Fragment, null,
          stateMessage && h("p", { className: "dshRcNotice", role: "status", "data-dsh-rc-ticket-state": ticketState }, stateMessage),
          qrError && h("p", { className: "dshRcError", role: "alert" }, qrError),
          h("div", { className: "dshRcActions" },
            h("button", { type: "button", className: "dshRcBtn dshRcBtnPrimary", disabled: creating, "data-dsh-rc-generate": "1", onClick: onGenerate }, creating ? COPY.creating : (ticketState === "none" ? COPY.generate : COPY.regenerate))
          )
        );
      };

      const renderAddressBody = () => h(React.Fragment, null,
        h("div", { className: "dshRcLinkRow" },
          h("div", { className: "dshRcLinkPreview" }, h("code", { className: "dshRcLinkUrl", title: status.url, "data-dsh-rc-url": "1" }, status.url)),
          h("button", { type: "button", className: "dshRcBtn", disabled: !status.loginUrlAllowed || linkBusy, onClick: onCopyLink, "data-dsh-rc-copy": "1" }, COPY.copyLink)
        ),
        linkNotice && h("p", { className: "dshRcNotice", role: "status" }, linkNotice),
        linkError && h("p", { className: "dshRcError", role: "alert" }, linkError),
        linkNotice && h("div", { className: "dshRcCaution", role: "note" },
          h("span", { className: "dshRcCautionIcon", "aria-hidden": "true" }, "!"),
          h("div", { className: "dshRcCautionBody" },
            h("strong", { className: "dshRcCautionTitle" }, COPY.linkWarningTitle),
            h("p", null, COPY.linkWarning),
            isHttp && h("p", null, COPY.httpWarning)
          )
        )
      );

      const renderConnectionNotice = () => {
        if (availability === "available") return h("p", { className: "dshRcIntro" }, COPY.addressDescription);
        const lines = String(COPY[availability] || COPY["unreachable-host"]).split("\n");
        const [message, ...steps] = lines;
        return h("div", { className: "dshRcCaution", role: "status", "data-dsh-rc-availability": availability },
          h("span", { className: "dshRcCautionIcon", "aria-hidden": "true" }, "!"),
          h("div", { className: "dshRcCautionBody" },
            h("p", null, message),
            steps.length > 0 && h("ol", { className: "dshRcStepList" }, steps.map((step) => h("li", { key: step }, step)))
          )
        );
      };

      const renderPairingBody = () => h(React.Fragment, null,
        h("p", { className: "dshRcDesc" }, COPY.pairingDescription),
        requests.length > 0 && h("div", { className: "dshRcCaution", role: "note" },
          h("span", { className: "dshRcCautionIcon", "aria-hidden": "true" }, "!"),
          h("div", { className: "dshRcCautionBody" }, h("p", null, COPY.pairingPermission))
        ),
        pairingError && h("div", null,
          h("p", { className: "dshRcError", role: "alert" }, pairingError),
          h("div", { className: "dshRcActions", style: { marginTop: 8 } },
            h("button", { type: "button", className: "dshRcBtn", onClick: loadPairing }, COPY.pairingRetry)
          )
        ),
        requests.map((request) =>
          h("div", { className: "dshRcRequestRow", key: request.id, "data-dsh-rc-request": request.id },
            h("div", { className: "dshRcRequestDetails" },
              h("div", { className: "dshRcRequestIdentity" },
                h("span", { className: "dshRcLabel" }, COPY.pairingCode),
                h("code", { className: "dshRcCode" }, `${request.code.slice(0, 4)} ${request.code.slice(4)}`)
              ),
              h("p", { className: "dshRcSourceIp" },
                h("span", null, COPY.sourceIp),
                h("span", null, request.sourceIp || COPY.sourceIpUnknown)
              )
            ),
            h("div", { className: "dshRcActions" },
              h("button", { type: "button", className: "dshRcBtn dshRcBtnPrimary", disabled: pairingBusy, onClick: () => onDecide(request.id, "allow") }, COPY.pairingApprove),
              h("button", { type: "button", className: "dshRcBtn", disabled: pairingBusy, onClick: () => onDecide(request.id, "deny") }, COPY.pairingDeny)
            )
          )
        ),
        pairingNotice && h("p", { className: "dshRcNotice", role: "status" }, pairingNotice)
      );

      const renderDevicesBody = () => {
        if (devicesError) {
          return h("div", null,
            h("p", { className: "dshRcError", role: "alert" }, devicesError),
            h("div", { className: "dshRcActions", style: { marginTop: 8 } },
              h("button", { type: "button", className: "dshRcBtn", onClick: loadDevices }, COPY.devicesReload)
            )
          );
        }
        if (!devices) return h("p", { className: "dshRcNotice", role: "status" }, COPY.devicesLoading);
        const list = Array.isArray(devices.devices) ? devices.devices : [];
        if (list.length === 0) return null;
        const currentId = devices.currentDeviceId;
        const sorted = list.slice().sort((a, b) => {
          const currentDiff = Number(b.id === currentId) - Number(a.id === currentId);
          if (currentDiff !== 0) return currentDiff;
          return (b.lastLoginAt || 0) - (a.lastLoginAt || 0);
        });
        return h("ul", { className: "dshRcDeviceList", "data-dsh-rc-devices": "1" },
          sorted.map((device) => {
            const isCurrent = device.id === currentId;
            const name = deviceName(device);
            const presence = presenceLabel(device);
            const recent = formatRecent(device.lastLoginAt);
            const pendingLogout = pendingLogouts.includes(device.id);
            const canLogout = Boolean(currentId) && !isCurrent && !presence.pairing;
            return h("li", { className: "dshRcDeviceRow", key: device.id, "data-dsh-rc-device": device.id },
              h("div", { className: "dshRcDeviceMain" },
                h("div", { className: "dshRcDeviceName" },
                  h("span", null, name),
                  isCurrent && h("span", { className: "dshRcBadge" }, COPY.current),
                  h("span", { className: `dshRcBadge${presence.live ? " dshRcBadgeLive" : ""}` }, presence.label)
                ),
                recent && h("span", { className: "dshRcDeviceMeta" }, `${COPY.recent} ${recent}`)
              ),
              canLogout && h("button", {
                type: "button",
                className: "dshRcBtn dshRcBtnDanger",
                disabled: pendingLogout,
                "aria-busy": pendingLogout || undefined,
                "aria-label": COPY.actionFor(COPY.logout, name),
                onClick: () => setConfirmDevice(device),
              }, COPY.logout)
            );
          })
        );
      };

      return h("section", { className: "dshRc", "data-dsh-remote-connection": "1" },
        h("h2", null, COPY.title),
        !status && !statusError && h("p", { className: "dshRcNotice", role: "status" }, COPY.loading),
        statusError && h("div", null,
          h("p", { className: "dshRcError", role: "alert" }, statusError),
          h("div", { className: "dshRcActions", style: { marginTop: 8 } },
            h("button", { type: "button", className: "dshRcBtn", onClick: loadStatus }, COPY.retry)
          )
        ),
        status && h(React.Fragment, null,
          renderConnectionNotice(),
          card(COPY.addressTitle, renderAddressBody(), { "data-dsh-rc-address-card": "1" }),
          qrAvailable && card(COPY.qrTitle, renderQrBody(), { "data-dsh-rc-qr-card": "1" }),
          card(COPY.pairingTitle, renderPairingBody(), { "data-dsh-rc-pairing-card": "1" }),
          devices && ((Array.isArray(devices.devices) && devices.devices.length > 0) || devicesError) &&
            h("section", { className: "dshRcSection", "data-dsh-rc-devices-card": "1" },
              h("h3", { className: "dshRcSectionTitle" }, COPY.devicesTitle),
              h("div", { className: "dshRcCard" }, renderDevicesBody()))
        ),
        actionNotice && h("p", {
          className: `dshRcNotice${actionNotice.warning ? " dshRcNoticeWarning" : ""}`,
          role: actionNotice.warning ? "alert" : "status",
          "data-dsh-rc-action-notice": actionNotice.warning ? "warning" : "success",
        }, actionNotice.text),
        confirmDevice && h("div", { className: "dshRcOverlay", role: "dialog", "aria-modal": "true" },
          h("div", { className: "dshRcDialog" },
            h("h3", null, COPY.confirmLogout(deviceName(confirmDevice))),
            h("p", null, COPY.impactLogout),
            h("div", { className: "dshRcDialogActions" },
              h("button", { type: "button", className: "dshRcBtn", onClick: () => setConfirmDevice(null) }, COPY.close),
              h("button", { type: "button", className: "dshRcBtn dshRcBtnPrimary", disabled: pendingLogouts.includes(confirmDevice.id), onClick: onConfirmLogout, "data-dsh-rc-logout-confirm": "1" }, COPY.logout)
            )
          )
        )
      );
    }

    return {
      inject: ["slots"],
      apply(ctx) {
        ctx.slots.inject("settings.section", () => ctx.slots.register({
          name: "settings.section",
          id: "remote-connection",
          order: 25,
          label: () => "远程连接",
        }, RemoteConnectionSection));
      },
      RemoteConnectionSection,
    };
  },
});