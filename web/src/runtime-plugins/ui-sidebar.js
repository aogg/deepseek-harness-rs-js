window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-client-ui-sidebar",
	factory: (platformRequire) => {
		if (typeof Promise !== "undefined" && typeof Promise.withResolvers !== "function") {
			Promise.withResolvers = function () {
				let resolve, reject;
				const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
				return { promise, resolve, reject };
			};
		}
		const React = platformRequire("react");
		const ReactDOM = platformRequire("react-dom");
		const runtime = platformRequire("@deepseek-ai/dsh-client-runtime/client");
		const basePrimitives = platformRequire("@deepseek-ai/dsh-client-ui-primitives");
		const baseSlots = platformRequire("@deepseek-ai/dsh-client-ui-slots");
		const h = React.createElement;
		const { useCallback, useEffect, useLayoutEffect, useRef, useState } = React;

		const SIDEBAR_ROOT_CSS = ".hHd-Xa_root{--dsh-sidebar-inline-padding:8px;--dsh-sidebar-row-padding:12px;--dsh-sidebar-label-gap:6px;--dsh-sidebar-paint-inset:3px;height:100%;padding:6px var(--dsh-sidebar-inline-padding);box-sizing:border-box;background:var(--dsw-specific-sidebar-fill);color:var(--dsw-alias-label-primary);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);flex-direction:column;font-size:14px;display:flex}[data-platform=darwin] .hHd-Xa_root{background:0 0}.hHd-Xa_root.hHd-Xa_collapsed{padding:18px 10px 6px}[data-windows-titlebar] .hHd-Xa_root .hHd-Xa_logoRow{height:40px;margin:0;padding:0}[data-windows-titlebar] .hHd-Xa_toggle{top:calc((var(--dsh-windows-titlebar-height) - 28px) / 2);z-index:30;-webkit-app-region:no-drag;position:fixed;left:12px}[data-windows-titlebar] .hHd-Xa_root.hHd-Xa_collapsed .hHd-Xa_logoRow{height:0}[data-windows-titlebar] .hHd-Xa_root:not(.hHd-Xa_collapsed) .hHd-Xa_brand{padding-left:8px}[data-windows-titlebar] .hHd-Xa_brandIdentity{transform:translateY(1px)}[data-windows-titlebar] .hHd-Xa_brandMark{transform:translate(1px)}[data-windows-titlebar] .hHd-Xa_brandName{font-weight:400}[data-windows-titlebar] .hHd-Xa_root.hHd-Xa_collapsed{padding:0}[data-windows-titlebar] .hHd-Xa_root:not(.hHd-Xa_collapsed) .hHd-Xa_newSessionRow{margin-top:6px}[data-windows-titlebar] .hHd-Xa_collapsed .hHd-Xa_panelList,[data-windows-titlebar] .hHd-Xa_collapsed .hHd-Xa_regionArea,[data-windows-titlebar] .hHd-Xa_collapsed .hHd-Xa_footArea{display:none}html[data-windows-titlebar]:has([data-sidebar-collapsed=true]){--dsh-windows-menu-start:84px}[data-windows-titlebar] .hHd-Xa_collapsed .hHd-Xa_newSession{top:calc((var(--dsh-windows-titlebar-height) - 28px) / 2);z-index:30;-webkit-app-region:no-drag;border:none;margin:0;padding:0;position:fixed;left:48px}[data-windows-titlebar] .hHd-Xa_railIn .hHd-Xa_iconButton,[data-windows-titlebar] .hHd-Xa_railIn .hHd-Xa_newSession{animation:none}[data-windows-titlebar] .hHd-Xa_collapsed .hHd-Xa_toggle,[data-windows-titlebar] .hHd-Xa_collapsed .hHd-Xa_newSession{border-radius:var(--dsw-radius-sm);width:28px;height:28px;color:var(--dsw-alias-label-secondary)}[data-windows-titlebar] .hHd-Xa_collapsed .hHd-Xa_toggle .hHd-Xa_panelIcon{display:inline}.hHd-Xa_root[data-sidebar-animating]{transition:width var(--ds-transition-duration-slow) var(--ds-ease-in-out)}.hHd-Xa_fading>*{opacity:0;transition:opacity .15s var(--ds-ease-in-out)}.hHd-Xa_wide{animation:hHd-Xa_wide-in .2s var(--ds-ease-in-out)}@keyframes hHd-Xa_wide-in{0%{opacity:0}}.hHd-Xa_railIn .hHd-Xa_iconButton,.hHd-Xa_railIn .hHd-Xa_newSessionRow>[data-slot=\"sidebar.session.action\"]>*,.hHd-Xa_railIn .hHd-Xa_newSessionRow [data-slot-children=\"sidebar.session.action\"]:where(:scope,*):not(:where([data-slot=\"sidebar.session.action\"] :not([data-slot-children=\"sidebar.session.action\"]) *))>*,.hHd-Xa_railIn .hHd-Xa_panelList,.hHd-Xa_railIn .hHd-Xa_regionArea{animation:hHd-Xa_rail-in .15s var(--ds-ease-in-out) backwards}.hHd-Xa_railIn .hHd-Xa_newSessionRow [data-slot-children=\"sidebar.session.action\"]:where(:scope,*){animation:none}.hHd-Xa_railIn .hHd-Xa_footArea{animation:hHd-Xa_rail-fade-in .15s var(--ds-ease-in-out) backwards}@keyframes hHd-Xa_rail-in{0%{opacity:0;transform:translate(49px)}}@keyframes hHd-Xa_rail-fade-in{0%{opacity:0}}.hHd-Xa_topStrip{box-sizing:border-box;height:52px;margin:-6px calc(-1 * var(--dsh-sidebar-inline-padding)) 0;flex:none;justify-content:flex-end;align-items:center;padding:0 12px 2px;display:flex}html[data-platform=darwin]:not([data-fullscreen]) .hHd-Xa_root:not(.hHd-Xa_collapsed)>.hHd-Xa_topStrip>.hHd-Xa_toggle{transform:translate(4px)}[data-fullscreen] .hHd-Xa_topStrip{justify-content:flex-start}.hHd-Xa_topStrip+.hHd-Xa_logoRow{margin-top:-12px}.hHd-Xa_logoRow{box-sizing:border-box;flex:none;justify-content:flex-end;align-items:center;gap:8px;height:60px;margin-bottom:0;padding:8px 0 8px 8px;display:flex;overflow:hidden}.hHd-Xa_collapsed .hHd-Xa_logoRow{justify-content:flex-start;height:36px;margin-bottom:12px;padding:0;overflow:visible}.hHd-Xa_brand{min-width:0;color:inherit;cursor:pointer;background:0 0;border:none;flex:1;align-items:center;padding:0;display:inline-flex;overflow:hidden}[data-platform=darwin] .hHd-Xa_brand{cursor:default}.hHd-Xa_brandIdentity{align-items:center;gap:5px;min-width:0;height:24px;display:inline-flex}.hHd-Xa_brandMark{flex:none;justify-content:center;align-items:center;display:inline-flex}.hHd-Xa_brandName{letter-spacing:.04em;align-items:center;gap:6px;min-width:0;height:24px;font-size:18px;font-weight:600;line-height:24px;display:inline-flex}.hHd-Xa_fallbackBrandName{letter-spacing:0;white-space:nowrap;font-size:17px}.hHd-Xa_localBuildBrand{white-space:nowrap;flex-direction:column;flex:none;justify-content:center;align-items:flex-start;gap:1px;height:24px;display:inline-flex}.hHd-Xa_copyVersion{cursor:pointer;-webkit-app-region:no-drag;display:inline-flex}.hHd-Xa_localBuildTitle{letter-spacing:0;font-size:12px;line-height:13px}.hHd-Xa_iconButton{border-radius:var(--dsw-radius-sm);cursor:pointer;width:28px;height:28px;color:var(--dsw-alias-label-secondary);background:0 0;border:none;flex:none;justify-content:center;align-items:center;padding:0;display:inline-flex;position:relative}@media (hover:hover){.hHd-Xa_iconButton:hover{background-color:var(--dsw-alias-interactive-bg-hover)}}.hHd-Xa_iconButton.hHd-Xa_toggle:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}.hHd-Xa_collapsed .hHd-Xa_iconButton{border-radius:var(--dsw-radius-md);width:36px;height:36px}.hHd-Xa_collapsed .hHd-Xa_toggle .hHd-Xa_panelIcon{display:none}@media (hover:hover){.hHd-Xa_collapsed .hHd-Xa_toggle:hover .hHd-Xa_panelIcon{display:inline}.hHd-Xa_collapsed .hHd-Xa_toggle:hover .hHd-Xa_railMark{display:none}}.hHd-Xa_railMark{justify-content:center;align-items:center;display:inline-flex}.hHd-Xa_collapsed .hHd-Xa_iconButton{color:var(--dsw-alias-label-primary)}.hHd-Xa_buildVersion{height:10px;color:var(--dsw-alias-label-primary-inverted);background:var(--dsw-alias-label-primary);font-family:var(--ds-font-family-code);white-space:nowrap;border-radius:2px;flex:none;align-items:center;padding:0 3px;font-size:6px;font-weight:500;line-height:10px;display:inline-flex}.hHd-Xa_newSessionRow{margin:0 calc(var(--dsh-sidebar-paint-inset) + 1px) 6px;flex:none;align-items:center;gap:6px;display:flex}.hHd-Xa_newSession{box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-button-elevated-fill);min-width:0;height:38px;color:var(--dsw-alias-label-primary);cursor:pointer;flex:auto;justify-content:center;align-items:center;gap:0;margin:0;padding:8px 12px;font-size:14px;font-weight:500;line-height:22px;display:flex;position:relative;overflow:hidden;container-type:inline-size}@media (hover:hover){.hHd-Xa_newSession:hover{background:var(--dsw-alias-button-floating-hover)}}[data-platform=darwin] :where(.hHd-Xa_root:not([role=dialog])) .hHd-Xa_newSession{transition:background-color var(--ds-transition-duration) var(--ds-ease-in-out)}[data-platform=darwin]:not([data-fullscreen]) :where(.hHd-Xa_root:not([role=dialog])) .hHd-Xa_newSession{background:var(--dsw-specific-sidebar-glass-fill)}@media (hover:hover){[data-platform=darwin]:not([data-fullscreen]) :where(.hHd-Xa_root:not([role=dialog])) .hHd-Xa_newSession:hover{background:var(--dsw-specific-sidebar-glass-hover)}}.hHd-Xa_collapsed .hHd-Xa_newSessionRow{flex-direction:column;align-items:flex-start;gap:4px;margin:0 0 12px}.hHd-Xa_collapsed :where(:scope,*) .hHd-Xa_newSession{background:0 0;border-color:#0000;flex:none;gap:0;width:36px;height:36px;margin:0;padding:0}@media (hover:hover){.hHd-Xa_collapsed :where(:scope,*) .hHd-Xa_newSession:hover{background-color:var(--dsw-alias-interactive-bg-hover)}}[data-platform=darwin]:not([data-fullscreen]) :where(.hHd-Xa_root:not([role=dialog])).hHd-Xa_collapsed .hHd-Xa_newSession{background:var(--dsw-specific-sidebar-glass-collapsed-fill)}@media (hover:hover){[data-platform=darwin]:not([data-fullscreen]) :where(.hHd-Xa_root:not([role=dialog])).hHd-Xa_collapsed .hHd-Xa_newSession:hover{background:var(--dsw-specific-sidebar-glass-collapsed-hover)}}.hHd-Xa_newSessionLabel{white-space:nowrap;max-width:200px;overflow:hidden}.hHd-Xa_collapsed :where(:scope,*) .hHd-Xa_newSessionLabel{max-width:0}.hHd-Xa_newSessionLabelMask{flex:1;min-width:0}.hHd-Xa_newSession:focus-visible .hHd-Xa_newSessionLabelMask:has(+.hHd-Xa_newSessionShortcut){overflow:hidden;mask-image:linear-gradient(90deg,#000 calc(100% - 16px),#0000)}@media (hover:hover){.hHd-Xa_newSession:hover .hHd-Xa_newSessionLabelMask:has(+.hHd-Xa_newSessionShortcut){overflow:hidden;mask-image:linear-gradient(90deg,#000 calc(100% - 16px),#0000)}}.hHd-Xa_newSessionContent{justify-content:center;align-items:center;gap:6px;width:100cqw;display:flex}.hHd-Xa_newSessionContent>svg{flex:none}.hHd-Xa_newSessionShortcut{opacity:0;pointer-events:none;flex:none;font-weight:400;display:inline-flex}.hHd-Xa_newSession:focus-visible .hHd-Xa_newSessionShortcut{opacity:1}@media (hover:hover){.hHd-Xa_newSession:hover .hHd-Xa_newSessionShortcut{opacity:1}}.hHd-Xa_scrollRegion{flex-direction:column;flex:1;min-height:0;margin-top:4px;display:flex;position:relative}.hHd-Xa_root:not(.hHd-Xa_collapsed) .hHd-Xa_scrollRegion{container-type:size}.hHd-Xa_scrollArea{grid-template-columns:4px minmax(0, 1fr) calc(var(--dsh-sidebar-inline-padding) - 2px);min-height:0;margin-left:-4px;margin-right:calc(2px - var(--dsh-sidebar-inline-padding));flex:1;grid-template-rows:8px max-content 2px max-content;align-content:start;display:grid;overflow:hidden auto}.hHd-Xa_root:not(.hHd-Xa_collapsed) .hHd-Xa_scrollArea{scrollbar-width:none;container-type:scroll-state}.hHd-Xa_root:not(.hHd-Xa_collapsed) .hHd-Xa_scrollArea::-webkit-scrollbar{display:none}.hHd-Xa_scrollArea:before,.hHd-Xa_scrollArea:after{content:\"\";pointer-events:none;grid-column:2}.hHd-Xa_scrollArea:before{grid-row:1}.hHd-Xa_scrollArea:after{grid-row:3}.hHd-Xa_scrollFade{inset-inline:0;background:linear-gradient(to bottom, transparent, var(--dsw-specific-sidebar-fill));pointer-events:none;height:24px;position:absolute;bottom:0}[data-platform=darwin] .hHd-Xa_scrollFade{opacity:1;transition:opacity var(--ds-transition-duration) var(--ds-ease-in-out)}[data-platform=darwin]:not([data-fullscreen]) .hHd-Xa_scrollFade{opacity:0}.hHd-Xa_collapsed .hHd-Xa_scrollFade,.hHd-Xa_collapsed .hHd-Xa_scrollArea:before,.hHd-Xa_collapsed .hHd-Xa_scrollArea:after{display:none}.hHd-Xa_collapsed .hHd-Xa_scrollRegion{margin-top:0}.hHd-Xa_collapsed .hHd-Xa_scrollArea{flex-direction:column;margin:0;padding:0;display:flex;overflow:visible}.hHd-Xa_panelEntry{border-inline:var(--dsh-sidebar-paint-inset) solid transparent;border-radius:var(--dsw-radius-md);background-clip:padding-box;display:flex;position:relative}.hHd-Xa_panelEntryWide>:first-child{flex:1;min-width:0}.hHd-Xa_panelEntryWide .hHd-Xa_panelRow{background:0 0;border-inline:0;width:100%;margin:0;padding-right:38px}.hHd-Xa_panelEntryActive,.hHd-Xa_panelEntry:has(:focus-visible){background-color:var(--dsw-alias-interactive-bg-hover)}.hHd-Xa_panelUnpin{border-radius:var(--dsw-radius-sm);width:28px;height:28px;color:var(--dsw-alias-label-caption);cursor:pointer;background:0 0;border:0;justify-content:center;align-items:center;padding:0;display:inline-flex;position:absolute;top:2px;right:0}.hHd-Xa_panelUnpin:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}.hHd-Xa_panelTrailing{color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;flex:none;align-items:center;margin-left:auto;font-size:12px;line-height:18px;display:inline-flex}.hHd-Xa_collapsed .hHd-Xa_panelTrailing{position:absolute;top:5px;right:5px}@media (hover:hover){.hHd-Xa_panelUnpin{opacity:0}.hHd-Xa_panelEntry:hover{background-color:var(--dsw-alias-interactive-bg-hover)}.hHd-Xa_panelEntry .hHd-Xa_panelRow:hover{background:0 0}.hHd-Xa_panelUnpin:hover{color:var(--dsw-alias-label-primary)}.hHd-Xa_panelEntry:hover .hHd-Xa_panelUnpin,.hHd-Xa_panelEntry:has(:focus-visible) .hHd-Xa_panelUnpin{opacity:1}.hHd-Xa_panelEntryWide .hHd-Xa_panelRow{padding-right:7px}.hHd-Xa_panelEntryWide .hHd-Xa_panelTrailing{justify-content:flex-end;min-width:31px}.hHd-Xa_panelEntry:has(.hHd-Xa_panelUnpin):hover .hHd-Xa_panelTrailing,.hHd-Xa_panelEntry:has(.hHd-Xa_panelUnpin):has(:focus-visible) .hHd-Xa_panelTrailing{opacity:0}}.hHd-Xa_panelList{flex-direction:column;flex:none;grid-area:2/2;gap:2px;margin-bottom:8px;display:flex}.hHd-Xa_panelRow{align-items:center;gap:var(--dsh-sidebar-label-gap);min-height:32px;padding:5px calc(var(--dsh-sidebar-row-padding) - var(--dsh-sidebar-paint-inset));box-sizing:border-box;border:none;border-inline:var(--dsh-sidebar-paint-inset) solid transparent;border-radius:var(--dsw-radius-md);color:var(--dsw-alias-label-primary);font:inherit;text-align:left;cursor:pointer;background:padding-box padding-box;margin:0;line-height:22px;display:flex}@media (hover:hover){.hHd-Xa_panelRow:hover{background-color:var(--dsw-alias-interactive-bg-hover)}}.hHd-Xa_panelRow:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}.hHd-Xa_moreAnchor{flex-direction:column;display:flex}.hHd-Xa_panelRow[aria-expanded=true]{background-color:var(--dsw-alias-interactive-bg-hover)}.hHd-Xa_moreMenu{width:288px;max-width:calc(100vw - 24px)}.hHd-Xa_panelGlyph{flex:none;justify-content:center;align-items:center;display:inline-flex}.hHd-Xa_panelTitle{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.hHd-Xa_collapsed .hHd-Xa_panelList{gap:12px;margin-bottom:12px}.hHd-Xa_collapsed .hHd-Xa_panelEntry{border-inline:0}.hHd-Xa_collapsed .hHd-Xa_panelRow{width:36px;height:36px;color:var(--dsw-alias-label-primary);background-clip:border-box;border-inline:0;justify-content:center;margin:0;padding:0}.hHd-Xa_regionArea{flex-direction:column;grid-area:4/2;min-width:0;min-height:0;display:flex}.hHd-Xa_collapsed .hHd-Xa_regionArea{flex:1}.hHd-Xa_footArea{flex-direction:column;flex:none;display:flex}.hHd-Xa_settingsArea,.hHd-Xa_footerActions{flex:none;width:100%;min-width:0}.hHd-Xa_footerActions{display:flex}.hHd-Xa_collapsed .hHd-Xa_footArea{align-items:center}.hHd-Xa_collapsed .hHd-Xa_settingsArea,.hHd-Xa_collapsed .hHd-Xa_footerActions{justify-content:center;width:auto;display:flex}@media (prefers-reduced-motion:reduce){[data-platform=darwin] :where(.hHd-Xa_root:not([role=dialog])) .hHd-Xa_newSession,[data-platform=darwin] .hHd-Xa_scrollFade,.hHd-Xa_root[data-sidebar-animating],.hHd-Xa_wide,.hHd-Xa_fading>*,.hHd-Xa_railIn .hHd-Xa_iconButton,.hHd-Xa_railIn .hHd-Xa_newSessionRow>[data-slot=\"sidebar.session.action\"]>*,.hHd-Xa_railIn .hHd-Xa_newSessionRow [data-slot-children=\"sidebar.session.action\"]:where(:scope,*):not(:where([data-slot=\"sidebar.session.action\"] :not([data-slot-children=\"sidebar.session.action\"]) *))>*,.hHd-Xa_railIn .hHd-Xa_panelList,.hHd-Xa_railIn .hHd-Xa_footArea,.hHd-Xa_railIn .hHd-Xa_regionArea{transition:none;animation:none}}";
		const HEADER_CSS = ".IW6AQa_controls{align-items:center;gap:8px;display:flex}.IW6AQa_iconButton{border-radius:var(--dsw-radius-sm);width:28px;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;flex:none;justify-content:center;align-items:center;padding:0;display:inline-flex}@media (hover:hover){.IW6AQa_iconButton:hover{background:var(--dsw-alias-interactive-bg-hover)}}";
		const COMPAT_CSS = ".dshRcShortcutKeys{display:inline-flex;flex:none;align-items:center;gap:3px;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:16px;white-space:nowrap}.dshRcShortcutKey{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;font:inherit}.dshRcShortcutSep{font:inherit}.dshRcShortcutKeysTooltip{color:inherit;font-size:11px;line-height:14px;gap:2px}.dshRcShortcutKeysTooltip .dshRcShortcutKey{min-width:16px;height:16px;padding:0 2px;border-radius:4px;border:0;background:var(--dsw-alias-tooltip-key-bg,rgba(127,127,127,.28))}.dshRcMenuList{position:fixed;z-index:1100;box-sizing:border-box;min-width:144px;max-width:min(360px,calc(100vw - 24px));padding:4px;display:flex;flex-direction:column;border-radius:12px;background:var(--dsw-alias-bg-elevated,var(--dsw-alias-bg-base));box-shadow:var(--dsw-elevation-prominent,0 8px 24px rgba(0,0,0,.16));border:1px solid var(--dsw-alias-border-l1,transparent)}.dshRcMenuList button{box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;min-height:34px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;text-align:left;cursor:pointer}.dshRcMenuList button:hover,.dshRcMenuList button:focus-visible{background:var(--dsw-alias-interactive-bg-hover);outline:none}[data-dsh-automatic-focus]:focus-visible{outline:none}";

		function addStyle(key, css) {
			if (typeof document === "undefined") return;
			let tag = document.querySelector('style[data-plugin-css="' + key + '"]');
			if (tag === null) {
				tag = document.createElement("style");
				tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-sidebar";
				tag.dataset.pluginCss = key;
				document.head.appendChild(tag);
			}
			tag.textContent = css;
		}
		addStyle("dshRcSidebarRoot", SIDEBAR_ROOT_CSS);
		addStyle("dshRcSidebarHeader", HEADER_CSS);
		addStyle("dshRcSidebarCompat", COMPAT_CSS);

		// ---- official rc primitive shims (missing from the vendored older primitives bundle) ----
		const ICON_DEFS = {"IconAppsAddOutlineRegular":{"viewBox":"0 0 16 16","fill":"none","strokeWidth":1,"inner":"<rect x=\"2.25\" y=\"2.25\" width=\"4\" height=\"4\" rx=\"1\"></rect><rect x=\"2.25\" y=\"9.75\" width=\"4\" height=\"4\" rx=\"1\"></rect><rect x=\"9.75\" y=\"9.75\" width=\"4\" height=\"4\" rx=\"1\"></rect><path d=\"M11.75 1.75v5M9.25 4.25h5\"></path>","stroke":"currentColor"},"IconNewChatOutlineRegular":{"viewBox":"0 0 16 16","fill":"none","strokeWidth":1,"inner":"<path vector-effect=\"non-scaling-stroke\" d=\"M2.37091 11.2501C1.58745 9.89288 1.32067 8.29835 1.61969 6.76006C1.91872 5.22177 2.76342 3.8433 3.99826 2.87846C5.2331 1.91362 6.77494 1.42737 8.33988 1.50925C9.90482 1.59113 11.3875 2.23562 12.5149 3.32406C13.6425 4.41269 14.3387 5.87206 14.4754 7.4334C14.612 8.99474 14.18 10.5529 13.2587 11.8209C12.3375 13.0888 10.9891 13.9813 9.46194 14.3337C8.18691 14.628 6.85895 14.5294 5.64989 14.0605C5.1712 13.8748 4.76962 13.4932 4.26534 13.3967C3.67413 13.2835 2.95257 13.5598 2.03794 14.3337\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M8 5V11\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M5 8H11\" stroke=\"currentColor\"></path>"},"IconNewChatOutlineMedium":{"viewBox":"0 0 16 16","fill":"none","strokeWidth":1.3,"inner":"<path vector-effect=\"non-scaling-stroke\" d=\"M2.37091 11.2501C1.58745 9.89288 1.32067 8.29835 1.61969 6.76006C1.91872 5.22177 2.76342 3.8433 3.99826 2.87846C5.2331 1.91362 6.77494 1.42737 8.33988 1.50925C9.90482 1.59113 11.3875 2.23562 12.5149 3.32406C13.6425 4.41269 14.3387 5.87206 14.4754 7.4334C14.612 8.99474 14.18 10.5529 13.2587 11.8209C12.3375 13.0888 10.9891 13.9813 9.46194 14.3337C8.18691 14.628 6.85895 14.5294 5.64989 14.0605C5.1712 13.8748 4.76962 13.4932 4.26534 13.3967C3.67413 13.2835 2.95257 13.5598 2.03794 14.3337\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M8 5V11\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M5 8H11\" stroke=\"currentColor\"></path>"},"IconPanelLeftOutlineRegular":{"viewBox":"0 0 16 16","fill":"none","strokeWidth":1,"inner":"<path vector-effect=\"non-scaling-stroke\" d=\"M13.5 1.5H2.5C1.94772 1.5 1.5 1.94772 1.5 2.5V13.5C1.5 14.0523 1.94772 14.5 2.5 14.5H13.5C14.0523 14.5 14.5 14.0523 14.5 13.5V2.5C14.5 1.94772 14.0523 1.5 13.5 1.5Z\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M5.5 1.5V14.5\" stroke=\"currentColor\"></path>"},"IconPinFillRegular":{"viewBox":"0 0 16 16","fill":"none","strokeWidth":1,"inner":"<path vector-effect=\"non-scaling-stroke\" d=\"M9.96976 1.70572L13.1554 3.93629L10.9019 8.12317L11.5158 11.605L10.7192 12.7427L2.52767 7.00693L3.3243 5.86922L6.80612 5.25528L9.96976 1.70572Z\" fill=\"currentColor\" stroke=\"currentColor\" stroke-linejoin=\"round\"></path><path d=\"M6.05285 9.47511C6.27284 9.16094 6.70586 9.08458 7.02003 9.30457C7.3342 9.52455 7.41055 9.95757 7.19057 10.2717L3.98587 14.4708L3.21223 13.9291L6.05285 9.47511Z\" fill=\"currentColor\"></path>"}};
		function makeRcIcon(def) {
			return function RcIcon({ size = 16, className } = {}) {
				const width = def.aspect ? (size * def.aspect[0]) / def.aspect[1] : size;
				const props = {
					width,
					height: size,
					className,
					viewBox: def.viewBox,
					fill: def.fill,
					strokeWidth: def.strokeWidth,
					"aria-hidden": "true",
					dangerouslySetInnerHTML: { __html: def.inner }
				};
				if (def.stroke !== undefined) props.stroke = def.stroke;
				return h("svg", props);
			};
		}
		const RcIcons = {};
		for (const [name, def] of Object.entries(ICON_DEFS)) RcIcons[name] = makeRcIcon(def);

		const RcBrandWordmark = (() => {
			function t({size:C=24,className:l,includeMark:r=!0}){return h("svg",{width:C*(r?182:156)/24,height:C,className:l,viewBox:r?"0 0 182 24":"26 0 156 24",fill:"none","aria-hidden":"true"},h("path",{d:"M68.416 18.2447H67.0501V16.1272H68.416C69.2619 16.1272 70.1166 15.9163 70.6671 15.3304C71.2181 14.7444 71.426 13.8455 71.426 12.9471C71.426 12.0487 71.2268 11.1498 70.6671 10.5643C70.1083 9.97831 69.2619 9.76744 68.416 9.76744C67.5701 9.76744 66.7154 9.97831 66.1639 10.5643C65.6129 11.1503 65.4049 12.0487 65.4049 12.9471V21.6435H63.009V7.6582H65.4049V8.54883H65.8442C65.8918 8.49393 65.9394 8.44728 65.9875 8.40064C66.5871 7.85353 67.5049 7.6582 68.4072 7.6582C69.8212 7.6582 71.2341 8.00998 72.1607 8.98662C73.0868 9.96325 73.4143 11.4632 73.4143 12.9558C73.4143 14.4485 73.0785 15.9406 72.1607 16.925C71.2424 17.9094 69.8212 18.2457 68.416 18.2457V18.2447Z",fill:"currentColor"}),h("path",{d:"M31.9551 8.03497H33.3204V10.1525H31.9551C31.1087 10.1525 30.2545 10.3633 29.7035 10.9493C29.1525 11.5353 28.945 12.4342 28.945 13.3326C28.945 14.231 29.1447 15.1294 29.7035 15.7154C30.2623 16.3014 31.1087 16.5122 31.9551 16.5122C32.8015 16.5122 33.6562 16.3014 34.2072 15.7154C34.7582 15.1294 34.9657 14.231 34.9657 13.3326V4.62842H37.3611V18.6219H34.9657V17.7313H34.5264C34.4783 17.7857 34.4307 17.8329 34.3826 17.8795C33.7835 18.4261 32.8652 18.6219 31.9629 18.6219C30.5494 18.6219 29.136 18.2707 28.2099 17.294C27.2838 16.3174 26.9563 14.817 26.9563 13.3248C26.9563 11.8327 27.2916 10.34 28.2099 9.35561C29.136 8.37898 30.5494 8.03497 31.9551 8.03497Z",fill:"currentColor"}),h("path",{d:"M49.3786 13.1431V13.9948H42.9984V12.2996H47.2305C47.1348 11.6825 46.9113 11.1043 46.5119 10.682C45.9371 10.0727 45.0503 9.85409 44.1723 9.85409C43.2943 9.85409 42.4076 10.0727 41.8328 10.682C41.258 11.2913 41.05 12.2213 41.05 13.1435C41.05 14.0658 41.2575 15.003 41.8328 15.6046C42.4076 16.2061 43.2939 16.433 44.1723 16.433C45.0508 16.433 45.9371 16.2143 46.5119 15.6046C46.5916 15.5186 46.6635 15.4248 46.7354 15.331H49.0992C48.8918 16.0657 48.5643 16.7299 48.0691 17.2454C47.111 18.2531 45.6339 18.6205 44.1723 18.6205C42.7108 18.6205 41.2337 18.2609 40.2755 17.2454C39.3174 16.2299 38.9661 14.6828 38.9661 13.1435C38.9661 11.6043 39.3096 10.0494 40.2755 9.04168C41.242 8.03396 42.7108 7.66663 44.1723 7.66663C45.6339 7.66663 47.111 8.02618 48.0691 9.04168C49.0351 10.0572 49.3786 11.6043 49.3786 13.1435V13.1431Z",fill:"currentColor"}),h("path",{d:"M61.4045 13.1431V13.9948H55.0243V12.2996H59.2564C59.1602 11.6825 58.9372 11.1043 58.5378 10.682C57.963 10.0727 57.0762 9.85409 56.1982 9.85409C55.3202 9.85409 54.4335 10.0727 53.8587 10.682C53.2839 11.2913 53.0759 12.2213 53.0759 13.1435C53.0759 14.0658 53.2834 15.003 53.8587 15.6046C54.4335 16.2061 55.3202 16.433 56.1982 16.433C57.0762 16.433 57.963 16.2143 58.5378 15.6046C58.6179 15.5186 58.6894 15.4248 58.7608 15.331H61.1251C60.9171 16.0657 60.5897 16.7299 60.0945 17.2454C59.1364 18.2531 57.6593 18.6205 56.1982 18.6205C54.7372 18.6205 53.2596 18.2609 52.3014 17.2454C51.3432 16.2299 50.9919 14.6828 50.9919 13.1435C50.9919 11.6043 51.3355 10.0494 52.3014 9.04168C53.2678 8.03396 54.7367 7.66663 56.1982 7.66663C57.6598 7.66663 59.1364 8.02618 60.0945 9.04168C61.061 10.0572 61.4045 11.6043 61.4045 13.1435V13.1431Z",fill:"currentColor"}),h("path",{d:"M80.242 18.6214C81.7035 18.6214 83.1801 18.4105 84.1383 17.809C85.0965 17.2075 85.4482 16.2931 85.4482 15.3869C85.4482 14.4807 85.1042 13.5585 84.1383 12.9647C83.1801 12.371 81.703 12.1518 80.242 12.1518C79.6186 12.1518 79.0438 12.0658 78.6366 11.8394C78.2294 11.6047 78.0778 11.2534 78.0778 10.9017C78.0778 10.5499 78.2216 10.1908 78.6366 9.9639C79.0438 9.72921 79.6749 9.65147 80.2973 9.65147C80.9198 9.65147 81.5509 9.73747 81.9591 9.9639C82.3663 10.1986 82.5179 10.5499 82.5179 10.9017H84.9531C84.9531 9.99499 84.6421 9.07327 83.7719 8.47951C82.9017 7.88576 81.5679 7.66663 80.2424 7.66663C78.9169 7.66663 77.5837 7.8775 76.713 8.47951C75.8427 9.08104 75.5308 9.99499 75.5308 10.9017C75.5308 11.8083 75.8423 12.73 76.713 13.3238C77.5832 13.9176 78.9165 14.1367 80.2424 14.1367C80.929 14.1367 81.688 14.2227 82.1428 14.4491C82.5985 14.676 82.7579 15.0351 82.7579 15.3869C82.7579 15.7387 82.5985 16.0977 82.1428 16.3246C81.688 16.5511 80.9931 16.6371 80.3066 16.6371C79.62 16.6371 78.9169 16.5511 78.4694 16.3246C78.0224 16.0982 77.8543 15.7387 77.8543 15.3869H75.0435C75.0435 16.2935 75.3865 17.2153 76.3534 17.809C77.3194 18.4028 78.7809 18.6214 80.2424 18.6214H80.242Z",fill:"currentColor"}),h("path",{d:"M97.4733 13.1431V13.9948H91.0932V12.2996H95.3252C95.23 11.6825 95.006 11.1043 94.6071 10.682C94.0313 10.0727 93.1456 9.85409 92.2666 9.85409C91.3876 9.85409 90.5018 10.0727 89.927 10.682C89.3522 11.2913 89.1452 12.2213 89.1452 13.1435C89.1452 14.0658 89.3522 15.003 89.927 15.6046C90.5018 16.2061 91.3886 16.433 92.2666 16.433C93.1446 16.433 94.0313 16.2143 94.6071 15.6046C94.6863 15.5186 94.7587 15.4248 94.8301 15.331H97.1935C96.9855 16.0657 96.6585 16.7299 96.1639 17.2454C95.2057 18.2531 93.7281 18.6205 92.2666 18.6205C90.805 18.6205 89.3284 18.2609 88.3703 17.2454C87.4121 16.2299 87.0613 14.6828 87.0613 13.1435C87.0613 11.6043 87.4043 10.0494 88.3703 9.04168C89.3367 8.03396 90.806 7.66663 92.2666 7.66663C93.7272 7.66663 95.2057 8.02618 96.1639 9.04168C97.1298 10.0572 97.4729 11.6043 97.4729 13.1435L97.4733 13.1431Z",fill:"currentColor"}),h("path",{d:"M109.499 13.1431V13.9948H103.119V12.2996H107.351C107.256 11.6825 107.032 11.1043 106.632 10.682C106.057 10.0727 105.172 9.85409 104.293 9.85409C103.414 9.85409 102.528 10.0727 101.953 10.682C101.378 11.2913 101.17 12.2213 101.17 13.1435C101.17 14.0658 101.378 15.003 101.953 15.6046C102.528 16.2061 103.415 16.433 104.293 16.433C105.171 16.433 106.057 16.2143 106.632 15.6046C106.712 15.5186 106.784 15.4248 106.856 15.331H109.22C109.012 16.0657 108.685 16.7299 108.19 17.2454C107.231 18.2531 105.754 18.6205 104.293 18.6205C102.831 18.6205 101.355 18.2609 100.396 17.2454C99.4382 16.2299 99.0864 14.6828 99.0864 13.1435C99.0864 11.6043 99.4295 10.0494 100.396 9.04168C101.362 8.03396 102.832 7.66663 104.293 7.66663C105.754 7.66663 107.231 8.02618 108.19 9.04168C109.156 10.0572 109.499 11.6043 109.499 13.1435V13.1431Z",fill:"currentColor"}),h("path",{d:"M113.5 4.62817H111.104V18.6217H113.5V4.62817Z",fill:"currentColor"}),h("path",{d:"M117.589 12.8154L121.517 18.6208H118.554L114.625 12.8154L118.554 8.15088H121.517L117.589 12.8154Z",fill:"currentColor"}),h("g",{clipPath:"url(#dsh-wordmark-whale-clip)"},h("path",{d:"M23.0584 4.95203C22.8129 4.83203 22.7074 5.06103 22.5639 5.17704C22.5149 5.21454 22.4734 5.26354 22.4319 5.30854C22.0734 5.69155 21.6543 5.94306 21.1073 5.91306C20.3073 5.86806 19.6243 6.11957 19.0203 6.73158C18.8918 5.97706 18.4652 5.52655 17.8162 5.23754C17.4767 5.08753 17.1332 4.93703 16.8952 4.61052C16.7292 4.37801 16.6837 4.11901 16.6007 3.8635C16.5477 3.70949 16.4952 3.55199 16.3177 3.52549C16.1252 3.49549 16.0497 3.65699 15.9742 3.792C15.6722 4.34401 15.5552 4.95203 15.5667 5.56805C15.5932 6.95359 16.1782 8.05712 17.3407 8.84215C17.4727 8.93215 17.5067 9.02215 17.4652 9.15366C17.3857 9.42416 17.2917 9.68667 17.2087 9.95718C17.1557 10.1297 17.0767 10.1677 16.8917 10.0922C16.2537 9.82568 15.7027 9.43117 15.2156 8.95465C14.3891 8.15513 13.6416 7.2726 12.7096 6.58158C12.4906 6.42007 12.2716 6.27007 12.045 6.12707C11.094 5.20354 12.1696 4.44502 12.4186 4.35501C12.6791 4.26101 12.5091 3.938 11.6675 3.942C10.826 3.9455 10.056 4.22751 9.07446 4.60302C8.93096 4.65952 8.77995 4.70052 8.62545 4.73452C7.73492 4.56552 6.80989 4.52802 5.84386 4.63702C4.02481 4.83953 2.57177 5.69955 1.50373 7.1676C0.220694 8.93215 -0.0813148 10.9372 0.288196 13.0283C0.676708 15.2323 1.80174 17.0569 3.53029 18.4834C5.32285 19.9625 7.38741 20.6875 9.74298 20.5485C11.1735 20.466 12.7661 20.2745 14.5626 18.7539C15.0156 18.9795 15.4912 19.0695 16.2797 19.137C16.8872 19.1935 17.4722 19.107 17.9252 19.013C18.6347 18.8629 18.5857 18.2059 18.3292 18.0854C16.2497 17.1169 16.7062 17.5109 16.2912 17.1919C17.3477 15.9419 18.9618 13.7198 19.4598 10.6942C19.5088 10.3602 19.5713 9.88968 19.5638 9.61917C19.5598 9.45417 19.5978 9.39016 19.7863 9.37116C20.3073 9.31116 20.8128 9.16866 21.2773 8.91315C22.6249 8.17713 23.1684 6.96809 23.2964 5.51905C23.3154 5.29754 23.2924 5.06853 23.0584 4.95203ZM11.3165 17.9954C9.30097 16.4109 8.32344 15.8894 7.91992 15.9119C7.54241 15.9344 7.61042 16.3664 7.69342 16.6479C7.78042 16.9259 7.89342 17.1174 8.05193 17.3614C8.16143 17.5229 8.23694 17.7629 7.94243 17.9434C7.29341 18.3449 6.16487 17.8084 6.11187 17.7819C4.79833 17.0084 3.7003 15.9874 2.92628 14.5908C2.17875 13.2468 1.74474 11.8047 1.67324 10.2657C1.65424 9.89418 1.76374 9.76267 2.13375 9.69517C2.62077 9.60517 3.12278 9.58617 3.6093 9.65767C5.66636 9.95818 7.41741 10.8777 8.88545 12.3348C9.72348 13.1643 10.3575 14.1558 11.0105 15.1243C11.705 16.1529 12.4521 17.1329 13.4036 17.9364C13.7396 18.2179 14.0076 18.4319 14.2641 18.5899C13.4906 18.6764 12.1996 18.6949 11.3165 17.9964V17.9954ZM12.2826 11.7817C12.2826 11.6167 12.4146 11.4852 12.5806 11.4852C12.6181 11.4852 12.6521 11.4927 12.6826 11.5037C12.7241 11.5187 12.7621 11.5412 12.7921 11.5752C12.8451 11.6277 12.8751 11.7027 12.8751 11.7817C12.8751 11.9467 12.7431 12.0782 12.5771 12.0782C12.4111 12.0782 12.2826 11.9467 12.2826 11.7817ZM15.2831 13.3208C15.0906 13.3998 14.8981 13.4673 14.7131 13.4748C14.4261 13.4898 14.1131 13.3733 13.9431 13.2308C13.6791 13.0093 13.4901 12.8853 13.4111 12.4988C13.3771 12.3338 13.3961 12.0782 13.4261 11.9317C13.4941 11.6162 13.4186 11.4137 13.1961 11.2297C13.0151 11.0797 12.7846 11.0382 12.5316 11.0382C12.4371 11.0382 12.3506 10.9967 12.2861 10.9632C12.1806 10.9107 12.0936 10.7792 12.1766 10.6177C12.2031 10.5652 12.3316 10.4377 12.3616 10.4152C12.7051 10.2197 13.1011 10.2837 13.4676 10.4302C13.8071 10.5692 14.0641 10.8242 14.4336 11.1847C14.8111 11.6202 14.8791 11.7402 15.0941 12.0672C15.2641 12.3228 15.4186 12.5853 15.5247 12.8858C15.5887 13.0733 15.5057 13.2268 15.2831 13.3208Z",fill:"currentColor"})),h("rect",{x:"129.348",y:"5.5",width:"52",height:"14",rx:"2",fill:"currentColor"}),h("g",{clipPath:"url(#dsh-wordmark-badge-clip)"},h("path",{d:"M132.848 8.93205H134.08V16.137H132.848V8.93205ZM136.5 8.93205H137.732V16.137H136.5V8.93205ZM133.365 13.024V11.99H137.193V13.024H133.365Z",fill:"var(--dsw-alias-label-primary-inverted)"}),h("path",{d:"M140.397 14.432L140.672 13.453H143.202L143.532 14.432H140.397ZM140.287 16.137H139.055L141.277 8.93205H142.201L142.146 9.74605L140.947 13.915H140.969L140.287 16.137ZM145.039 16.137H143.741L143.07 13.948L143.081 13.937L141.871 9.74605L141.926 8.93205H142.817L145.039 16.137Z",fill:"var(--dsw-alias-label-primary-inverted)"}),h("path",{d:"M146.846 8.93205H149.068C149.852 8.93205 150.443 9.11538 150.839 9.48205C151.235 9.84138 151.433 10.3327 151.433 10.956C151.433 11.22 151.396 11.4657 151.323 11.693C151.249 11.9204 151.125 12.1257 150.949 12.309C150.773 12.4924 150.531 12.65 150.223 12.782C149.922 12.9067 149.541 13.0057 149.079 13.079V13.321H146.846V12.639L148.023 12.485C148.631 12.4044 149.09 12.298 149.398 12.166C149.706 12.034 149.915 11.8764 150.025 11.693C150.135 11.5024 150.19 11.2934 150.19 11.066C150.19 10.6994 150.083 10.417 149.871 10.219C149.658 10.021 149.324 9.92205 148.87 9.92205H146.846V8.93205ZM146.395 8.93205H147.627V16.137H146.395V8.93205ZM151.917 16.093V16.137H150.366L149.024 14.322C148.87 14.1094 148.73 13.9407 148.606 13.816C148.481 13.684 148.345 13.5887 148.199 13.53C148.052 13.464 147.872 13.42 147.66 13.398C147.447 13.3687 147.176 13.3504 146.846 13.343V13.145H149.079C149.233 13.211 149.368 13.2844 149.486 13.365C149.61 13.4457 149.735 13.5447 149.86 13.662C149.992 13.7794 150.138 13.937 150.3 14.135L151.917 16.093Z",fill:"var(--dsw-alias-label-primary-inverted)"}),h("path",{d:"M153.58 9.57005L153.591 8.93205H154.46L157.584 15.51V16.137H156.704L153.58 9.57005ZM158.024 16.137H156.968L156.88 8.93205H158.024V16.137ZM154.24 16.137H153.096V8.93205H154.152L154.24 16.137Z",fill:"var(--dsw-alias-label-primary-inverted)"}),h("path",{d:"M159.963 8.93205H161.206V16.137H159.963V8.93205ZM160.095 9.96605V8.93205H164.858V9.96605H160.095ZM160.095 16.137V15.103H164.902V16.137H160.095ZM160.095 13.013V11.99H164.374V13.013H160.095Z",fill:"var(--dsw-alias-label-primary-inverted)"}),h("path",{d:"M169.052 15.257C169.543 15.257 169.895 15.1654 170.108 14.982C170.328 14.7987 170.438 14.5457 170.438 14.223C170.438 14.047 170.405 13.8967 170.339 13.772C170.273 13.6474 170.152 13.5337 169.976 13.431C169.807 13.321 169.558 13.2147 169.228 13.112L168.491 12.881C167.846 12.6757 167.38 12.4044 167.094 12.067C166.808 11.7297 166.665 11.3007 166.665 10.78C166.665 10.428 166.76 10.1017 166.951 9.80105C167.142 9.50038 167.428 9.25838 167.809 9.07505C168.19 8.89172 168.663 8.80005 169.228 8.80005C169.631 8.80005 169.998 8.82938 170.328 8.88805C170.665 8.93938 171.039 9.01638 171.45 9.11905L171.274 10.175C170.834 10.0504 170.442 9.96238 170.097 9.91105C169.76 9.85238 169.463 9.82305 169.206 9.82305C168.737 9.82305 168.403 9.90738 168.205 10.076C168.007 10.2374 167.908 10.439 167.908 10.681C167.908 10.857 167.941 11.0147 168.007 11.154C168.073 11.286 168.19 11.407 168.359 11.517C168.535 11.627 168.784 11.7334 169.107 11.836L169.866 12.078C170.526 12.276 170.995 12.5327 171.274 12.848C171.553 13.156 171.692 13.585 171.692 14.135C171.692 14.5604 171.589 14.9344 171.384 15.257C171.179 15.5797 170.878 15.8327 170.482 16.016C170.093 16.1994 169.609 16.291 169.03 16.291C168.627 16.291 168.212 16.247 167.787 16.159C167.362 16.071 166.9 15.9427 166.401 15.774L166.665 14.718C167.156 14.894 167.6 15.0297 167.996 15.125C168.399 15.213 168.751 15.257 169.052 15.257Z",fill:"var(--dsw-alias-label-primary-inverted)"}),h("path",{d:"M175.809 15.257C176.3 15.257 176.652 15.1654 176.865 14.982C177.085 14.7987 177.195 14.5457 177.195 14.223C177.195 14.047 177.162 13.8967 177.096 13.772C177.03 13.6474 176.909 13.5337 176.733 13.431C176.564 13.321 176.315 13.2147 175.985 13.112L175.248 12.881C174.603 12.6757 174.137 12.4044 173.851 12.067C173.565 11.7297 173.422 11.3007 173.422 10.78C173.422 10.428 173.517 10.1017 173.708 9.80105C173.899 9.50038 174.185 9.25838 174.566 9.07505C174.947 8.89172 175.42 8.80005 175.985 8.80005C176.388 8.80005 176.755 8.82938 177.085 8.88805C177.422 8.93938 177.796 9.01638 178.207 9.11905L178.031 10.175C177.591 10.0504 177.199 9.96238 176.854 9.91105C176.517 9.85238 176.22 9.82305 175.963 9.82305C175.494 9.82305 175.16 9.90738 174.962 10.076C174.764 10.2374 174.665 10.439 174.665 10.681C174.665 10.857 174.698 11.0147 174.764 11.154C174.83 11.286 174.947 11.407 175.116 11.517C175.292 11.627 175.541 11.7334 175.864 11.836L176.623 12.078C177.283 12.276 177.752 12.5327 178.031 12.848C178.31 13.156 178.449 13.585 178.449 14.135C178.449 14.5604 178.346 14.9344 178.141 15.257C177.936 15.5797 177.635 15.8327 177.239 16.016C176.85 16.1994 176.366 16.291 175.787 16.291C175.384 16.291 174.969 16.247 174.544 16.159C174.119 16.071 173.657 15.9427 173.158 15.774L173.422 14.718C173.913 14.894 174.357 15.0297 174.753 15.125C175.156 15.213 175.508 15.257 175.809 15.257Z",fill:"var(--dsw-alias-label-primary-inverted)"})),h("defs",null,h("clipPath",{id:"dsh-wordmark-whale-clip"},h("rect",{width:"23.16",height:"17.0435",fill:"white",transform:"translate(0.141602 3.52185)"})),h("clipPath",{id:"dsh-wordmark-badge-clip"},h("rect",{width:"46",height:"14",fill:"white",transform:"translate(132.348 5.5)"}))))}const BrandWordmark = t;
			return BrandWordmark;
		})();

		function ShortcutKeys({ keys, variant = "plain", className }) {
			const classes = ["dshRcShortcutKeys", variant === "tooltip" ? "dshRcShortcutKeysTooltip" : "", className || ""].filter(Boolean).join(" ");
			return h("span", { className: classes }, keys.map((key, index) => h("kbd", {
				key: index,
				className: key === "+" ? "dshRcShortcutSep" : "dshRcShortcutKey"
			}, key)));
		}

		function CompatTooltip({ label, shortcutKeys, side = "right", delayMs = 0, disabled = false, maxWidth, children }) {
			let resolved = label;
			if (Array.isArray(shortcutKeys) && shortcutKeys.length > 0) {
				resolved = () => {
					const text = typeof label === "function" ? label() : label;
					return h(React.Fragment, null, text, " ", h(ShortcutKeys, { keys: shortcutKeys, variant: "tooltip" }));
				};
			}
			const props = { label: resolved, side, delayMs, disabled, children };
			if (maxWidth !== undefined) props.maxWidth = maxWidth;
			return h(basePrimitives.Tooltip, props);
		}

		function CompatToast(props) {
			const rest = Object.assign({}, props);
			delete rest.tone;
			return h(basePrimitives.Toast, rest);
		}

		function CompatMenu({ open, anchor, children, onClose, className, listClassName, portal = false, autoFocus = false }) {
			const anchorRef = useRef(null);
			const listRef = useRef(null);
			const [pos, setPos] = useState(null);
			useLayoutEffect(() => {
				if (!open) { setPos(null); return; }
				const update = () => {
					const node = anchorRef.current;
					if (node === null) return;
					const rect = node.getBoundingClientRect();
					setPos({ left: rect.left, top: rect.bottom + 4 });
				};
				update();
				window.addEventListener("resize", update);
				window.addEventListener("scroll", update, true);
				return () => {
					window.removeEventListener("resize", update);
					window.removeEventListener("scroll", update, true);
				};
			}, [open]);
			useEffect(() => {
				if (!open) return;
				const onPointerDown = (event) => {
					const target = event.target;
					if (anchorRef.current !== null && anchorRef.current.contains(target)) return;
					if (listRef.current !== null && listRef.current.contains(target)) return;
					if (typeof onClose === "function") onClose();
				};
				const onKeyDown = (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					event.stopPropagation();
					if (typeof onClose === "function") onClose();
				};
				document.addEventListener("pointerdown", onPointerDown, true);
				document.addEventListener("keydown", onKeyDown, true);
				return () => {
					document.removeEventListener("pointerdown", onPointerDown, true);
					document.removeEventListener("keydown", onKeyDown, true);
				};
			}, [open, onClose]);
			useEffect(() => {
				if (!open || !autoFocus) return;
				const list = listRef.current;
				if (list === null) return;
				const first = list.querySelector("button:not(:disabled)");
				if (first !== null) first.focus();
			}, [open, autoFocus]);
			const anchorNode = h("span", { ref: anchorRef, className, style: { display: "inline-flex" } }, anchor);
			if (!open) return anchorNode;
			const list = h("div", {
				ref: listRef,
				role: "menu",
				className: "dshRcMenuList" + (listClassName ? " " + listClassName : ""),
				style: pos === null ? { visibility: "hidden" } : { left: pos.left, top: pos.top }
			}, children);
			const portalNode = portal && typeof document !== "undefined" ? ReactDOM.createPortal(list, document.body) : list;
			return h(React.Fragment, null, anchorNode, portalNode);
		}

		function isDarwinDesktop() {
			return document.documentElement.dataset.platform === "darwin";
		}
		function focusWithoutRing(element, options) {
			const release = () => {
				element.removeAttribute("data-dsh-automatic-focus");
			};
			element.setAttribute("data-dsh-automatic-focus", "");
			element.focus(options);
			element.addEventListener("blur", release, { once: true });
			if (typeof element.matches === "function" && !element.matches(":focus")) release();
		}
		function observeComposition(doc) {
			let composing = false;
			let ended = false;
			const start = () => { composing = true; };
			const end = () => { composing = false; ended = true; };
			const release = () => { ended = false; };
			const blur = () => { composing = false; ended = false; };
			doc.addEventListener("compositionstart", start, true);
			doc.addEventListener("compositionend", end, true);
			doc.addEventListener("keyup", release, true);
			if (doc.defaultView) doc.defaultView.addEventListener("blur", blur);
			return {
				guards: (event) => {
					const guarded = composing || ended || event.isComposing || event.keyCode === 229;
					ended = false;
					return guarded;
				},
				dispose: () => {
					doc.removeEventListener("compositionstart", start, true);
					doc.removeEventListener("compositionend", end, true);
					doc.removeEventListener("keyup", release, true);
					if (doc.defaultView) doc.defaultView.removeEventListener("blur", blur);
				}
			};
		}
		const modalLayers = new WeakMap();
		function isBehindModal(anchor) {
			if (anchor === null || anchor === undefined) return false;
			const stack = modalLayers.get(anchor.ownerDocument);
			if (!stack || stack.length === 0) return false;
			const top = stack[stack.length - 1];
			return !top.element.contains(anchor);
		}
		function useModalLayer(dialog, open, onClose) {
			const close = useRef(onClose);
			const pendingRestore = useRef(undefined);
			close.current = onClose;
			useLayoutEffect(() => {
				const target = pendingRestore.current;
				pendingRestore.current = undefined;
				const element = dialog.current;
				if (!open && element && element.contains(element.ownerDocument.activeElement)
					&& target && target.isConnected) {
					focusWithoutRing(target, { preventScroll: true });
				}
				if (!open || element === null || element === undefined) return;
				const doc = element.ownerDocument;
				const composition = observeComposition(doc);
				const previous = doc.activeElement;
				const stack = modalLayers.get(doc) || [];
				modalLayers.set(doc, stack);
				const layer = { element, close: () => { close.current(); } };
				stack.push(layer);
				const focusable = "button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex=\"0\"]";
				const initial = element.querySelector("[data-modal-autofocus]") || element.querySelector(focusable) || element;
				if (!element.contains(doc.activeElement)) focusWithoutRing(initial);
				const keydown = (event) => {
					const composing = composition.guards(event);
					if (stack[stack.length - 1] !== layer || event.defaultPrevented || composing
						|| event.ctrlKey || event.altKey || event.metaKey) return;
					if (event.key === "Escape" && !event.shiftKey) {
						event.preventDefault();
						if (!event.repeat) close.current();
					}
					if (event.key !== "Tab") return;
					const items = Array.from(element.querySelectorAll(focusable)).filter((item) => !item.closest("[inert], [hidden]"));
					const first = items[0] || element;
					const last = items[items.length - 1] || element;
					const atEdge = event.shiftKey ? doc.activeElement === first : doc.activeElement === last;
					if (doc.activeElement === element || !element.contains(doc.activeElement) || atEdge) {
						event.preventDefault();
						(event.shiftKey ? last : first).focus();
					}
				};
				doc.addEventListener("keydown", keydown);
				return () => {
					composition.dispose();
					const wasTop = stack[stack.length - 1] === layer;
					stack.splice(stack.indexOf(layer), 1);
					doc.removeEventListener("keydown", keydown);
					if (stack.length === 0) modalLayers.delete(doc);
					if (wasTop) {
						const nextTarget = previous instanceof HTMLElement && previous.isConnected ? previous : (stack.length > 0 ? stack[stack.length - 1].element : undefined);
						if (nextTarget !== undefined) {
							pendingRestore.current = nextTarget;
							focusWithoutRing(nextTarget);
						}
					}
				};
			}, [dialog, open]);
		}

		const overrides = Object.assign({}, RcIcons, {
			BrandWordmark: RcBrandWordmark,
			Tooltip: CompatTooltip,
			Toast: CompatToast,
			Menu: CompatMenu,
			ShortcutKeys,
			focusWithoutRing,
			isDarwinDesktop,
			isBehindModal,
			useModalLayer
		});
		// basePrimitives may be a frozen/module-namespace object with non-configurable,
		// non-writable data properties: a Proxy returning overrides would violate the
		// Proxy get invariant. Copy own properties into a plain mutable object first.
		const rcPrimitives = {};
		for (const key of Reflect.ownKeys(basePrimitives)) {
			try { rcPrimitives[key] = basePrimitives[key]; } catch (_) { /* ignore unreadable */ }
		}
		Object.assign(rcPrimitives, overrides);
		const rcStore = { createSnapshotStore: runtime.createSnapshotStore, shallowEqual: runtime.shallowEqual };
		const rcSlots = { resolveSlotLabel: baseSlots.resolveSlotLabel };
		const rcRequire = (id) => {
			if (id === "react/jsx-runtime" || id === "react") return platformRequire(id);
			if (id === "@deepseek-ai/dsh-client-store") return rcStore;
			if (id === "@deepseek-ai/dsh-client-ui-slots/client") return rcSlots;
			if (id === "@deepseek-ai/dsh-client-ui-primitives/client") return rcPrimitives;
			throw new Error("ui-sidebar: unexpected require(" + JSON.stringify(id) + ")");
		};

		const innerFactory = (require) => {var module={exports:{}};var exports=module.exports;Object.defineProperty(exports,Symbol.toStringTag,{value:`Module`});let _deepseek_ai_dsh_client_store=require("@deepseek-ai/dsh-client-store");let _deepseek_ai_dsh_client_ui_slots_client=require("@deepseek-ai/dsh-client-ui-slots/client");let react_jsx_runtime=require("react/jsx-runtime");let _deepseek_ai_dsh_client_ui_primitives_client=require("@deepseek-ai/dsh-client-ui-primitives/client");let react=require("react");const FIXED_PANEL_ID=`plugins`;const NO_PANELS=[];function createPanelPins(){const store=(0,_deepseek_ai_dsh_client_store.createSnapshotStore)({unpinned:NO_PANELS});return{unpinned:{getSnapshot:()=>store.getSnapshot().unpinned,subscribe:listener=>store.subscribe(listener)},setPinned:(id,pinned)=>{const current=store.getSnapshot().unpinned;if(id===`plugins`||pinned!==current.includes(id))return;store.set({unpinned:pinned?current.filter(entry=>entry!==id):[...current,id]})}}}var HeaderLeadingControls_module_css_default={"controls":`IW6AQa_controls`,"iconButton":`IW6AQa_iconButton`};function HeaderLeadingControls({toggleSidebar,startSession,trackEntryClick,useRemoteAccess,useShortcuts,t}){const canStartSession=useRemoteAccess(`session/create`);const desktop=document.documentElement.hasAttribute(`data-platform`);const shortcut=useShortcuts(rows=>rows.find(row=>row.id===`sidebar.left.toggle`));const newShortcut=useShortcuts(rows=>rows.find(row=>row.id===`session.new`));return(0,react_jsx_runtime.jsxs)(`div`,{className:HeaderLeadingControls_module_css_default.controls,children:[(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label:t(`toggle.open`),shortcutKeys:shortcut?.keys,delayMs:500,children:(0,react_jsx_runtime.jsx)(`button`,{"data-sidebar-opener":true,type:`button`,className:HeaderLeadingControls_module_css_default.iconButton,"aria-label":t(`toggle.open`),"aria-keyshortcuts":shortcut?.aria,onClick:()=>{toggleSidebar()},children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconPanelLeftOutlineRegular,{size:16})})}),desktop&&canStartSession&&(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label:t(`session.new.label`),shortcutKeys:newShortcut?.keys,delayMs:500,children:(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:HeaderLeadingControls_module_css_default.iconButton,"aria-label":t(`session.new.label`),"aria-keyshortcuts":newShortcut?.aria,onClick:()=>{trackEntryClick({menu_name:`new_session`,position:`titlebar`});startSession()},children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconNewChatOutlineRegular,{size:16})})})]})}function r(e){var t,f,n=``;if(`string`==typeof e||`number`==typeof e)n+=e;else if(`object`==typeof e)if(Array.isArray(e)){var o=e.length;for(t=0;t<o;t++)e[t]&&(f=r(e[t]))&&(n&&(n+=` `),n+=f)}else for(f in e)e[f]&&(n&&(n+=` `),n+=f);return n}function clsx(){for(var e,t,f=0,n=``,o=arguments.length;f<o;f++)(e=arguments[f])&&(t=r(e))&&(n&&(n+=` `),n+=t);return n}const GESTURE_GAP_MS=100;const DRAG_EDGE_PX=48;const DRAG_MAX_SPEED_PX_PER_MS=1;const DRAG_STALE_MS=600;const DRAG_MAX_STEP_MS=50;function verticalWheelPixels(event,page){if(event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY))return void 0;if(event.deltaMode===WheelEvent.DOM_DELTA_LINE)return event.deltaY*16;if(event.deltaMode===WheelEvent.DOM_DELTA_PAGE)return event.deltaY*page;return event.deltaY}function scrollClamped(element,delta){const before=element.scrollTop;element.scrollTop=before+delta;return element.scrollTop-before}function scrollSplit(viewport,scroller,delta){if(scroller===null){scrollClamped(viewport,delta);return}if(delta>0){const rest=delta-scrollClamped(viewport,delta);if(rest>0)scrollClamped(scroller,rest);return}const rest=delta-scrollClamped(scroller,delta);if(rest<0)scrollClamped(viewport,rest)}function dragVelocity(viewport,scroller,y){const outer=viewport.getBoundingClientRect();const inner=scroller?.getBoundingClientRect()??outer;const top=Math.max(outer.top,inner.top);const bottom=Math.min(outer.bottom,inner.bottom);const band=Math.min(DRAG_EDGE_PX,(bottom-top)/2);if(band<=0)return 0;const speed=depth=>DRAG_MAX_SPEED_PX_PER_MS*Math.min(1,depth/band);if(y<top+band)return-speed(top+band-y);if(y>bottom-band)return speed(y-(bottom-band));return 0}function atEnd(viewport){return viewport.scrollHeight-viewport.clientHeight-viewport.scrollTop<1}function createScrollHandoff(){let scroller=null;let pointerInside=false;let releaseViewport;let lastSplit=Number.NEGATIVE_INFINITY;const handle=(viewport,event)=>{if(scroller===null||event.defaultPrevented)return;const delta=verticalWheelPixels(event,viewport.clientHeight);if(delta===void 0||delta===0)return;if(!(event.cancelable&&event.timeStamp-lastSplit<GESTURE_GAP_MS)){const native=atEnd(viewport)&&scroller.contains(event.target);if(native&&(delta>0||scroller.scrollTop+delta>=0))return;if(!event.cancelable){if(native)scrollClamped(viewport,delta+scroller.scrollTop);return}}event.preventDefault();lastSplit=event.timeStamp;scrollSplit(viewport,scroller,delta)};let drag;let frame;let lastFrame=0;const stopDrag=()=>{drag=void 0;if(frame!==void 0)cancelAnimationFrame(frame);frame=void 0};const step=(viewport,now)=>{frame=void 0;if(drag===void 0||now-drag.at>DRAG_STALE_MS){drag=void 0;return}const velocity=dragVelocity(viewport,scroller,drag.y);if(velocity===0)return;scrollSplit(viewport,scroller,velocity*Math.min(Math.max(now-lastFrame,0),DRAG_MAX_STEP_MS));lastFrame=now;frame=requestAnimationFrame(time=>{step(viewport,time)})};const dragOver=(viewport,event)=>{drag={y:event.clientY,at:performance.now()};if(frame!==void 0||dragVelocity(viewport,scroller,event.clientY)===0)return;lastFrame=drag.at;frame=requestAnimationFrame(time=>{step(viewport,time)})};const sectionScroller={bindScrollerRef:element=>{scroller?.removeAttribute(`data-sidebar-scrollbar-quiet`);scroller=element;scroller?.toggleAttribute(`data-sidebar-scrollbar-quiet`,!pointerInside)}};return{setPointerInside(inside){if(pointerInside===inside)return;pointerInside=inside;scroller?.toggleAttribute(`data-sidebar-scrollbar-quiet`,!inside)},bindViewportRef:element=>{releaseViewport?.();releaseViewport=void 0;if(element===null)return;const onWheel=event=>{handle(element,event)};const onDragOver=event=>{dragOver(element,event)};const onDragLeave=event=>{if(!element.contains(event.relatedTarget))stopDrag()};element.addEventListener(`wheel`,onWheel,{passive:false});element.addEventListener(`dragover`,onDragOver,true);element.addEventListener(`dragleave`,onDragLeave,true);element.addEventListener(`drop`,stopDrag,true);element.addEventListener(`dragend`,stopDrag,true);releaseViewport=()=>{stopDrag();element.removeEventListener(`wheel`,onWheel);element.removeEventListener(`dragover`,onDragOver,true);element.removeEventListener(`dragleave`,onDragLeave,true);element.removeEventListener(`drop`,stopDrag,true);element.removeEventListener(`dragend`,stopDrag,true)}},useSectionScroller:()=>sectionScroller}}var SidebarRoot_module_css_default={"brand":`hHd-Xa_brand`,"brandIdentity":`hHd-Xa_brandIdentity`,"brandMark":`hHd-Xa_brandMark`,"brandName":`hHd-Xa_brandName`,"buildVersion":`hHd-Xa_buildVersion`,"collapsed":`hHd-Xa_collapsed`,"copyVersion":`hHd-Xa_copyVersion`,"fading":`hHd-Xa_fading`,"fallbackBrandName":`hHd-Xa_fallbackBrandName`,"footArea":`hHd-Xa_footArea`,"footerActions":`hHd-Xa_footerActions`,"iconButton":`hHd-Xa_iconButton`,"localBuildBrand":`hHd-Xa_localBuildBrand`,"localBuildTitle":`hHd-Xa_localBuildTitle`,"logoRow":`hHd-Xa_logoRow`,"moreAnchor":`hHd-Xa_moreAnchor`,"moreMenu":`hHd-Xa_moreMenu`,"newSession":`hHd-Xa_newSession`,"newSessionContent":`hHd-Xa_newSessionContent`,"newSessionLabel":`hHd-Xa_newSessionLabel`,"newSessionLabelMask":`hHd-Xa_newSessionLabelMask`,"newSessionRow":`hHd-Xa_newSessionRow`,"newSessionShortcut":`hHd-Xa_newSessionShortcut`,"panelEntry":`hHd-Xa_panelEntry`,"panelEntryActive":`hHd-Xa_panelEntryActive`,"panelEntryWide":`hHd-Xa_panelEntryWide`,"panelGlyph":`hHd-Xa_panelGlyph`,"panelIcon":`hHd-Xa_panelIcon`,"panelList":`hHd-Xa_panelList`,"panelRow":`hHd-Xa_panelRow`,"panelTitle":`hHd-Xa_panelTitle`,"panelTrailing":`hHd-Xa_panelTrailing`,"panelUnpin":`hHd-Xa_panelUnpin`,"rail-fade-in":`hHd-Xa_rail-fade-in`,"rail-in":`hHd-Xa_rail-in`,"railIn":`hHd-Xa_railIn`,"railMark":`hHd-Xa_railMark`,"regionArea":`hHd-Xa_regionArea`,"root":`hHd-Xa_root`,"scrollArea":`hHd-Xa_scrollArea`,"scrollFade":`hHd-Xa_scrollFade`,"scrollRegion":`hHd-Xa_scrollRegion`,"settingsArea":`hHd-Xa_settingsArea`,"toggle":`hHd-Xa_toggle`,"topStrip":`hHd-Xa_topStrip`,"wide":`hHd-Xa_wide`,"wide-in":`hHd-Xa_wide-in`};const COLLAPSE_SETTLE_MS=150;function localBuildVersion(){return`0.4.0-rc.1-ffc697b`+({}.DSH_CLIENT_GIT_DIRTY===`true`?`-dirty`:``)}function officialEntry(id){if(id===`plugins`)return`plugin`;return id===`schedules`?`cron`:void 0}function PanelRow({id,label,wide,unpinLabel,unpinTooltip,canUnpin,usePanelInfo,selectPanel,setPinned,trackEntryClick,renderFactorySlot}){const active=usePanelInfo(info=>info.activePanelId===id);const trailing=(0,react.useId)();return(0,react_jsx_runtime.jsxs)(`div`,{className:clsx(SidebarRoot_module_css_default.panelEntry,wide&&SidebarRoot_module_css_default.panelEntryWide,active&&SidebarRoot_module_css_default.panelEntryActive),children:[(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label,delayMs:500,disabled:wide,children:(0,react_jsx_runtime.jsxs)(`button`,{type:`button`,className:SidebarRoot_module_css_default.panelRow,"aria-label":label,"aria-describedby":trailing,"aria-current":active?`page`:void 0,onClick:()=>{const entry=officialEntry(id);if(entry!==void 0)trackEntryClick({menu_name:entry,position:`sidebar`});selectPanel(id)},children:[(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.panelGlyph,"aria-hidden":`true`,children:renderFactorySlot(`sidebar.panel.icon`,{id,size:wide?16:18,active})}),wide&&(0,react_jsx_runtime.jsx)(`span`,{className:clsx(SidebarRoot_module_css_default.panelTitle,SidebarRoot_module_css_default.wide),children:label}),(0,react_jsx_runtime.jsx)(`span`,{id:trailing,className:SidebarRoot_module_css_default.panelTrailing,children:renderFactorySlot(`sidebar.panel.trailing`,{id,wide,active})})]})}),wide&&canUnpin&&(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label:unpinTooltip,side:`bottom`,align:`end`,delayMs:500,portal:true,children:(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:SidebarRoot_module_css_default.panelUnpin,"aria-label":unpinLabel,onClick:event=>{(0,_deepseek_ai_dsh_client_ui_primitives_client.focusWithoutRing)(event.currentTarget.closest(`nav`).querySelector(`button[aria-haspopup="menu"]`));setPinned(id,false)},children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconPinFillRegular,{size:14})})})]})}function PanelMoreMenu({wide,label,entries,onOpen,onPinnedChange,trackEntryClick,renderSlot}){const[open,setOpen]=(0,react.useState)(false);const onDismiss=(0,react.useCallback)(()=>{setOpen(false)},[]);return(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Menu,{open,onClose:onDismiss,portal:true,autoFocus:true,className:SidebarRoot_module_css_default.moreAnchor,listClassName:SidebarRoot_module_css_default.moreMenu,anchor:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label,delayMs:500,disabled:wide,children:(0,react_jsx_runtime.jsxs)(`button`,{type:`button`,className:SidebarRoot_module_css_default.panelRow,"aria-label":label,"aria-haspopup":`menu`,"aria-expanded":open,onClick:()=>{trackEntryClick({menu_name:`more`,position:`sidebar`});setOpen(value=>!value)},children:[(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.panelGlyph,"aria-hidden":`true`,children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconAppsAddOutlineRegular,{size:wide?16:18})}),wide&&(0,react_jsx_runtime.jsx)(`span`,{className:clsx(SidebarRoot_module_css_default.panelTitle,SidebarRoot_module_css_default.wide),children:label})]})}),children:renderSlot(`sidebar.panellist.actions`,{entries,onOpen,onPinnedChange,onDismiss})})}function SidebarRoot({collapsed,width,drawer,animating,startSession,toggleSidebar,selectPanel,setPinned,trackEntryClick,useRemoteAccess,usePanels,useEntryPins,useEntryActions,useShortcuts,usePanelInfo,t,renderSlot,renderFactorySlot}){const panels=usePanels(snapshot=>snapshot);const unpinned=useEntryPins(ids=>ids);const activePanelId=usePanelInfo(info=>info.activePanelId);const hasEntryActions=useEntryActions(registered=>registered);const shortcut=useShortcuts(rows=>rows.find(row=>row.id===`sidebar.left.toggle`));const newShortcut=useShortcuts(rows=>rows.find(row=>row.id===`session.new`));const canStartSession=useRemoteAccess(`session/create`);const toggleLabel=collapsed?t(`toggle.open`):t(`toggle.collapse`);const[settled,setSettled]=(0,react.useState)(collapsed);(0,react.useEffect)(()=>{if(drawer||!collapsed){setSettled(collapsed);return}const timer=window.setTimeout(()=>{setSettled(true)},COLLAPSE_SETTLE_MS);return()=>{window.clearTimeout(timer)}},[collapsed,drawer]);const windowsTitlebar=document.documentElement.hasAttribute(`data-windows-titlebar`);const wide=drawer||(windowsTitlebar?!collapsed:!collapsed||!settled);const[scrollHandoff]=(0,react.useState)(createScrollHandoff);const sectionHookContext=(0,react.useMemo)(()=>({useSectionScroller:scrollHandoff.useSectionScroller}),[scrollHandoff]);const openNewSession=()=>{trackEntryClick({menu_name:`new_session`,position:windowsTitlebar&&collapsed?`titlebar`:`sidebar`});startSession()};const captionTooltipSide=windowsTitlebar?`bottom`:`right`;const lastWideWidth=(0,react.useRef)(width);if(drawer||!collapsed)lastWideWidth.current=width;const animateRail=(0,react.useRef)(!collapsed);if(drawer||!collapsed)animateRail.current=!collapsed;const column=(0,react.useRef)(null);const sidebarFocus=(0,react.useRef)(null);(0,_deepseek_ai_dsh_client_ui_primitives_client.useModalLayer)(column,drawer&&!collapsed,toggleSidebar);(0,react.useLayoutEffect)(()=>{if(!collapsed)return;const ownsMenuFocus=(sidebarFocus.current?.getAttribute(`aria-controls`)?.split(/\s+/)??[]).some(id=>document.getElementById(id)?.contains(document.activeElement));if(sidebarFocus.current!==document.activeElement&&!ownsMenuFocus)return;const opener=drawer?column.current?.ownerDocument.querySelector(`[data-sidebar-opener]`):column.current?.querySelector(`[data-sidebar-toggle]`);if(opener!=null&&!(0,_deepseek_ai_dsh_client_ui_primitives_client.isBehindModal)(opener))(0,_deepseek_ai_dsh_client_ui_primitives_client.focusWithoutRing)(opener,{preventScroll:true})},[drawer,collapsed]);const trackPointer=event=>{const rect=event.currentTarget.getBoundingClientRect();scrollHandoff.setPointerInside(event.clientX>=rect.left&&event.clientX<rect.right&&event.clientY>=rect.top&&event.clientY<rect.bottom)};const buildVersion=localBuildVersion();const[copiedToast,setCopiedToast]=(0,react.useState)(null);const clearCopiedToast=(0,react.useCallback)(()=>{setCopiedToast(null)},[]);const openPanel=(0,react.useCallback)(id=>{const entry=officialEntry(id);if(entry!==void 0)trackEntryClick({menu_name:entry,position:`sidebar_more`});const panel=panels.find(candidate=>candidate.id===id);if(panel!==void 0)selectPanel(panel.id)},[panels,selectPanel,trackEntryClick]);const copyVersion=version=>()=>{(0,_deepseek_ai_dsh_client_ui_primitives_client.writeClipboard)(version).then(ok=>{if(ok)setCopiedToast(seq=>(seq??0)+1)})};const darwinDesktop=(0,_deepseek_ai_dsh_client_ui_primitives_client.isDarwinDesktop)();const toggle=(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label:toggleLabel,shortcutKeys:shortcut?.keys,delayMs:500,side:captionTooltipSide,portal:drawer,children:(0,react_jsx_runtime.jsxs)(`button`,{"data-sidebar-toggle":true,"data-modal-autofocus":drawer||void 0,type:`button`,className:clsx(SidebarRoot_module_css_default.iconButton,SidebarRoot_module_css_default.toggle),"aria-label":toggleLabel,"aria-keyshortcuts":shortcut?.aria,onClick:()=>{toggleSidebar()},children:[!wide&&!windowsTitlebar&&(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.railMark,"aria-hidden":`true`,children:renderSlot(`sidebar.brand.mark`,{size:24},{fallback:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.FishLogo,{size:24})})}),(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconPanelLeftOutlineRegular,{className:SidebarRoot_module_css_default.panelIcon,size:wide||windowsTitlebar?16:18}),!wide&&renderSlot(`sidebar.toggle.badge`,{})]})});return(0,react_jsx_runtime.jsxs)(`div`,{ref:column,onFocusCapture:event=>{sidebarFocus.current=event.target},role:drawer?`dialog`:void 0,"data-shortcut-modal":drawer?`sidebar`:void 0,"aria-modal":drawer&&!collapsed?true:void 0,"aria-label":drawer?t(`navigation.label`):void 0,tabIndex:drawer?-1:void 0,className:clsx(SidebarRoot_module_css_default.root,!wide&&SidebarRoot_module_css_default.collapsed,!wide&&animateRail.current&&SidebarRoot_module_css_default.railIn,!drawer&&collapsed&&wide&&SidebarRoot_module_css_default.fading),style:wide?{width:!drawer&&collapsed?lastWideWidth.current:width}:void 0,"data-sidebar-animating":animating||void 0,onPointerEnter:trackPointer,onPointerMove:trackPointer,onPointerLeave:()=>{scrollHandoff.setPointerInside(false)},children:[darwinDesktop&&(0,react_jsx_runtime.jsx)(`div`,{className:SidebarRoot_module_css_default.topStrip,"data-window-drag":!collapsed||drawer||void 0,children:toggle}),(0,react_jsx_runtime.jsxs)(`div`,{className:SidebarRoot_module_css_default.logoRow,"data-window-drag":true,children:[wide&&(()=>{const identity=(0,react_jsx_runtime.jsxs)(`span`,{className:SidebarRoot_module_css_default.brandIdentity,"aria-hidden":`true`,children:[(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.brandMark,children:renderSlot(`sidebar.brand.mark`,{size:24},{fallback:buildVersion===void 0?(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.FishLogo,{size:24}):(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.copyVersion,"data-copy-version":true,onClick:copyVersion(buildVersion),children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.FishLogo,{size:24})})})}),(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.brandName,children:renderSlot(`sidebar.brand.name`,{},{fallback:buildVersion===void 0?(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.fallbackBrandName,children:t(`brand.localBuild`)}):(0,react_jsx_runtime.jsxs)(`span`,{className:clsx(SidebarRoot_module_css_default.localBuildBrand,SidebarRoot_module_css_default.copyVersion),"data-copy-version":true,onClick:copyVersion(buildVersion),children:[(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.localBuildTitle,children:t(`brand.localBuild`)}),(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.buildVersion,children:buildVersion})]})})})]});return darwinDesktop||!canStartSession?(0,react_jsx_runtime.jsx)(`span`,{className:clsx(SidebarRoot_module_css_default.brand,SidebarRoot_module_css_default.wide),children:identity}):(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:clsx(SidebarRoot_module_css_default.brand,SidebarRoot_module_css_default.wide),"aria-label":t(`session.new.label`),"aria-keyshortcuts":newShortcut?.aria,onClick:event=>{if(event.target.closest(`[data-copy-version]`)!==null)return;openNewSession()},children:identity})})(),!darwinDesktop&&toggle]}),canStartSession&&(0,react_jsx_runtime.jsx)(`div`,{className:SidebarRoot_module_css_default.newSessionRow,children:renderSlot(`sidebar.session.action`,{wide},{children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label:t(`session.new.label`),shortcutKeys:newShortcut?.keys,delayMs:500,side:captionTooltipSide,disabled:wide,children:(0,react_jsx_runtime.jsxs)(`button`,{type:`button`,className:SidebarRoot_module_css_default.newSession,"aria-label":t(`session.new.label`),"aria-keyshortcuts":newShortcut?.aria,onClick:openNewSession,children:[(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.newSessionLabelMask,children:(0,react_jsx_runtime.jsxs)(`span`,{className:SidebarRoot_module_css_default.newSessionContent,children:[wide?(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconNewChatOutlineMedium,{size:14}):(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconNewChatOutlineRegular,{size:windowsTitlebar?16:18}),wide&&(0,react_jsx_runtime.jsx)(`span`,{className:clsx(SidebarRoot_module_css_default.newSessionLabel,SidebarRoot_module_css_default.wide),children:t(`session.new`)})]})}),wide&&newShortcut!==void 0&&newShortcut.keys.length>0&&(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.newSessionShortcut,"aria-hidden":`true`,children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.ShortcutKeys,{keys:newShortcut.keys})})]})})})}),(0,react_jsx_runtime.jsxs)(`div`,{className:SidebarRoot_module_css_default.scrollRegion,children:[(0,react_jsx_runtime.jsxs)(`div`,{ref:scrollHandoff.bindViewportRef,className:SidebarRoot_module_css_default.scrollArea,"data-sidebar-scrollport":wide?``:void 0,children:[panels.length>0&&(0,react_jsx_runtime.jsxs)(`nav`,{className:SidebarRoot_module_css_default.panelList,"aria-label":t(`panels.label`),children:[panels.filter(({id})=>id===`plugins`||!hasEntryActions||!unpinned.includes(id)).map(({id,label})=>(0,react_jsx_runtime.jsx)(PanelRow,{id,label,wide,unpinLabel:t(`panels.unpin`,{name:label}),unpinTooltip:t(`panels.unpinTooltip`),canUnpin:hasEntryActions&&id!==`plugins`,setPinned,usePanelInfo,selectPanel,trackEntryClick,renderFactorySlot},id)),hasEntryActions&&(0,react_jsx_runtime.jsx)(PanelMoreMenu,{wide,label:t(`panels.more`),entries:panels.filter(({id})=>id!==`plugins`).map(({id,label})=>({id,label,pinned:!unpinned.includes(id),active:id===activePanelId})),onOpen:openPanel,onPinnedChange:setPinned,trackEntryClick,renderSlot})]}),(0,react_jsx_runtime.jsx)(`div`,{className:SidebarRoot_module_css_default.regionArea,children:renderSlot(`sidebar.workspaces`,{wide,collapsed,expandSidebar:()=>{if(collapsed)toggleSidebar()}},{hookContext:sectionHookContext})})]}),(0,react_jsx_runtime.jsx)(`span`,{className:SidebarRoot_module_css_default.scrollFade,"aria-hidden":`true`})]}),copiedToast!==null&&(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Toast,{tone:`success`,text:t(`version.copied`),onDone:clearCopiedToast},copiedToast),(0,react_jsx_runtime.jsxs)(`div`,{className:SidebarRoot_module_css_default.footArea,children:[(0,react_jsx_runtime.jsx)(`div`,{className:SidebarRoot_module_css_default.footerActions,children:renderSlot(`sidebar.footer.action`,{wide})}),(0,react_jsx_runtime.jsx)(`div`,{className:SidebarRoot_module_css_default.settingsArea,children:renderSlot(`sidebar.settings`,{wide})})]})]})}function PanelIcon({id,size,active,renderSlot}){return renderSlot(`sidebar.panellist`,{size,active},{only:id})}function PanelTrailing({id,wide,active,renderSlot}){return renderSlot(`sidebar.panellist.trailing`,{wide,active},{only:id})}const zh={"panels.unpinTooltip":`从左侧栏取消固定`,"panels.unpin":`从侧边栏取消固定{name}`,"session.new":`新会话`,"session.new.label":`新建会话`,"toggle.open":`打开侧边栏`,"toggle.collapse":`收起侧边栏`,"panels.label":`全局面板`,"navigation.label":`导航`,"panels.more":`更多`,"version.copied":`版本号复制成功`};const en={"panels.unpinTooltip":`Unpin from left sidebar`,"panels.unpin":`Unpin {name} from sidebar`,"session.new":`New Session`,"session.new.label":`New session`,"toggle.open":`Open sidebar`,"toggle.collapse":`Collapse sidebar`,"panels.label":`Global panels`,"navigation.label":`Navigation`,"panels.more":`More`,"version.copied":`Version copied`};const ja={"panels.unpinTooltip":`左サイドバーから固定解除`,"panels.unpin":`{name}をサイドバーから固定解除`,"session.new":`新規セッション`,"session.new.label":`新規セッション`,"toggle.open":`サイドバーを開く`,"toggle.collapse":`サイドバーを折りたたむ`,"panels.label":`グローバルパネル`,"navigation.label":`ナビゲーション`,"panels.more":`その他`,"version.copied":`バージョンをコピーしました`};const es={"panels.unpinTooltip":`Desanclar de la barra lateral izquierda`,"panels.unpin":`Desfijar {name} de la barra lateral`,"session.new":`Nueva sesión`,"session.new.label":`Nueva sesión`,"toggle.open":`Abrir barra lateral`,"toggle.collapse":`Contraer barra lateral`,"panels.label":`Paneles globales`,"navigation.label":`Navegación`,"panels.more":`Más`,"version.copied":`Versión copiada`};const fr={"panels.unpinTooltip":`Retirer l'épingle de la barre latérale gauche`,"panels.unpin":`Désépingler {name} de la barre latérale`,"session.new":`Nouvelle séance`,"session.new.label":`Nouvelle séance`,"toggle.open":`Ouvrir la barre latérale`,"toggle.collapse":`Réduire la barre latérale`,"panels.label":`Panneaux globaux`,"navigation.label":`Navigation`,"panels.more":`Plus`,"version.copied":`Version copiée`};const de={"panels.unpinTooltip":`Von der linken Seitenleiste lösen`,"panels.unpin":`{name} von der Seitenleiste lösen`,"session.new":`Neue Sitzung`,"session.new.label":`Neue Sitzung`,"toggle.open":`Seitenleiste öffnen`,"toggle.collapse":`Seitenleiste einklappen`,"panels.label":`Globale Bereiche`,"navigation.label":`Navigation`,"panels.more":`Mehr`,"version.copied":`Version kopiert`};const ru={"panels.unpinTooltip":`Открепить от левой боковой панели`,"panels.unpin":`Открепить от боковой панели: {name}`,"session.new":`Новая сессия`,"session.new.label":`Новая сессия`,"toggle.open":`Открыть боковую панель`,"toggle.collapse":`Свернуть боковую панель`,"panels.label":`Глобальные панели`,"navigation.label":`Навигация`,"panels.more":`Ещё`,"version.copied":`Версия скопирована`};const pt={"panels.unpinTooltip":`Soltar da barra lateral esquerda`,"panels.unpin":`Desafixar {name} da barra lateral`,"session.new":`Nova sessão`,"session.new.label":`Nova sessão`,"toggle.open":`Abrir barra lateral`,"toggle.collapse":`Recolher barra lateral`,"panels.label":`Painéis globais`,"navigation.label":`Navegação`,"panels.more":`Mais`,"version.copied":`Versão copiada`};const SIDEBAR_SECTION_INJECT={hooks:{sectionScroller:(_standard,{useSectionScroller})=>useSectionScroller}};const NS=`sidebar`;const inject=[`slots`,`layout`,`uiWorkspace`,`locale`,`shortcuts`];function apply(ctx){const workspaceNavigation=ctx.get(`uiWorkspace`);ctx.effect(()=>ctx.locale.register(NS,{zh,en,ja,es,fr,de,ru,pt}),`ui-sidebar: dictionaries`);const panels=(0,_deepseek_ai_dsh_client_store.createSnapshotStore)([]);const syncPanels=()=>{const next=ctx.slots.entriesOfSlot(`sidebar.panellist`).map(({options})=>{const id=options.id;return{id,order:options.order??0,label:(0,_deepseek_ai_dsh_client_ui_slots_client.resolveSlotLabel)(options.label)??id}}).sort((a,b)=>a.order-b.order);const previous=panels.getSnapshot();if(previous.length===next.length&&previous.every((panel,index)=>{const candidate=next[index];return panel.id===candidate.id&&panel.order===candidate.order&&panel.label===candidate.label}))return;panels.set(next)};ctx.effect(()=>ctx.slots.subscribe(`sidebar.panellist`,syncPanels),`ui-sidebar: panel entries`);ctx.effect(()=>ctx.locale.subscribe(syncPanels),`ui-sidebar: panel labels`);const panelPins=createPanelPins();const entryActions={getSnapshot:()=>ctx.slots.entriesOfSlot(`sidebar.panellist.actions`).length>0,subscribe:listener=>ctx.slots.subscribe(`sidebar.panellist.actions`,listener)};const injectProps=()=>({startSession:workspaceId=>{workspaceNavigation.startSession(workspaceId)},toggleSidebar:()=>{ctx.layout.toggleSidebar()},selectPanel:id=>{ctx.layout.selectPanel(id)},setPinned:panelPins.setPinned,trackEntryClick:attributes=>{ctx.get(`productAnalytics`)?.track(`sidebar_menu_click`,attributes)},hooks:{panels,shortcuts:ctx.shortcuts.catalog,entryPins:panelPins.unpinned,entryActions}});ctx.slots.inject(`sidebar`,function*(){yield ctx.slots.registerFactory({name:`sidebar.panel.icon`,scope:`root`,inline:true,children:{"sidebar.panellist":{kind:`list`,scope:`root`}}},PanelIcon);yield ctx.slots.registerFactory({name:`sidebar.panel.trailing`,scope:`root`,inline:true,children:{"sidebar.panellist.trailing":{kind:`list`,scope:`root`,inline:true}}},PanelTrailing);yield ctx.slots.register({name:`sidebar`,locale:NS,children:{"sidebar.brand.mark":{kind:`single`,scope:`root`},"sidebar.brand.name":{kind:`single`,scope:`root`},"sidebar.toggle.badge":{kind:`single`,scope:`root`},"sidebar.panellist.actions":{kind:`list`,scope:`root`},"sidebar.workspaces":{kind:`single`,scope:`root`,inject:SIDEBAR_SECTION_INJECT},"sidebar.settings":{kind:`single`,scope:`root`},"sidebar.footer.action":{kind:`list`,scope:`root`},"sidebar.session.action":{kind:`hoc`,scope:`root`}},inject:injectProps},SidebarRoot)});ctx.slots.inject(`shell.leading`,()=>ctx.slots.register({name:`shell.leading`,locale:NS,inject:injectProps},HeaderLeadingControls));syncPanels()}exports.__official={SidebarRoot,HeaderLeadingControls,SIDEBAR_SECTION_INJECT,zh,en,ja,es,fr,de,ru,pt};return module.exports};
		const inner = innerFactory(rcRequire);
		const OFFICIAL = inner.__official;
		const OfficialSidebarRoot = OFFICIAL.SidebarRoot;
		const HeaderLeadingControls = OFFICIAL.HeaderLeadingControls;

		function BrandMarkCompat(props) {
			return h(basePrimitives.FishLogo, { size: (props && props.size) || 24 });
		}
		function BrandNameCompat() {
			return h(RcBrandWordmark, { includeMark: false });
		}

		function CompatSidebarRoot(props) {
			const renderSlot = props.renderSlot;
			const compatRenderSlot = useCallback((key, owner, opts) => {
				if (key === "sidebar.session.action") {
					const content = opts && opts.children !== undefined ? opts.children : null;
					return h("div", { "data-slot": "sidebar.session.action", style: { display: "contents" } }, content);
				}
				if (key === "sidebar.settings") {
					return h(React.Fragment, null,
						h("div", { className: "dshSidebarAccount", key: "account" }, renderSlot("sidebar.account", owner)),
						h(React.Fragment, { key: "settings" }, renderSlot(key, owner, opts))
					);
				}
				return renderSlot(key, owner, opts);
			}, [renderSlot]);
			const renderFactorySlot = useCallback((name, owner) => {
				if (name === "sidebar.panel.icon") {
					return renderSlot("sidebar.panellist", { size: owner.size, active: owner.active }, { only: owner.id });
				}
				if (name === "sidebar.panel.trailing") {
					return renderSlot("sidebar.panellist.trailing", { wide: owner.wide, active: owner.active }, { only: owner.id });
				}
				return null;
			}, [renderSlot]);
			return h(OfficialSidebarRoot, Object.assign({}, props, {
				renderSlot: compatRenderSlot,
				renderFactorySlot,
				useRemoteAccess: props.useRemoteAccess || (() => true)
			}));
		}

		const NS = "sidebar";
		const inject = ["slots", "layout", "workspaces", "locale", "shortcuts"];

		function createPanelPins() {
			const FIXED_PANEL_ID = "plugins";
			const store = runtime.createSnapshotStore({ unpinned: [] });
			return {
				unpinned: {
					getSnapshot: () => store.getSnapshot().unpinned,
					subscribe: (listener) => store.subscribe(listener)
				},
				setPinned: (id, pinned) => {
					const current = store.getSnapshot().unpinned;
					if (id === FIXED_PANEL_ID || pinned !== current.includes(id)) return;
					store.set({ unpinned: pinned ? current.filter((entry) => entry !== id) : current.concat([id]) });
				}
			};
		}

		function createShortcutsView(source) {
			const EMPTY = Object.freeze([]);
			let lastSource = null;
			let lastRows = EMPTY;
			const getSnapshot = () => {
				const snap = source && typeof source.getSnapshot === "function" ? source.getSnapshot() : undefined;
				if (snap === lastSource) return lastRows;
				lastSource = snap;
				const rawRows = snap && Array.isArray(snap.rows) ? snap.rows : [];
				lastRows = rawRows.map((row) => {
					let keys = row.keys;
					if (!Array.isArray(keys)) {
						if (typeof keys === "string" && keys.length > 0 && keys !== "未绑定" && keys !== "Unbound") keys = keys.split("+");
						else keys = [];
					}
					let aria = row.aria;
					if (aria === undefined && row.binding && typeof row.binding === "object") {
						const names = { control: "Control", alt: "Alt", shift: "Shift", meta: "Meta" };
						const mods = Array.isArray(row.binding.modifiers) ? row.binding.modifiers.map((m) => names[m] || m) : [];
						const codes = [row.binding.code].concat(row.binding.secondCode ? [row.binding.secondCode] : []).filter(Boolean);
						if (mods.length + codes.length > 0) aria = mods.concat(codes).join("+");
					}
					return { id: row.id, label: row.label, keys, aria };
				});
				return lastRows;
			};
			return {
				getSnapshot,
				subscribe: (listener) => {
					if (!source || typeof source.subscribe !== "function") return () => {};
					return source.subscribe(listener);
				}
			};
		}

		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh: OFFICIAL.zh, en: OFFICIAL.en, ja: OFFICIAL.ja, es: OFFICIAL.es,
				fr: OFFICIAL.fr, de: OFFICIAL.de, ru: OFFICIAL.ru, pt: OFFICIAL.pt
			}), "ui-sidebar: dictionaries");
			const panels = runtime.createSnapshotStore([]);
			const syncPanels = () => {
				const next = ctx.slots.entriesOfSlot("sidebar.panellist").map(({ options }) => {
					const id = options.id;
					return { id, order: options.order ?? 0, label: baseSlots.resolveSlotLabel(options.label) ?? id };
				}).sort((a, b) => a.order - b.order);
				const previous = panels.getSnapshot();
				if (previous.length === next.length && previous.every((panel, index) => {
					const candidate = next[index];
					return panel.id === candidate.id && panel.order === candidate.order && panel.label === candidate.label;
				})) return;
				panels.set(next);
			};
			ctx.effect(() => ctx.slots.subscribe("sidebar.panellist", syncPanels), "ui-sidebar: panel entries");
			if (ctx.locale && typeof ctx.locale.subscribe === "function") {
				ctx.effect(() => ctx.locale.subscribe(syncPanels), "ui-sidebar: panel labels");
			}
			const panelPins = createPanelPins();
			const shortcuts = createShortcutsView(ctx.shortcuts);
			const entryActions = {
				getSnapshot: () => ctx.slots.entriesOfSlot("sidebar.panellist.actions").length > 0,
				subscribe: (listener) => ctx.slots.subscribe("sidebar.panellist.actions", listener)
			};
			const workspaceNavigation = () => {
				const service = typeof ctx.get === "function" ? ctx.get("uiWorkspace") : undefined;
				return service || ctx.workspaces;
			};
			const injectProps = () => ({
				startSession: (workspaceId) => {
					ctx.layout.selectPanel(null);
					workspaceNavigation().startSession(workspaceId);
				},
				toggleSidebar: () => { ctx.layout.toggleSidebar(); },
				selectPanel: (id) => { ctx.layout.selectPanel(id); },
				setPinned: panelPins.setPinned,
				trackEntryClick: (attributes) => {
					const analytics = typeof ctx.get === "function" ? ctx.get("productAnalytics") : undefined;
					if (analytics && typeof analytics.track === "function") analytics.track("sidebar_menu_click", attributes);
				},
				useRemoteAccess: () => true,
				hooks: { panels, shortcuts, entryPins: panelPins.unpinned, entryActions, panelInfo: ctx.layout.panelInfo }
			});
			ctx.slots.inject("sidebar", () => ctx.slots.register({
				name: "sidebar",
				locale: NS,
				children: {
					"sidebar.brand.mark": { kind: "single", scope: "root" },
					"sidebar.brand.name": { kind: "single", scope: "root" },
					"sidebar.toggle.badge": { kind: "single", scope: "root" },
					"sidebar.panellist": { kind: "list", scope: "root" },
					"sidebar.panellist.actions": { kind: "list", scope: "root" },
					"sidebar.panellist.trailing": { kind: "list", scope: "root" },
					"sidebar.account": { kind: "list", scope: "root" },
					"sidebar.workspaces": { kind: "single", scope: "root", inject: OFFICIAL.SIDEBAR_SECTION_INJECT },
					"sidebar.settings": { kind: "single", scope: "root" },
					"sidebar.footer.action": { kind: "list", scope: "root" }
				},
				inject: injectProps
			}, CompatSidebarRoot));
			ctx.slots.inject("sidebar.brand.mark", () => ctx.slots.register({ name: "sidebar.brand.mark" }, BrandMarkCompat));
			ctx.slots.inject("sidebar.brand.name", () => ctx.slots.register({ name: "sidebar.brand.name" }, BrandNameCompat));
			ctx.slots.inject("shell.leading", () => ctx.slots.register({
				name: "shell.leading",
				locale: NS,
				inject: injectProps
			}, HeaderLeadingControls));
			syncPanels();
		}

		return { apply, inject };
	}
});
