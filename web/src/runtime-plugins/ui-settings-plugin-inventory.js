window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-client-ui-settings-plugin-inventory",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		//#region ../../preset/agent-presets/src/display.ts
		const BUILT_IN_PRESET_KEYS = {
			standard: {
				name: "presetStandardName",
				description: "presetStandardDescription"
			},
			ptc: {
				name: "presetPtcName",
				description: "presetPtcDescription"
			},
			minimal: {
				name: "presetMinimalName",
				description: "presetMinimalDescription"
			},
			cordis: {
				name: "presetCordisName",
				description: "presetCordisDescription"
			}
		};
		/**
		* Resolve preset display copy without making user-authored metadata translatable.
		* @param preset - roster row whose copy is being rendered.
		* @param t - active locale lookup covering {@link BuiltInPresetCopyKey}.
		* @returns localized copy for a known shipped preset, otherwise file metadata.
		*/
		function presetDisplayText(preset, t) {
			const keys = preset.trust === "system" ? BUILT_IN_PRESET_KEYS[preset.id] : void 0;
			if (keys !== void 0) return {
				name: t(keys.name),
				description: t(keys.description)
			};
			return {
				name: preset.name ?? preset.id,
				...preset.description === void 0 ? {} : { description: preset.description }
			};
		}
		//#endregion
		//#region \0dsh-css:D:\deepwork\_upstream_deepseek_harness_v012a2\packages\client\ui-settings-plugin-inventory\src\client\PluginInventorySettingsTab.module.css.mjs
		const css = ".a2nWpa_section{width:100%;max-width:960px;color:var(--dsw-alias-label-primary);flex-direction:column;gap:18px;display:flex}.a2nWpa_catalogHeading h3,.a2nWpa_status,.a2nWpa_failure p{margin:0}.a2nWpa_status,.a2nWpa_failure{color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px}.a2nWpa_failure{color:var(--dsw-alias-state-error-primary);align-items:center;gap:10px;display:flex}.a2nWpa_failure button{border:.5px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;background:0 0;border-radius:8px;padding:4px 10px}.a2nWpa_catalog{flex-direction:column;gap:20px;display:flex}.a2nWpa_search{width:100%;color:var(--dsw-alias-label-tertiary);align-items:center;display:flex;position:relative}.a2nWpa_search>svg{pointer-events:none;position:absolute;left:11px;width:14px;height:14px;color:var(--dsw-alias-label-tertiary)}.a2nWpa_search input{border:.5px solid var(--dsw-alias-border-l2);background:transparent;width:100%;height:34px;color:var(--dsw-alias-label-primary);font:inherit;border-radius:8px;outline:none;padding:0 34px 0 32px;font-size:13px;box-sizing:border-box}.a2nWpa_search input::placeholder{color:var(--dsw-alias-label-tertiary)}.a2nWpa_search input:focus-visible{border-color:var(--dsw-alias-state-business-primary);box-shadow:0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent)}.a2nWpa_catalogHeading{align-items:baseline;gap:7px;padding:0 2px;display:flex}.a2nWpa_catalogHeading h3{font-size:13px;font-weight:600;line-height:20px}.a2nWpa_catalogHeading span{color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;font-size:12px;line-height:18px}.a2nWpa_cards{flex-direction:column;gap:2px;margin:0;padding:0;list-style:none;display:flex}.a2nWpa_card{border:0;background:transparent;border-radius:14px;min-width:0;overflow:visible}.a2nWpa_row{align-items:center;gap:4px;display:flex;min-width:0}.a2nWpa_cardContent{box-sizing:border-box;width:100%;min-height:58px;color:inherit;font:inherit;text-align:left;cursor:pointer;background:transparent;border:0;border-radius:14px;justify-content:space-between;align-items:center;gap:14px;padding:8px 10px;display:flex;min-width:0;flex:1}.a2nWpa_cardContent:hover,.a2nWpa_row:hover{background:var(--dsw-alias-interactive-bg-hover);border-radius:14px}.a2nWpa_card[data-open=true]>.a2nWpa_row{background:var(--dsw-alias-interactive-bg-hover);border-radius:14px}.a2nWpa_cardContent:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}.a2nWpa_icon{width:42px;height:42px;border:.5px solid var(--dsw-alias-border-l2);border-radius:12px;flex:none;align-items:center;justify-content:center;color:var(--dsw-alias-label-secondary);background:transparent;display:inline-flex}.a2nWpa_icon svg{width:20px;height:20px;display:block}.a2nWpa_headText{flex-direction:column;gap:2px;min-width:0;flex:1;display:flex}.a2nWpa_cardTitle{text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:14px;font-weight:500;line-height:20px;overflow:hidden}.a2nWpa_cardSub{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px;overflow:hidden}.a2nWpa_cardTrailing{color:var(--dsw-alias-label-tertiary);flex:none;align-items:center;gap:8px;display:inline-flex}.a2nWpa_statusDot{background:var(--dsw-alias-label-tertiary);border-radius:999px;flex:none;width:6px;height:6px;display:inline-block}.a2nWpa_statusDot[data-phase=active]{background:var(--dsw-alias-state-success-primary)}.a2nWpa_statusDot[data-phase=failed]{background:var(--dsw-alias-state-error-primary)}.a2nWpa_statusDot[data-phase=loading]{background:var(--dsw-alias-state-business-primary)}.a2nWpa_configTag{min-height:20px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;border-radius:5px;align-items:center;padding:0 2px;font-size:12px;line-height:18px;display:inline-flex}.a2nWpa_configTag[data-kind=enabled]{color:var(--dsw-alias-state-success-primary)}.a2nWpa_configTag[data-kind=preset]{color:var(--dsw-alias-state-business-primary)}.a2nWpa_configTag[data-kind=conditional]{color:var(--dsw-alias-state-warning-primary,#b45309)}.a2nWpa_configTag[data-kind=failed]{color:var(--dsw-alias-state-error-primary)}.a2nWpa_group{flex-direction:column;gap:6px;display:flex}.a2nWpa_group+.a2nWpa_group{border-top:.5px solid var(--dsw-alias-border-l2);padding-top:20px;margin-top:4px}.a2nWpa_groupTitleRow{align-items:center;gap:8px;min-height:28px;display:flex}.a2nWpa_headerEnd{margin-left:auto}.a2nWpa_groupToggle{color:inherit;font:inherit;text-align:left;cursor:pointer;background:0 0;border:0;flex:none;align-items:center;gap:6px;padding:0;display:flex}.a2nWpa_groupToggle:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.a2nWpa_groupToggle>.a2nWpa_chevron{transform:rotate(-90deg)}.a2nWpa_groupToggle[aria-expanded=true]>.a2nWpa_chevron{transform:none}.a2nWpa_groupTitle{color:var(--dsw-alias-label-secondary);font-size:13px;font-weight:500;line-height:20px}.a2nWpa_groupSub{color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;flex-wrap:wrap;gap:4px 8px;margin:0 0 4px 18px;font-size:12px;line-height:18px;display:flex}.a2nWpa_failedCount{color:var(--dsw-alias-state-error-primary)}.a2nWpa_switcher{white-space:nowrap;background:var(--dsw-alias-bg-module-platform);height:32px;color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;border:none;border-radius:16px;flex:none;align-items:center;gap:8px;padding:0 12px;font-size:13px;line-height:20px;display:inline-flex}.a2nWpa_switcher:hover{background:var(--dsw-alias-interactive-bg-hover)}.a2nWpa_switcher:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.a2nWpa_switcher>.a2nWpa_chevron{flex:none}.a2nWpa_switcherLabel{text-overflow:ellipsis;max-width:240px;overflow:hidden}.a2nWpa_toggle{position:relative;flex:none;width:36px;height:20px;padding:0;border:none;border-radius:999px;background:var(--dsw-alias-bg-module-platform,#e5e5e5);color:transparent;font-size:0;cursor:pointer;transition:background .14s}.a2nWpa_toggle::after{content:\"\";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .14s}.a2nWpa_toggle[aria-checked=true]{background:var(--dsw-alias-state-business-primary,#5067ed)}.a2nWpa_toggle[aria-checked=true]::after{transform:translateX(16px)}.a2nWpa_toggle:disabled{opacity:.5;cursor:default}.a2nWpa_toggle:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.a2nWpa_cancelButton{flex:none;border:0;background:0 0;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;padding:2px 4px;white-space:nowrap}.a2nWpa_cancelButton:hover{color:var(--dsw-alias-label-primary)}.a2nWpa_groupBody{flex-direction:column;gap:10px;display:flex}.a2nWpa_brokenNote{background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere;white-space:pre-line;border-radius:8px;margin:0;padding:8px 10px;font-size:12.5px;line-height:18px}.a2nWpa_hint{color:var(--dsw-alias-label-tertiary);flex-wrap:wrap;align-items:baseline;gap:4px 8px;margin:0;font-size:12.5px;line-height:18px;display:flex}.a2nWpa_jumpLink{color:var(--dsw-alias-state-business-primary);font:inherit;cursor:pointer;background:0 0;border:0;padding:0;font-size:12.5px}.a2nWpa_enabledIn{flex-wrap:wrap;align-items:baseline;gap:4px 10px;display:flex}.a2nWpa_card[data-failed=true] .a2nWpa_cardTitle{color:var(--dsw-alias-state-error-primary)}.a2nWpa_card[data-failed=true] .a2nWpa_icon{border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent)}.a2nWpa_chevron{color:var(--dsw-alias-label-tertiary);flex:none}.a2nWpa_card[data-open=true] .a2nWpa_cardContent .a2nWpa_chevron{transform:rotate(180deg)}.a2nWpa_cardDetails{border-top:.5px solid var(--dsw-alias-border-l2);background:transparent;padding:12px 14px 10px;margin:0 10px}.a2nWpa_entryValue{overflow-wrap:anywhere;color:var(--dsw-alias-label-secondary);font-family:var(--ds-font-family-code);font-size:12px;line-height:18px;display:block}.a2nWpa_details{grid-template-columns:76px minmax(0,1fr);gap:6px 10px;margin:8px 0 0;display:grid}.a2nWpa_details div{display:contents}.a2nWpa_details dt{color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:17px}.a2nWpa_details dd{overflow-wrap:anywhere;min-width:0;color:var(--dsw-alias-label-secondary);margin:0;font-size:12px;line-height:17px}.a2nWpa_visuallyHidden{clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}@media (prefers-reduced-motion:no-preference){.a2nWpa_chevron{transition:transform .14s var(--ds-ease-in-out)}.a2nWpa_toggle{transition:background .14s}.a2nWpa_toggle::after{transition:transform .14s}}@media (max-width:680px){.a2nWpa_icon{width:36px;height:36px}}";
		const tagId = "@deepseek-ai/dsh-client-ui-settings-plugin-inventory/PluginInventorySettingsTab.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-settings-plugin-inventory";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var PluginInventorySettingsTab_module_css_default = {
			"brokenNote": "a2nWpa_brokenNote",
			"card": "a2nWpa_card",
			"cardContent": "a2nWpa_cardContent",
			"cardDetails": "a2nWpa_cardDetails",
			"cardTitle": "a2nWpa_cardTitle",
			"cardTrailing": "a2nWpa_cardTrailing",
			"cards": "a2nWpa_cards",
			"catalog": "a2nWpa_catalog",
			"catalogHeading": "a2nWpa_catalogHeading",
			"chevron": "a2nWpa_chevron",
			"configTag": "a2nWpa_configTag",
			"details": "a2nWpa_details",
			"enabledIn": "a2nWpa_enabledIn",
			"entryValue": "a2nWpa_entryValue",
			"failedCount": "a2nWpa_failedCount",
			"failure": "a2nWpa_failure",
			"group": "a2nWpa_group",
			"groupBody": "a2nWpa_groupBody",
			"groupSub": "a2nWpa_groupSub",
			"groupTitle": "a2nWpa_groupTitle",
			"groupTitleRow": "a2nWpa_groupTitleRow",
			"groupToggle": "a2nWpa_groupToggle",
			"headerEnd": "a2nWpa_headerEnd",
			"headText": "a2nWpa_headText",
			"icon": "a2nWpa_icon",
			"cardSub": "a2nWpa_cardSub",
			"toggle": "a2nWpa_toggle",
			"cancelButton": "a2nWpa_cancelButton",
			"row": "a2nWpa_row",
			"hint": "a2nWpa_hint",
			"jumpLink": "a2nWpa_jumpLink",
			"search": "a2nWpa_search",
			"section": "a2nWpa_section",
			"status": "a2nWpa_status",
			"statusDot": "a2nWpa_statusDot",
			"switcher": "a2nWpa_switcher",
			"switcherLabel": "a2nWpa_switcherLabel",
			"visuallyHidden": "a2nWpa_visuallyHidden"
		};
		//#endregion
		//#region lib/types/client/PluginInventorySettingsTab.js
		const PHASE_KEYS = {
			pending: "pending",
			loading: "loadingPhase",
			active: "active",
			failed: "failed",
			unloading: "unloading"
		};
		/** Localized accessible label for one root Fiber phase. */
		function phaseLabel(phase, t) {
			return phase === null ? t("unobserved") : t(PHASE_KEYS[phase]);
		}
		/** Compact a module specifier without guessing whether its Loader id was generated. */
		function moduleShortName(moduleName) {
			return (moduleName.startsWith("@") ? moduleName.slice(moduleName.indexOf("/") + 1) : moduleName).replace(/^cordis:/, "").replace(/^cordis-plugin-/, "").replace(/^dsh-(?:host-|client-)?/, "");
		}
		/** Whether one row's module name or entry id matches the catalog query. */
		function matches(moduleName, entryId, normalizedQuery) {
			if (normalizedQuery.length === 0) return true;
			return [moduleName, ...entryId === null ? [] : [entryId]].some((value) => value.toLocaleLowerCase().includes(normalizedQuery));
		}
		/** The roster row shown when the preset switcher has no explicit choice. */
		function fallbackPreset(presets) {
			return presets.find((preset) => preset.isDefault) ?? presets[0];
		}
		/** The switcher's display label for one preset. */
		function presetLabel(preset, t, presetName) {
			const name = presetName(preset);
			if (preset.broken !== void 0) return t("presetOptionBroken", { name });
			if (preset.isDefault) return t("presetOptionDefault", { name });
			return name;
		}
		/** One expandable plugin card; the caller owns the trailing status content. */
		function PluginCard({ rowKey, moduleName, entryId, trailing, ariaLabel, failed, expanded, onToggle, control, children }) {
			const open = expanded === rowKey;
			const detailId = `plugin-details-${encodeURIComponent(rowKey)}`;
			const shortName = moduleShortName(moduleName);
			const subtitle = moduleName !== shortName ? moduleName : "";
			return (0, react_jsx_runtime.jsxs)("li", {
				className: PluginInventorySettingsTab_module_css_default.card,
				"data-plugin-entry": entryId ?? void 0,
				"data-plugin-module": moduleName,
				"data-failed": failed ? "true" : void 0,
				"data-open": open ? "true" : void 0,
				children: [(0, react_jsx_runtime.jsxs)("div", {
					className: PluginInventorySettingsTab_module_css_default.row,
					children: [(0, react_jsx_runtime.jsxs)("button", {
						className: PluginInventorySettingsTab_module_css_default.cardContent,
						type: "button",
						"aria-expanded": open,
						"aria-controls": detailId,
						"aria-label": ariaLabel,
						onClick: () => {
							onToggle(rowKey);
						},
						children: [(0, react_jsx_runtime.jsx)("span", {
							className: PluginInventorySettingsTab_module_css_default.icon,
							"aria-hidden": "true",
							children: (0, react_jsx_runtime.jsxs)("svg", {
								viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.4,
								strokeLinecap: "round", strokeLinejoin: "round",
								children: [(0, react_jsx_runtime.jsx)("path", { d: "M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" }), (0, react_jsx_runtime.jsx)("path", { d: "M12 12l8-4.5" }), (0, react_jsx_runtime.jsx)("path", { d: "M12 12L4 7.5" }), (0, react_jsx_runtime.jsx)("path", { d: "M12 12v9" })]
							})
						}), (0, react_jsx_runtime.jsxs)("span", {
							className: PluginInventorySettingsTab_module_css_default.headText,
							children: [(0, react_jsx_runtime.jsx)("strong", {
								className: PluginInventorySettingsTab_module_css_default.cardTitle,
								title: moduleName,
								children: shortName
							}), subtitle ? (0, react_jsx_runtime.jsx)("span", {
								className: PluginInventorySettingsTab_module_css_default.cardSub,
								title: moduleName,
								children: subtitle
							}) : null]
						}), (0, react_jsx_runtime.jsxs)("span", {
							className: PluginInventorySettingsTab_module_css_default.cardTrailing,
							children: [trailing, (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutline14, {
								className: PluginInventorySettingsTab_module_css_default.chevron,
								size: 12,
								"aria-hidden": "true"
							})]
						})]
					}), control]
				}), open ? (0, react_jsx_runtime.jsx)("div", {
					className: PluginInventorySettingsTab_module_css_default.cardDetails,
					id: detailId,
					children
				}) : null]
			});
		}
		/** Detail rows shared by every card: the Loader identity, then labeled facts. */
		function CardFacts({ moduleName, moduleLabel, entryId, facts }) {
			return (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [entryId === null ? null : (0, react_jsx_runtime.jsx)("code", {
				className: PluginInventorySettingsTab_module_css_default.entryValue,
				"data-loader-entry": true,
				children: entryId
			}), (0, react_jsx_runtime.jsxs)("dl", {
				className: PluginInventorySettingsTab_module_css_default.details,
				children: [(0, react_jsx_runtime.jsxs)("div", { children: [(0, react_jsx_runtime.jsx)("dt", { children: moduleLabel }), (0, react_jsx_runtime.jsx)("dd", { children: moduleName })] }), facts.map(([label, value]) => (0, react_jsx_runtime.jsxs)("div", { children: [(0, react_jsx_runtime.jsx)("dt", { children: label }), (0, react_jsx_runtime.jsx)("dd", { children: value })] }, label))]
			})] });
		}
		/** Status dot naming a live root-fiber phase; rows with no live fiber show none. */
		function PhaseDot({ phase, t }) {
			const status = phaseLabel(phase, t);
			return (0, react_jsx_runtime.jsx)("span", {
				className: PluginInventorySettingsTab_module_css_default.statusDot,
				"data-phase": phase,
				role: "img",
				"aria-label": status,
				title: status
			});
		}
		/** Enablement tag; `kind` selects the palette. */
		function StateTag({ kind, label }) {
			return (0, react_jsx_runtime.jsx)("span", {
				className: PluginInventorySettingsTab_module_css_default.configTag,
				"data-kind": kind,
				children: label
			});
		}
		/** Render the read-only plugin inventory: agent presets first, then the global plane. */
		function timeContextDraft(config) {
            return {timeZone:String(config?.timeZone??""),refreshIntervalMs:config?.refreshIntervalMs===undefined?"":String(config.refreshIntervalMs)};
        }
        function timeContextSignature(config) {
            if(config===undefined)config={};
            return JSON.stringify(config&&typeof config==="object"&&!Array.isArray(config)?Object.keys(config).sort().map(key=>[key,config[key]]):config);
        }
        function timeContextConfig(draft) {
            const config={};
            const zone=draft.timeZone.trim(),interval=draft.refreshIntervalMs.trim();
            if(zone)config.timeZone=zone;
            if(interval){const value=Number(interval);if(!Number.isSafeInteger(value)||value<0)throw new Error("刷新间隔须为非负安全整数（毫秒）");config.refreshIntervalMs=value;}
            return config;
        }
        function createTimeContextConfigController(connection,entryId,publish) {
            let active=true,serial=0,abort;
            const generation=connection.generation.getSnapshot();
            let state={snapshot:null,draft:timeContextDraft(),busy:false,error:""};
            const valid=token=>active&&serial===token&&connection.generation.getSnapshot()===generation;
            const update=patch=>{state={...state,...patch};if(active)publish(state);};
            const call=async(method,payload,signal)=>{
                const response=await connection.rpc.call("/api",method,payload,signal);
                if(!response.ok)throw new Error(response.error?.message||"配置操作失败");
                const value=response.value;
                if(value?.entryId!==entryId||typeof value.revision!=="string")throw new Error("配置响应与当前插件不匹配");
                return value;
            };
            return {
                getSnapshot:()=>state,
                edit:(field,value)=>{if(!state.busy)update({draft:{...state.draft,[field]:value},error:""});},
                discard:()=>{if(!state.busy)update({draft:timeContextDraft(state.snapshot?.config),error:""});},
                load:async()=>{
                    if(!active||state.busy||connection.generation.getSnapshot()!==generation)return;
                    const token=++serial;abort=new AbortController();update({busy:true,error:""});
                    try {const snapshot=await call("pluginInventory.getConfig",{entryId},abort.signal);if(valid(token))update({snapshot,draft:state.snapshot?state.draft:timeContextDraft(snapshot.config),busy:false});}
                    catch(error){if(valid(token))update({busy:false,error:error.message});}
                },
                save:async()=>{
                    if(!active||state.busy||!state.snapshot||connection.generation.getSnapshot()!==generation)return;
                    let config;try{config=timeContextConfig(state.draft);}catch(error){update({error:error.message});return;}
                    if(timeContextSignature(config)===timeContextSignature(state.snapshot.config))return;
                    const token=++serial;abort=new AbortController();update({busy:true,error:""});
                    try {const snapshot=await call("pluginInventory.setConfig",{entryId,expectedRevision:state.snapshot.revision,config},abort.signal);if(valid(token))update({snapshot,draft:timeContextDraft(snapshot.config),busy:false});}
                    catch(error){if(valid(token))update({busy:false,error:error.message});}
                },
                dispose:()=>{active=false;serial++;abort?.abort();},
            };
        }
        function TimeContextConfigCard({connection,entryId}) {
            const generation=react.useSyncExternalStore(connection.generation.subscribe,connection.generation.getSnapshot);
            const owner=react.useRef(null),[state,setState]=react.useState({snapshot:null,draft:timeContextDraft(),busy:true,error:""});
            react.useEffect(()=>{
                const controller=createTimeContextConfigController(connection,entryId,next=>{if(owner.current===controller)setState(next);});
                owner.current=controller;setState(controller.getSnapshot());void controller.load();
                return()=>{controller.dispose();if(owner.current===controller)owner.current=null;};
            },[connection,entryId,generation]);
            let invalid="",dirty=JSON.stringify(state.draft)!==JSON.stringify(timeContextDraft(state.snapshot?.config));
            try{dirty=timeContextSignature(timeContextConfig(state.draft))!==timeContextSignature(state.snapshot?.config);}catch(error){invalid=error.message;}
            const h=react.createElement,field=(name,label,placeholder)=>h("label",{style:{display:"grid",gap:6,marginTop:10}},label,h("input",{type:"text",value:state.draft[name],placeholder,disabled:state.busy,onChange:event=>owner.current?.edit(name,event.target.value),"aria-label":label}));
            return h("section",{"aria-label":"时间上下文配置","aria-busy":state.busy},
                h("p",null,"默认每十分钟更新时间；间隔为 0 时在每个适用步骤更新。"),
                field("refreshIntervalMs","刷新间隔（毫秒）","600000"),field("timeZone","备用时区（IANA）","留空使用系统时区"),
                h("p",null,"留空使用默认值，保存配置保持当前启停状态。"),
                (invalid||state.error)&&h("p",{role:"alert"},invalid||state.error),
                h("button",{type:"button",disabled:state.busy||!state.snapshot||!dirty||!!invalid,onClick:()=>void owner.current?.save()},"保存配置"),
                h("button",{type:"button",disabled:state.busy||!dirty,onClick:()=>owner.current?.discard()},"取消修改"),
                h("button",{type:"button",disabled:state.busy,onClick:()=>void owner.current?.load()},"重新读取（保留草稿）"));
        }
		function PluginInventorySettingsTab({ list, setEnabled, cancel, canToggle, presetName, t, configConnection, loadScheduleManager }) {
			const sectionId = (0, react.useId)();
			const [request, setRequest] = (0, react.useState)(0);
			const [query, setQuery] = (0, react.useState)("");
			const [expanded, setExpanded] = (0, react.useState)(null);
			const [chosenPreset, setChosenPreset] = (0, react.useState)(null);
			const [switcherOpen, setSwitcherOpen] = (0, react.useState)(false);
			const [presetOpen, setPresetOpen] = (0, react.useState)(null);
			const [globalOpen, setGlobalOpen] = (0, react.useState)(null);
			const [state, setState] = (0, react.useState)({ status: "loading" });
			const [busy, setBusy] = (0, react.useState)(null);
			const [actionError, setActionError] = (0, react.useState)("");
			const togglePlugin = async entry => {
				if (busy !== null) return;
				setBusy(entry.entryId); setActionError("");
				try { await setEnabled(entry, !entry.enabled); setRequest(value => value + 1); }
				catch (error) { if(error.name!=="AbortError")setActionError(error.message || String(error)); setRequest(value => value + 1); }
				finally { setBusy(null); }
			};
			(0, react.useEffect)(() => {
				let current = true;
				Promise.resolve().then(() => list()).then((snapshot) => {
					if (current) setState({
						status: "ready",
						snapshot
					});
				}, () => {
					if (current) setState({ status: "error" });
				});
				return () => {
					current = false;
				};
			}, [list, request]);
			const normalizedQuery = query.trim().toLocaleLowerCase();
			const searching = normalizedQuery.length > 0;
			const snapshot = state.status === "ready" ? state.snapshot : void 0;
			const presets = snapshot?.agentPresets ?? [];
			const selected = presets.find((preset) => preset.id === chosenPreset) ?? fallbackPreset(presets);
			/** Presets that actually enable a module, keyed by module name. */
			const enabledIn = (0, react.useMemo)(() => {
				const found = /* @__PURE__ */ new Map();
				for (const preset of presets) for (const row of preset.rows) {
					if (row.enabled !== true) continue;
					const groups = found.get(row.moduleName);
					if (groups === void 0) found.set(row.moduleName, [preset]);
					else if (!groups.includes(preset)) groups.push(preset);
				}
				return found;
			}, [presets]);
			const entries = snapshot?.entries ?? [];
			const failedEntries = [];
			const regularEntries = [];
			for (const entry of entries) if (entry.fiberPhase === "failed") failedEntries.push(entry);
			else regularEntries.push(entry);
			const entryMatch = (entry) => matches(entry.moduleName, entry.entryId, normalizedQuery);
			const rowMatch = (row) => matches(row.moduleName, row.entryId, normalizedQuery);
			const filteredFailed = failedEntries.filter(entryMatch);
			const filteredRegular = regularEntries.filter(entryMatch);
			const globalCount = filteredFailed.length + filteredRegular.length;
			const selectedRows = selected === void 0 ? [] : selected.rows.filter(rowMatch);
			const otherPresetMatches = searching ? presets.filter((preset) => preset !== selected && preset.rows.some(rowMatch)) : [];
			const otherMatchCount = otherPresetMatches.reduce((total, preset) => total + preset.rows.filter(rowMatch).length, 0);
			const presetEffectiveOpen = searching || (presetOpen ?? true);
			const globalEffectiveOpen = searching || (globalOpen ?? presets.length === 0);
			const nothingMatches = searching && globalCount === 0 && selectedRows.length === 0 && otherPresetMatches.length === 0;
			const retry = () => {
				setState({ status: "loading" });
				setRequest((value) => value + 1);
			};
			const toggleRow = (key) => {
				setExpanded((current) => current === key ? null : key);
			};
			/** Trailing status and detail facts for one row of the selected preset. */
			const presetRowCard = (preset, row, index) => {
				const key = `preset:${preset.id}:${String(index)}`;
				const title = moduleShortName(row.moduleName);
				const failed = row.fiberPhase === "failed";
				const stateText = failed ? t("failedTag") : row.enabled === true ? t("enabledTag") : row.enabled === false ? t("disabledTag") : t("conditionalTag");
				const kind = failed ? "failed" : row.enabled === true ? "enabled" : row.enabled === false ? "disabled" : "conditional";
				return (0, react_jsx_runtime.jsx)(PluginCard, {
					rowKey: key,
					moduleName: row.moduleName,
					entryId: row.entryId,
					failed,
					expanded,
					onToggle: toggleRow,
					ariaLabel: `${title}, ${stateText}`,
					trailing: (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [row.enabled === true && !failed && row.fiberPhase !== null ? (0, react_jsx_runtime.jsx)(PhaseDot, {
						phase: row.fiberPhase,
						t
					}) : null, (0, react_jsx_runtime.jsx)(StateTag, {
						kind,
						label: stateText
					})] }),
					children: (0, react_jsx_runtime.jsx)(CardFacts, {
						moduleName: row.moduleName,
						moduleLabel: t("moduleLabel"),
						entryId: row.entryId,
						facts: [
							[t("fromPreset"), presetName(preset)],
							[t("configuration"), stateText],
							...row.fiberPhase === null ? [] : [[t("runtime"), phaseLabel(row.fiberPhase, t)]],
							...row.condition === void 0 ? [] : [[t("condition"), (0, react_jsx_runtime.jsx)("code", { children: row.condition }, "condition")]]
						]
					})
				}, key);
			};
			/** One global-plane row; a preset-provided row carries the presets that enable it. */
			const globalRowCard = (entry, providers) => {
				const key = `global:${entry.entryId}`;
				const title = moduleShortName(entry.moduleName);
				const failed = entry.fiberPhase === "failed";
				const stateText = failed ? t("failedTag") : providers !== void 0 ? t("presetEnabledTag") : t(entry.enabled ? "enabledTag" : "disabledTag");
				const kind = failed ? "failed" : providers !== void 0 ? "preset" : entry.enabled ? "enabled" : "disabled";
				return (0, react_jsx_runtime.jsx)(PluginCard, {
					rowKey: key,
					moduleName: entry.moduleName,
					entryId: entry.entryId,
                    control: canToggle(entry) ? (0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[
                        (0, react_jsx_runtime.jsx)("button", {
						type: "button", role: "switch", "aria-checked": entry.enabled,
						"aria-label": `${t("enablePlugin")} ${title}`, disabled: busy !== null,
						className: PluginInventorySettingsTab_module_css_default.toggle,
						onClick: () => void togglePlugin(entry),
						children: busy === entry.entryId ? t("changingPlugin") : t(entry.enabled ? "disablePlugin" : "enablePlugin")
					}),
                        busy===entry.entryId?(0,react_jsx_runtime.jsx)("button",{type:"button",className:PluginInventorySettingsTab_module_css_default.cancelButton,onClick:()=>void cancel().catch(error=>setActionError(error.message)),children:t("cancelPluginOperation")}):null
                    ]}):null,
					failed,
					expanded,
					onToggle: toggleRow,
					ariaLabel: `${title}, ${stateText}`,
					trailing: (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [entry.enabled && !failed && entry.fiberPhase !== null ? (0, react_jsx_runtime.jsx)(PhaseDot, {
						phase: entry.fiberPhase,
						t
					}) : null, (0, react_jsx_runtime.jsx)(StateTag, {
						kind,
						label: stateText
					})] }),
					children: (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[(0, react_jsx_runtime.jsx)(CardFacts, {
						moduleName: entry.moduleName,
						moduleLabel: t("moduleLabel"),
						entryId: entry.entryId,
						facts: providers !== void 0 ? [[t("configuration"), t("presetProvidedDetail")], [t("enabledIn"), (0, react_jsx_runtime.jsxs)("span", {
							className: PluginInventorySettingsTab_module_css_default.enabledIn,
							children: [(0, react_jsx_runtime.jsx)("span", { children: providers.map((preset) => presetName(preset)).join(" · ") }), (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: PluginInventorySettingsTab_module_css_default.jumpLink,
								onClick: () => {
									setChosenPreset(providers[0].id);
								},
								children: t("viewInPreset")
							})]
						})]] : [[t("configuration"), t(entry.enabled ? "enabledTag" : "disabledTag")], ...entry.enabled ? [[t("runtime"), phaseLabel(entry.fiberPhase, t)]] : []]
					}),configConnection&&["dsh-time-context","@deepseek-ai/dsh-time-context"].includes(entry.moduleName)?(0,react_jsx_runtime.jsx)(TimeContextConfigCard,{connection:configConnection,entryId:entry.entryId},entry.entryId):null,
                        loadScheduleManager&&["dsh-schedule","@deepseek-ai/dsh-schedule"].includes(entry.moduleName)?(0,react_jsx_runtime.jsx)(ScheduleManagerEntry,{loadScheduleManager},entry.entryId):null]})
				}, key);
			};
			return (0, react_jsx_runtime.jsxs)("div", {
				className: PluginInventorySettingsTab_module_css_default.section,
				"aria-busy": state.status === "loading",
				children: [
					actionError ? (0, react_jsx_runtime.jsx)("p", {role: "alert", className: PluginInventorySettingsTab_module_css_default.failure, children: actionError}) : null,
					state.status === "loading" ? (0, react_jsx_runtime.jsx)("p", {
						className: PluginInventorySettingsTab_module_css_default.status,
						children: t("loading")
					}) : null,
					state.status === "error" ? (0, react_jsx_runtime.jsxs)("div", {
						className: PluginInventorySettingsTab_module_css_default.failure,
						children: [(0, react_jsx_runtime.jsx)("p", {
							role: "alert",
							children: t("error")
						}), (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: retry,
							children: t("retry")
						})]
					}) : null,
					snapshot !== void 0 ? (0, react_jsx_runtime.jsxs)("div", {
						className: PluginInventorySettingsTab_module_css_default.catalog,
						children: [
							(0, react_jsx_runtime.jsxs)("label", {
								className: PluginInventorySettingsTab_module_css_default.search,
								children: [
									(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconSearchOutline16, { "aria-hidden": "true" }),
									(0, react_jsx_runtime.jsx)("span", {
										className: PluginInventorySettingsTab_module_css_default.visuallyHidden,
										children: t("search")
									}),
									(0, react_jsx_runtime.jsx)("input", {
										type: "search",
										value: query,
										placeholder: t("search"),
										"aria-label": t("search"),
										onChange: (event) => {
											setQuery(event.currentTarget.value);
										}
									})
								]
							}),
							entries.length === 0 && presets.length === 0 ? (0, react_jsx_runtime.jsx)("p", {
								className: PluginInventorySettingsTab_module_css_default.status,
								children: t("empty")
							}) : null,
							nothingMatches ? (0, react_jsx_runtime.jsx)("p", {
								className: PluginInventorySettingsTab_module_css_default.status,
								children: t("emptySearch")
							}) : null,
							selected !== void 0 ? (0, react_jsx_runtime.jsxs)("section", {
								className: PluginInventorySettingsTab_module_css_default.group,
								"data-plugin-scope": "preset",
								"data-preset-id": selected.id,
								children: [
									(0, react_jsx_runtime.jsxs)("div", {
										className: PluginInventorySettingsTab_module_css_default.groupTitleRow,
										children: [(0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: PluginInventorySettingsTab_module_css_default.groupToggle,
											"aria-expanded": presetEffectiveOpen,
											"aria-controls": `${sectionId}-preset`,
											onClick: () => {
												setPresetOpen(!presetEffectiveOpen);
											},
											children: [(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutline14, {
												className: PluginInventorySettingsTab_module_css_default.chevron,
												size: 12,
												"aria-hidden": "true"
											}), (0, react_jsx_runtime.jsx)("span", {
												className: PluginInventorySettingsTab_module_css_default.groupTitle,
												children: t("presetTitle")
											})]
										}), (0, react_jsx_runtime.jsx)("div", {
											className: PluginInventorySettingsTab_module_css_default.headerEnd,
											children: (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
												open: switcherOpen,
												onClose: () => {
													setSwitcherOpen(false);
												},
												items: presets.map((preset) => ({
													id: preset.id,
													label: presetLabel(preset, t, presetName)
												})),
												selectedId: selected.id,
												onSelect: (id) => {
													setSwitcherOpen(false);
													setChosenPreset(id);
												},
												align: "end",
												portal: true,
												anchor: (0, react_jsx_runtime.jsxs)("button", {
													type: "button",
													className: PluginInventorySettingsTab_module_css_default.switcher,
													"aria-haspopup": "menu",
													"aria-expanded": switcherOpen,
													"aria-label": t("switcherLabel"),
													onClick: () => {
														setSwitcherOpen((value) => !value);
													},
													children: [(0, react_jsx_runtime.jsx)("span", {
														className: PluginInventorySettingsTab_module_css_default.switcherLabel,
														children: presetLabel(selected, t, presetName)
													}), (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutline14, {
														className: PluginInventorySettingsTab_module_css_default.chevron,
														"aria-hidden": "true"
													})]
												})
											})
										})]
									}),
									(0, react_jsx_runtime.jsxs)("p", {
										className: PluginInventorySettingsTab_module_css_default.groupSub,
										children: [t("presetSubtitle"), (0, react_jsx_runtime.jsx)("span", {
											"data-preset-plugin-count": selectedRows.length,
											children: ` · ${String(selectedRows.length)} ${t("countUnit")}`
										})]
									}),
									presetEffectiveOpen ? (0, react_jsx_runtime.jsxs)("div", {
										id: `${sectionId}-preset`,
										className: PluginInventorySettingsTab_module_css_default.groupBody,
										children: [
											selected.broken !== void 0 ? (0, react_jsx_runtime.jsx)("p", {
												className: PluginInventorySettingsTab_module_css_default.brokenNote,
												role: "alert",
												children: selected.broken
											}) : null,
											selectedRows.length > 0 ? (0, react_jsx_runtime.jsx)("ul", {
												className: PluginInventorySettingsTab_module_css_default.cards,
												children: selectedRows.map((row, index) => presetRowCard(selected, row, index))
											}) : null,
											otherMatchCount > 0 ? (0, react_jsx_runtime.jsxs)("p", {
												className: PluginInventorySettingsTab_module_css_default.hint,
												children: [t("matchesInOtherPresets", { count: String(otherMatchCount) }), otherPresetMatches.map((preset) => (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: PluginInventorySettingsTab_module_css_default.jumpLink,
													onClick: () => {
														setChosenPreset(preset.id);
													},
													children: presetName(preset)
												}, preset.id))]
											}) : null
										]
									}) : null
								]
							}) : null,
							entries.length > 0 ? (0, react_jsx_runtime.jsxs)("section", {
								className: PluginInventorySettingsTab_module_css_default.group,
								"data-plugin-scope": "global",
								children: [
									(0, react_jsx_runtime.jsx)("div", {
										className: PluginInventorySettingsTab_module_css_default.groupTitleRow,
										children: (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: PluginInventorySettingsTab_module_css_default.groupToggle,
											"aria-expanded": globalEffectiveOpen,
											"aria-controls": `${sectionId}-global`,
											onClick: () => {
												setGlobalOpen(!globalEffectiveOpen);
											},
											children: [(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutline14, {
												className: PluginInventorySettingsTab_module_css_default.chevron,
												size: 12,
												"aria-hidden": "true"
											}), (0, react_jsx_runtime.jsx)("span", {
												className: PluginInventorySettingsTab_module_css_default.groupTitle,
												children: t("globalTitle")
											})]
										})
									}),
									(0, react_jsx_runtime.jsxs)("p", {
										className: PluginInventorySettingsTab_module_css_default.groupSub,
										children: [
											t("globalSubtitle"),
											(0, react_jsx_runtime.jsx)("span", {
												"data-plugin-count": globalCount,
												children: ` · ${String(globalCount)} ${t("countUnit")}`
											}),
											filteredFailed.length > 0 ? (0, react_jsx_runtime.jsxs)("span", {
												className: PluginInventorySettingsTab_module_css_default.failedCount,
												children: [
													filteredFailed.length,
													" ",
													t("failedCountLabel")
												]
											}) : null
										]
									}),
									globalEffectiveOpen && globalCount > 0 ? (0, react_jsx_runtime.jsxs)("ul", {
										className: PluginInventorySettingsTab_module_css_default.cards,
										id: `${sectionId}-global`,
										children: [filteredFailed.map((entry) => globalRowCard(entry)), filteredRegular.map((entry) => globalRowCard(entry, entry.enabled ? void 0 : enabledIn.get(entry.moduleName)))]
									}) : null
								]
							}) : null
						]
					}) : null
				]
			});
		}
		//#endregion
		//#region lib/types/client/locales.js
		/** Copy dictionaries for the plugin inventory Settings section. */
		/** Simplified Chinese dictionary and key source of truth. */
		const zh = {
			tab: "插件列表",
			loading: "正在读取插件…",
			error: "暂时无法读取插件。",
			retry: "重试",
			search: "搜索插件",
			empty: "暂无插件。",
			emptySearch: "没有匹配的插件。",
			presetTitle: "会话插件",
			presetSubtitle: "由 Agent 预设按会话组成",
			countUnit: "个",
			switcherLabel: "选择要查看的 Agent 预设",
			presetOptionDefault: "{name}（默认）",
			presetOptionBroken: "{name}（加载失败）",
			globalTitle: "全局插件",
			globalSubtitle: "系统与所有会话共用",
			presetProvidedDetail: "全局已停用，由 Agent 预设按会话提供",
			enabledIn: "启用于",
			viewInPreset: "去预设分组查看",
			matchesInOtherPresets: "其他预设中还有 {count} 个匹配：",
			failedCountLabel: "个失败",
			enabledTag: "已启用",
			disabledTag: "已停用",
			conditionalTag: "条件启用",
			presetEnabledTag: "预设中启用",
			failedTag: "启动失败",
			moduleLabel: "完整名称",
			fromPreset: "来自",
			condition: "禁用条件",
			configuration: "配置状态",
			runtime: "运行状态",
			unobserved: "未运行",
			pending: "等待依赖",
			loadingPhase: "加载中",
			active: "运行中",
			failed: "启动失败",
			unloading: "卸载中"
		};
		/** English dictionary checked against the Chinese key set. */
		const en = {
			tab: "Plugin list",
			loading: "Reading plugins…",
			error: "Plugins are temporarily unavailable.",
			retry: "Retry",
			search: "Search plugins",
			empty: "No plugins are available.",
			emptySearch: "No matching plugins.",
			presetTitle: "Session plugins",
			presetSubtitle: "Composed per session by agent presets",
			countUnit: "plugins",
			switcherLabel: "Choose the agent preset to inspect",
			presetOptionDefault: "{name} (default)",
			presetOptionBroken: "{name} (failed to load)",
			globalTitle: "Global plugins",
			globalSubtitle: "Shared by the system and every session",
			presetProvidedDetail: "Disabled globally; agent presets provide it per session",
			enabledIn: "Enabled in",
			viewInPreset: "View in the preset group",
			matchesInOtherPresets: "{count} more matches in other presets: ",
			failedCountLabel: "failed",
			enabledTag: "Enabled",
			disabledTag: "Disabled",
			conditionalTag: "Conditional",
			presetEnabledTag: "Enabled via presets",
			failedTag: "Failed",
			moduleLabel: "Module",
			fromPreset: "From",
			condition: "Disabled when",
			configuration: "Configuration",
			runtime: "Status",
			unobserved: "Not running",
			pending: "Waiting for dependencies",
			loadingPhase: "Loading",
			active: "Running",
			failed: "Failed to start",
			unloading: "Unloading"
		};
		//#endregion
		//#region lib/types/client/index.js
		/** Read-only Host plugin inventory registered into Web Settings. */
		/** Dictionary namespace owned by this plugin. */
		const NS = "settings.pluginInventory";
		Object.assign(zh, { enablePlugin: "启动插件", disablePlugin: "关闭插件", changingPlugin: "正在切换…", cancelPluginOperation:"取消" });
		Object.assign(en, { enablePlugin: "Enable plugin", disablePlugin: "Disable plugin", changingPlugin: "Applying…", cancelPluginOperation:"Cancel" });
        async function requestPluginOperation(input) {
            const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000);
            try {const response=await fetch("/__dsh-plugin-manager",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input),signal:abort.signal});const value=await response.json();if(!response.ok)throw new Error(value.error||"插件操作失败");return value;}
            finally {clearTimeout(timer);}
        }
        function createPluginController(ctx,request=requestPluginOperation) {
            const catalog=(window.__DSH_BOOT__?.availableEntries||window.__DSH_BOOT__?.entries||[]).filter(row=>row.manageable===true),byName=new Map(catalog.map(row=>[row.id,row]));
            // Host Loader names and entry ids retain their persisted identities;
            // the browser bundle graph has one canonical id for these built-ins.
            const clientName=name=>{
                if(byName.has(name))return name;
                const canonical={"@deepseek-ai/dsh-schedule":"dsh-schedule","@deepseek-ai/dsh-time-context":"dsh-time-context","@deepseek-ai/dsh-auto-review":"dsh-auto-review"}[name];
                return canonical&&byName.has(canonical)?canonical:name;
            };
            const ordered=[],visited=new Set();
            const visit=row=>{if(visited.has(row.id))return;visited.add(row.id);for(const id of row.inject||[])if(byName.has(clientName(id)))visit(byName.get(clientName(id)));ordered.push(row);};catalog.forEach(visit);
            let active=null,closed=false,generation=0,lastSignature="",repairPending=false;
            const failures=new Map((globalThis.__DSH_PLUGIN_FAILURES__||[]).map(row=>[row.id,row.message]));
            const aborted=()=>Object.assign(new Error("插件操作已取消"),{name:"AbortError"});
            const rawList=async()=>{const result=await ctx.remote.pluginInventory.list();if(!result.ok)throw new Error(result.error.message);return result.value;};
            const clientEntry=name=>[...ctx.loader.entries()].find(entry=>clientName(entry.options.name)===clientName(name));
            const unavailable=snapshot=>{const missing=new Set(snapshot.entries.filter(row=>!row.enabled).map(row=>clientName(row.moduleName)));let previous=-1;while(previous!==missing.size){previous=missing.size;for(const row of catalog)if((row.inject||[]).some(id=>missing.has(clientName(id))))missing.add(row.id);}return missing;};
            const project=snapshot=>{const missing=unavailable(snapshot);return {...snapshot,entries:snapshot.entries.map(row=>{const name=clientName(row.moduleName);return byName.has(name)?{...row,fiberPhase:missing.has(name)?null:failures.has(name)?"failed":["pending","loading","active","failed",null,"unloading"][clientEntry(name)?.fiber?.state]??null}:row;})};};
            const repairLate=()=>{if(closed)return;if(active){repairPending=true;return;}void rawList().then(snapshot=>reconcile(snapshot)).catch(()=>{});};
            const wait=(work,signal)=>new Promise((resolve,reject)=>{
                let settled=false,timer;
                const finish=(error,value)=>{if(settled)return;settled=true;clearTimeout(timer);signal?.removeEventListener("abort",cancel);error?reject(error):resolve(value);};
                const cancel=()=>finish(aborted());
                timer=setTimeout(()=>finish(new Error("浏览器插件操作超时")),15000);
                signal?.addEventListener("abort",cancel,{once:true});
                Promise.resolve(work).then(value=>{if(settled){repairLate();return;}finish(null,value);},error=>{if(!settled)finish(error);else repairLate();});
                if(signal?.aborted)cancel();
            });
            const ensureBundle=async(row,signal)=>{
                if(ctx.modules.loadCache.has(row.id))return;
                const url=new URL(row.url,window.location.href);if(url.origin!==window.location.origin||!url.pathname.startsWith("/plugins/external/"))throw new Error("插件资源地址无效");
                await new Promise((resolve,reject)=>{
                    const script=document.createElement("script");script.src=url.href;
                    const finish=error=>{clearTimeout(timer);signal?.removeEventListener("abort",cancel);script.onload=script.onerror=null;script.remove();error?reject(error):resolve();};
                    const cancel=()=>finish(aborted()),timer=setTimeout(()=>finish(new Error("插件加载超时")),15000);
                    script.onload=()=>finish();script.onerror=()=>finish(new Error(`插件资源加载失败：${row.id}`));signal?.addEventListener("abort",cancel,{once:true});
                    if(signal?.aborted){cancel();return;}document.head.appendChild(script);
                });
            };
            const reconcile=async(snapshot,{signal,strict=false,scope}={})=>{
                const revision=++generation,missing=unavailable(snapshot),errors=[];
                const check=()=>{if(closed||revision!==generation||signal?.aborted)throw aborted();};
                const apply=async(row,disable)=>{
                    check();let entry=clientEntry(row.id);
                    if(disable){if(entry&&(!entry.options.disabled||entry.fiber&&entry.fiber.state!==4))await wait(entry.update({disabled:true},true),signal);failures.delete(row.id);check();return;}
                    if(!strict&&failures.has(row.id))return;
                    if(!entry){await ensureBundle(row,signal);check();const key=await wait(ctx.loader.create({name:row.id}),signal);entry=ctx.loader.resolve(key);}
                    else if(entry.options.disabled)await wait(entry.update({disabled:false}),signal);
                    check();if(entry.fiber?.state!==2)await wait(entry._await(),signal);check();
                    if(entry.fiber?.state!==2)throw new Error(`插件未启动：${row.id}`);failures.delete(row.id);
                };
                for(const row of [...ordered].reverse().filter(row=>missing.has(row.id)&&(!scope||scope.has(row.id)))){try{await apply(row,true);}catch(error){if(error.name==="AbortError")throw error;failures.set(row.id,error.message);errors.push(error);}}
                for(const row of ordered.filter(row=>!missing.has(row.id)&&(!scope||scope.has(row.id)))){try{await apply(row,false);}catch(error){if(error.name==="AbortError")throw error;failures.set(row.id,error.message);errors.push(error);}}
                if(strict&&errors.length)throw errors[0];return project(snapshot);
            };
            const cancel=async()=>{if(!active)return;active.abort.abort();if(active.id)await request({action:"cancel",operationId:active.id});};
            ctx.effect?.(()=>()=>{closed=true;generation++;if(active){active.abort.abort();if(active.id)void request({action:"cancel",operationId:active.id}).catch(()=>{});}},"plugin enablement lifecycle");
            return {
                canToggle:entry=>byName.has(clientName(entry.moduleName)),cancel,
                list:async()=>{const snapshot=await rawList();const signature=JSON.stringify(snapshot.entries.map(row=>[row.entryId,row.moduleName,row.enabled]));if(!active&&signature!==lastSignature){lastSignature=signature;void reconcile(snapshot).catch(()=>{});}return project(snapshot);},
                setEnabled:async(entry,enabled)=>{
                    if(active)throw new Error("另一项插件启停操作正在执行");const name=clientName(entry.moduleName);if(!byName.has(name))throw new Error("此组件由运行配置管理");
                    const scope=new Set([name]);let count=-1;while(count!==scope.size){count=scope.size;for(const row of catalog)if((row.inject||[]).some(id=>scope.has(clientName(id))))scope.add(row.id);}const previousFailures=new Map(failures);const run={id:null,abort:new AbortController()};active=run;generation++;let clientWork=null,clientSent=false;
                    try {
                        let operation=(await request({action:enabled?"enable":"disable",spec:entry.entryId,clientAck:true})).operation;run.id=operation.operationId;
                        if(run.abort.signal.aborted)await request({action:"cancel",operationId:run.id});
                        for(;;){
                            if(operation.phase==="awaiting-client"&&!clientSent){clientSent=true;clientWork=(async()=>{
                                try{await reconcile(await rawList(),{signal:run.abort.signal,strict:true,scope});await request({action:"client-result",operationId:run.id,ok:true});}
                                catch(error){await request({action:"client-result",operationId:run.id,ok:false,error:error.message}).catch(()=>{});}
                            })();}
                            if(["succeeded","failed","cancelled","interrupted","recovery-required"].includes(operation.phase)){
                                if(operation.phase!=="succeeded"){run.abort.abort();if(clientWork)await wait(clientWork).catch(()=>{});for(const id of scope){if(previousFailures.has(id))failures.set(id,previousFailures.get(id));else failures.delete(id);}await reconcile(await rawList(),{scope}).catch(()=>{});if(operation.phase==="cancelled")throw aborted();throw new Error(operation.error||"插件启停失败");}
                                lastSignature="";return operation.result;
                            }
                            await new Promise(resolve=>setTimeout(resolve,50));operation=(await request({action:"status",operationId:run.id})).operation;
                        }
                    } catch(error) {if(run.id&&error.name!=="AbortError")await request({action:"cancel",operationId:run.id}).catch(()=>{});throw error;}
                    finally {if(active===run)active=null;lastSignature="";if(repairPending){repairPending=false;repairLate();}}
                }
            };
        }

//#region Plugin center detail (host plugin entry)
		const PmDetailDefaultArt = ({ size = 28 }) => react.createElement("svg", { width: size, height: size, viewBox: "0 0 36 36", fill: "none", "aria-hidden": true },
			react.createElement("path", { d: "M24.6294 8.63696C26.2862 8.63705 27.6294 9.98016 27.6294 11.637V12.7825C27.6292 14.4391 26.2861 15.7824 24.6294 15.7825H23.4839C22.6519 15.7825 21.5454 16.3459 21.5454 17.1778V18.1573C21.5454 18.7757 22.216 19.1966 22.8345 19.1965H24.6294C26.2861 19.1965 27.6292 20.5398 27.6294 22.1965V23.9924C27.6292 25.6491 26.2861 26.9924 24.6294 26.9924H22.8345C21.1778 26.9924 19.8347 25.649 19.8345 23.9924V22.1965C19.8345 21.7148 19.4957 21.2327 19.014 21.2327H16.4792C15.7975 21.2327 15.3374 22.0061 15.3374 22.6877V23.8333C15.3373 25.49 13.9942 26.8333 12.3374 26.8333H11.1919C9.53509 26.8333 8.19198 25.49 8.19189 23.8333V22.6877C8.19189 21.0309 9.53504 19.6877 11.1919 19.6877H12.3374C13.1964 19.6877 14.3999 19.0959 14.3999 18.2369V16.0185C14.3999 14.9518 15.2646 14.0872 16.3312 14.0872H19.435C20.0596 14.0872 20.484 13.4071 20.4839 12.7825V11.637C20.4839 9.98011 21.827 8.63696 23.4839 8.63696H24.6294ZM13.4116 11.2468C13.4116 12.6882 12.2431 13.8567 10.8018 13.8567C9.36037 13.8567 8.19189 12.6882 8.19189 11.2468C8.19189 9.80544 9.36037 8.63696 10.8018 8.63696C12.2431 8.63696 13.4116 9.80544 13.4116 11.2468Z", fill: "#54ECE7" }));
		function PluginCenterPluginDetail(props) {
			const h = react.createElement;
			const chinese = (document.documentElement.lang || navigator.language || "zh").toLowerCase().startsWith("zh");
			const entryId = props.entryId;
			const [state, setState] = react.useState({ status: "loading" });
			const [request, setRequest] = react.useState(0);
			const [busy, setBusy] = react.useState(false);
			const [actionError, setActionError] = react.useState("");
			react.useEffect(() => {
				let alive = true;
				setState({ status: "loading" });
				Promise.resolve().then(() => props.list()).then((snapshot) => {
					if (alive) setState({ status: "ready", entries: snapshot && snapshot.entries || [] });
				}, () => { if (alive) setState({ status: "error" }); });
				return () => { alive = false; };
			}, [props.list, entryId, request]);
			react.useEffect(() => {
				const onChange = () => setRequest((value) => value + 1);
				window.addEventListener("dsh-plugin-center-changed", onChange);
				return () => window.removeEventListener("dsh-plugin-center-changed", onChange);
			}, []);
			const entry = state.status === "ready" ? state.entries.find((row) => row.entryId === entryId) : undefined;
			const enabled = entry && entry.enabled === true;
			const toggleable = Boolean(entry && props.canToggle && props.canToggle(entry));
			const toggle = async () => {
				if (!entry || busy) return;
				setBusy(true); setActionError("");
				try {
					await props.setEnabled(entry, !entry.enabled);
					try { window.dispatchEvent(new CustomEvent("dsh-plugin-center-changed")); } catch {}
					setRequest((value) => value + 1);
				} catch (error) {
					if (error && error.name !== "AbortError") setActionError(error.message || String(error));
					setRequest((value) => value + 1);
				} finally { setBusy(false); }
			};
			const cancel = () => { Promise.resolve(props.cancel && props.cancel()).catch((error) => setActionError(error && error.message || String(error))); };
			const phase = entry && entry.fiberPhase;
			const phaseText = phase === "failed" ? (chinese ? "异常" : "Failed") : !enabled ? (chinese ? "未运行" : "Not running") : phase === "active" ? (chinese ? "运行中" : "Running") : phase === "loading" ? (chinese ? "加载中" : "Loading") : phase === "pending" ? (chinese ? "等待依赖" : "Waiting for dependencies") : phase === "unloading" ? (chinese ? "卸载中" : "Unloading") : (chinese ? "未运行" : "Not running");
			const statusText = enabled ? (chinese ? "已启用" : "Enabled") : (chinese ? "已停用" : "Disabled");
			return h("div", { className: "dshPmDetailInner" },
				h("div", { className: "dshPmDetailHead" }, h("span", { className: "dshPmDetailArt" }, h(PmDetailDefaultArt, { size: 28 }))),
				h("div", { className: "dshPmDetailMain" },
					h("h1", { className: "dshPmDetailTitle" }, props.title || (entry && entry.moduleName) || entryId),
					props.description ? h("p", { className: "dshPmDetailDesc" }, props.description) : null),
				state.status === "loading" ? h("p", { className: "dshPmMuted", role: "status" }, chinese ? "正在读取插件…" : "Reading plugin…") : null,
				state.status === "error" ? h("p", { className: "dshPmError", role: "alert" }, chinese ? "读取插件信息失败" : "Could not read the plugin") : null,
				entry ? h("section", { className: "dshPmDetailSection" },
					h("h2", { className: "dshPmSectionTitle" }, chinese ? "插件状态" : "Status"),
					h("div", { className: "dshPmField" }, h("span", { className: "dshPmFieldLabel" }, chinese ? "配置" : "Configuration"), h("span", { className: "dshPmFieldValue" }, statusText)),
					h("div", { className: "dshPmField" }, h("span", { className: "dshPmFieldLabel" }, chinese ? "运行时" : "Runtime"), h("span", { className: "dshPmFieldValue" }, phaseText)),
					h("div", { className: "dshPmField" }, h("span", { className: "dshPmFieldLabel" }, chinese ? "包名" : "Package"), h("span", { className: "dshPmFieldValue dshPmMono" }, entry.moduleName)),
					h("div", { className: "dshPmField" }, h("span", { className: "dshPmFieldLabel" }, chinese ? "入口" : "Entry"), h("span", { className: "dshPmFieldValue dshPmMono" }, entry.entryId)),
					actionError ? h("p", { className: "dshPmError", role: "alert" }, actionError) : null,
					toggleable ? h("div", { className: "dshPmActions" },
						h("button", { type: "button", className: "dshPmBtn dshPmBtnPrimary", disabled: busy, onClick: () => { void toggle(); } }, busy ? (chinese ? "正在处理…" : "Working…") : enabled ? (chinese ? "停用" : "Disable") : (chinese ? "启用" : "Enable")),
						busy ? h("button", { type: "button", className: "dshPmBtn", onClick: cancel }, chinese ? "取消" : "Cancel") : null) : h("p", { className: "dshPmMuted" }, chinese ? "此组件由运行配置管理，无法在界面中启停。" : "Managed by the runtime profile; it cannot be switched here.")
				) : null,
				entry && props.configConnection && ["dsh-time-context", "@deepseek-ai/dsh-time-context"].includes(entry.moduleName) ? h(TimeContextConfigCard, { connection: props.configConnection, entryId: entry.entryId }) : null,
				entry && props.loadScheduleManager && ["dsh-schedule", "@deepseek-ai/dsh-schedule"].includes(entry.moduleName) ? h(ScheduleManagerEntry, { loadScheduleManager: props.loadScheduleManager }) : null);
		}
		//#endregion
        function LazyScheduleManager({loadScheduleManager}) {
            const [loaded,setLoaded]=react.useState(null),[error,setError]=react.useState(""),[retry,setRetry]=react.useState(0);
            react.useEffect(()=>{const abort=new AbortController();setLoaded(null);setError("");Promise.resolve().then(()=>loadScheduleManager(abort.signal)).then(value=>{if(!abort.signal.aborted)setLoaded(value);},error=>{if(!abort.signal.aborted)setError(error.message);});return()=>abort.abort();},[loadScheduleManager,retry]);
            const chinese=(document.documentElement.lang||navigator.language||"zh").startsWith("zh");
            if(error)return react.createElement("div",null,react.createElement("p",{role:"alert"},error),react.createElement("button",{onClick:()=>setRetry(value=>value+1)},chinese?"重试":"Retry"));
            return loaded?react.createElement(loaded.Component,{services:loaded.services}):react.createElement("p",{role:"status"},chinese?"正在读取提醒…":"Loading reminders…");
        }
        function ScheduleManagerEntry({loadScheduleManager}) {
            const [open,setOpen]=react.useState(false),chinese=(document.documentElement.lang||navigator.language||"zh").startsWith("zh");
            return react.createElement("section",null,react.createElement("button",{type:"button","aria-expanded":open,onClick:()=>setOpen(value=>!value)},chinese?"管理提醒":"Manage reminders"),open&&react.createElement(LazyScheduleManager,{loadScheduleManager}));
        }
        function createScheduleManagerLoader(ctx,controller) {
            let services;
            return async signal=>{
                const aborted=()=>{if(signal.aborted)throw Object.assign(new Error("Cancelled"),{name:"AbortError"});};
                aborted();
                const row=(window.__DSH_BOOT__?.availableEntries||window.__DSH_BOOT__?.entries||[]).find(row=>row.id==="dsh-schedule");
                if(!row)throw new Error("Reminder management is unavailable.");
                const url=new URL(row.url,window.location.href);
                if(url.origin!==window.location.origin||!url.pathname.startsWith("/plugins/external/"))throw new Error("Invalid reminder module address.");
                // Loading a display module never creates or enables a Host or client Loader entry.
                await ctx.modules.arrive({...row,url:url.href});aborted();
                const module=await ctx.modules.import(row.id);aborted();
                services??=module.servicesFor(ctx,controller);
                return {Component:module.ScheduleManager,services};
            };
        }
		/** Services required by the Settings registration and generated Remote face. */
		const inject = [
			"modules",
			"slots",
			"locale",
			"remote",
			"connection",
			"sessions",
			"workspaces",
			"layout",
			"remote.pluginInventory"
		];
		/** Contribute the lazy inventory tab to the Plugins settings section. */
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "ui-settings-plugin-inventory: dictionaries");
			const t = ctx.locale.bind(NS);
			const controller = createPluginController(ctx);
			const loadScheduleManager = createScheduleManagerLoader(ctx,controller);
			const scheduleLabel = () => (document.documentElement.lang||navigator.language||"zh").startsWith("zh")?"提醒":"Reminders";
			ctx.slots.inject("main",()=>ctx.slots.register({name:"main",key:"reminders"},()=>react.createElement(LazyScheduleManager,{loadScheduleManager})));
			const RemindersIcon=({size=16})=>react.createElement("svg",{width:size,height:size,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1,"aria-hidden":true},react.createElement("path",{key:0,d:"M4.09372 11.9895L3.11865 14.0387",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}),react.createElement("path",{key:1,d:"M12.1392 11.9895L13.1143 14.0387",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}),react.createElement("path",{key:2,d:"M8.11646 4.78442V8.03442L10.6165 9.53442",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}),react.createElement("path",{key:3,d:"M8.11646 13.4094C11.154 13.4094 13.6165 10.947 13.6165 7.90942C13.6165 4.87186 11.154 2.40942 8.11646 2.40942C5.07889 2.40942 2.61646 4.87186 2.61646 7.90942C2.61646 10.947 5.07889 13.4094 8.11646 13.4094Z",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}),react.createElement("path",{key:4,d:"M1.75952 4.74323C2.30657 3.65639 3.12646 2.73047 4.12926 2.05542",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}),react.createElement("path",{key:5,d:"M14.3345 4.74323C13.7874 3.65639 12.9675 2.73047 11.9647 2.05542",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}));
			ctx.slots.inject("sidebar.panellist",()=>ctx.slots.register({name:"sidebar.panellist",id:"reminders",order:12,label:scheduleLabel},props=>react.createElement(RemindersIcon,{size:props?.size})));
			ctx.slots.inject("settings.section",()=>ctx.slots.register({name:"settings.section",id:"reminders",order:66,label:scheduleLabel},()=>react.createElement(LazyScheduleManager,{loadScheduleManager})));
			ctx.effect(()=>ctx.on("schedule/open-manager",()=>ctx.layout?.selectPanel("reminders")),"reminders: navigation");
			const agentPresetCopy = ctx.locale.bind("settings.agentPreset");
			const presetName = (preset) => presetDisplayText(preset, agentPresetCopy).name;
			const injected = () => ({
				...controller,
				configConnection:ctx.connection,
				loadScheduleManager,
				presetName
			});
            ctx.slots.inject("plugin-center.inventory",()=>ctx.slots.register({name:"plugin-center.inventory",locale:NS,inject:injected},PluginInventorySettingsTab));
            ctx.slots.inject("plugin-center.item",()=>ctx.slots.register({name:"plugin-center.item",locale:NS,inject:injected},PluginCenterPluginDetail));
			ctx.slots.inject("settings.plugins.tab", () => ctx.slots.register({
				name: "settings.plugins.tab",
				id: "all",
				order: 10,
				label: () => t("tab"),
				locale: NS,
				inject: injected
			}, PluginInventorySettingsTab));
		}
		//#endregion
		exports.NS = NS;
		exports.createPluginController = createPluginController;
		exports.createTimeContextConfigController = createTimeContextConfigController;
		exports.TimeContextConfigCard = TimeContextConfigCard;
		exports.LazyScheduleManager = LazyScheduleManager;
		exports.createScheduleManagerLoader = createScheduleManagerLoader;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map
