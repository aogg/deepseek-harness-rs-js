window.__ModuleLoader__.load({
  id: "@deepseek-ai/dsh-client-ui-dsh-rs",
  factory: (require) => {
    const React = require("react");
    const h = React.createElement;

    /**
     * dsh-rs 设置分区（非官方设置统一入口）。
     *
     * 约定：官方 dsh 已有的设置分区保持与官方对齐；rs-js 新增的、官方没有的设置项
     * 一律放在这里（settings.section id: "dsh-rs"），后续 AI 新增同类设置也加到本分区。
     */
    const THEME_STORAGE_KEY = "dsh.dsh-rs.theme";
    const THEME_ATTR = "data-dsh-rs-theme";
    const THEMES = [
      {
        id: "official",
        label: "官方",
        description: "使用官方 dsh 0.4 主题变量：官方配色、字号层级与圆角。",
      },
      {
        id: "current",
        label: "现在的",
        description: "保留 rs-js 之前使用的旧版外观变量。",
      },
    ];

    const CSS = `
.dshRs{display:flex;flex-direction:column;gap:20px;width:100%;max-width:720px;min-width:0;padding:4px 2px 28px;color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px}
.dshRs h2{margin:0;font-size:18px;font-weight:600;line-height:26px}
.dshRsIntro{margin:0;color:var(--dsw-alias-label-tertiary);font-size:14px;line-height:22px}
.dshRsCard{display:flex;flex-direction:column;gap:12px;box-sizing:border-box;min-width:0;padding:16px;border:.5px solid var(--dsw-alias-settings-card-stroke,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-xl,16px);background:var(--dsw-alias-settings-card-fill,var(--dsw-alias-bg-layer-1))}
.dshRsCardTitle{margin:0;font-size:14px;font-weight:500;line-height:22px}
.dshRsCardIntro{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.dshRsOptions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.dshRsOption{display:flex;flex-direction:column;align-items:stretch;gap:6px;box-sizing:border-box;min-width:0;padding:12px 14px;text-align:left;font:inherit;color:inherit;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,12px);cursor:pointer}
.dshRsOption:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dshRsOption:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.dshRsOption[aria-checked="true"]{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary)}
.dshRsOptionHead{display:flex;align-items:center;gap:8px;min-width:0}
.dshRsOptionTitle{font-size:14px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-primary)}
.dshRsBadge{margin-left:auto;padding:1px 8px;border-radius:999px;font-size:11px;font-weight:500;line-height:17px;white-space:nowrap;color:var(--dsw-alias-state-success-primary);background:var(--dsw-alias-state-success-tertiary,transparent)}
.dshRsOptionDesc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.dshRsHint{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
@media(max-width:560px){.dshRsOptions{grid-template-columns:1fr}}
`;

    if (typeof document !== "undefined" && !document.querySelector("style[data-dsh-rs-settings]")) {
      const tag = document.createElement("style");
      tag.dataset.dshRsSettings = "";
      tag.textContent = CSS;
      document.head.appendChild(tag);
    }

    function normalizeTheme(value) {
      return value === "current" ? "current" : "official";
    }

    function readTheme() {
      try {
        return normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
      } catch {
        return "official";
      }
    }

    function applyThemeAttribute(theme) {
      if (typeof document === "undefined") return;
      document.documentElement.setAttribute(THEME_ATTR, normalizeTheme(theme));
    }

    function persistTheme(theme) {
      const normalized = normalizeTheme(theme);
      applyThemeAttribute(normalized);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
      } catch {}
      return normalized;
    }

    function DshRsSettingsSection() {
      const [theme, setTheme] = React.useState(readTheme);

      React.useEffect(() => {
        applyThemeAttribute(theme);
      }, [theme]);

      React.useEffect(() => {
        const onStorage = (event) => {
          if (event.key === null || event.key === THEME_STORAGE_KEY) setTheme(normalizeTheme(event.newValue));
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
      }, []);

      const choose = (next) => {
        const saved = persistTheme(next);
        setTheme(saved);
      };

      const onOptionKeyDown = (event, index) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const step = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
        const next = THEMES[(index + step + THEMES.length) % THEMES.length];
        choose(next.id);
        const focusTarget = event.currentTarget.parentElement?.querySelector(`[data-dsh-rs-theme-option="${next.id}"]`);
        focusTarget?.focus();
      };

      return h("section", { className: "dshRs", "data-dsh-rs-settings": "1" },
        h("h2", null, "dsh-rs 设置"),
        h("p", { className: "dshRsIntro" }, "rs-js 特有的设置项统一放在这里；官方 dsh 已有的设置保持与官方一致。"),
        h("div", { className: "dshRsCard", "data-dsh-rs-theme-card": "1" },
          h("h3", { className: "dshRsCardTitle" }, "界面主题"),
          h("p", { className: "dshRsCardIntro" }, "在官方 dsh 主题与 rs-js 当前使用的主题之间切换，立即生效。"),
          h("div", {
            className: "dshRsOptions",
            role: "radiogroup",
            "aria-label": "界面主题",
          }, THEMES.map((option, index) => {
            const selected = theme === option.id;
            return h("button", {
              key: option.id,
              type: "button",
              role: "radio",
              className: "dshRsOption",
              "data-dsh-rs-theme-option": option.id,
              "aria-checked": selected ? "true" : "false",
              tabIndex: selected ? 0 : -1,
              onClick: () => choose(option.id),
              onKeyDown: (event) => onOptionKeyDown(event, index),
            },
              h("span", { className: "dshRsOptionHead" },
                h("span", { className: "dshRsOptionTitle" }, option.label),
                selected ? h("span", { className: "dshRsBadge" }, "当前") : null
              ),
              h("span", { className: "dshRsOptionDesc" }, option.description)
            );
          })),
          h("p", { className: "dshRsHint" }, "选择会保存在当前浏览器本地，刷新后保持生效。")
        )
      );
    }

    return {
      inject: ["slots"],
      apply(ctx) {
        // 即使宿主页面没有执行 index.html 的内联引导脚本，也保证属性与本地存储同步。
        applyThemeAttribute(readTheme());
        ctx.slots.inject("settings.section", () => ctx.slots.register({
          name: "settings.section",
          id: "dsh-rs",
          order: 30,
          label: () => "dsh-rs",
        }, DshRsSettingsSection));
      },
      DshRsSettingsSection,
      THEME_STORAGE_KEY,
      THEMES,
    };
  },
});