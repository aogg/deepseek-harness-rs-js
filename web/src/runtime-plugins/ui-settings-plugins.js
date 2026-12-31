window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-client-ui-settings-plugins",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let _deepseek_ai_dsh_client_ui_slots = require("@deepseek-ai/dsh-client-ui-slots");
		let react_jsx_runtime = require("react/jsx-runtime");
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let _deepseek_ai_dsh_client_runtime_client = require("@deepseek-ai/dsh-client-runtime/client");
		//#region \0dsh-css:D:\HermesTemp\deepseek-harness\packages\client\ui-settings-plugins\src\client\fields.module.css.mjs
		const css$2 = ".KMY8pG_field{flex-direction:column;gap:6px;padding:12px 0;display:flex}.KMY8pG_field+.KMY8pG_field{border-top:1px solid var(--dsw-alias-border-l2)}.KMY8pG_head{align-items:center;gap:8px;display:flex}.KMY8pG_label{min-width:0;color:var(--dsw-alias-label-primary);flex:1;font-size:13px;font-weight:500;line-height:1.5}.KMY8pG_badges{align-items:center;gap:8px;display:inline-flex}.KMY8pG_badge{white-space:nowrap;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary);border-radius:999px;padding:1px 8px;font-size:11px;font-weight:500;line-height:17px}.KMY8pG_badgeMuted{white-space:nowrap;color:var(--dsw-alias-label-tertiary);border-radius:999px;padding:1px 8px;font-size:11px;line-height:17px}.KMY8pG_reset{font:inherit;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;padding:0;font-size:12px;line-height:1.5}.KMY8pG_reset:hover:not(:disabled){color:var(--dsw-alias-label-primary)}.KMY8pG_reset:disabled{cursor:default}.KMY8pG_input{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);height:34px;font:inherit;color:var(--dsw-alias-label-primary);border-radius:8px;padding:0 12px;font-size:13px;line-height:1.5}.KMY8pG_input:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:none}.KMY8pG_input:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}.KMY8pG_inputInvalid{border-color:var(--dsw-alias-label-error);}.KMY8pG_invalid{color:var(--dsw-alias-label-error);margin:0;font-size:12px;line-height:1.5}.KMY8pG_hint{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:1.5}";
		const tagId$2 = "@deepseek-ai/dsh-client-ui-settings-plugins/fields.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$2) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-settings-plugins";
			tag.dataset.pluginCss = tagId$2;
			tag.textContent = css$2;
			document.head.appendChild(tag);
		}
		var fields_module_css_default = {
			"badgeMuted": "KMY8pG_badgeMuted",
			"head": "KMY8pG_head",
			"input": "KMY8pG_input",
			"badges": "KMY8pG_badges",
			"invalid": "KMY8pG_invalid",
			"hint": "KMY8pG_hint",
			"badge": "KMY8pG_badge",
			"label": "KMY8pG_label",
			"inputInvalid": "KMY8pG_inputInvalid",
			"field": "KMY8pG_field",
			"reset": "KMY8pG_reset"
		};
		//#endregion
		//#region lib/types/client/fields.js
		/**
		* Hand-written controls for the plugin configuration forms. Each renders one
		* field's label, its staged text, whether saving would leave an override, and
		* — when one stands — the reset that stages a clear back to the composition
		* layer. Nothing here writes: a control reports what the user typed, and the
		* card's save is the single point where a draft becomes a document mutation.
		*/
		/**
		* A staged value field. `numeric` only hints the keypad: which drafts a field
		* accepts is decided by its spec, so the control never silently rewrites what
		* the user typed.
		* @param props - the field's copy, its staged text, and the edit actions.
		* @returns the labelled control.
		*/
		function ValueField(props) {
			return (0, react_jsx_runtime.jsxs)("div", {
				className: fields_module_css_default.field,
				children: [
					(0, react_jsx_runtime.jsxs)("div", {
						className: fields_module_css_default.head,
						children: [(0, react_jsx_runtime.jsx)("label", {
							className: fields_module_css_default.label,
							htmlFor: props.id,
							children: props.label
						}), props.overridden ? (0, react_jsx_runtime.jsxs)("span", {
							className: fields_module_css_default.badges,
							children: [(0, react_jsx_runtime.jsx)("span", {
								className: fields_module_css_default.badge,
								children: props.overriddenLabel
							}), (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: fields_module_css_default.reset,
								disabled: props.disabled,
								onClick: props.onReset,
								children: props.resetLabel
							})]
						}) : null]
					}),
					(0, react_jsx_runtime.jsx)("input", {
						id: props.id,
						className: props.invalid ? fields_module_css_default.inputInvalid : fields_module_css_default.input,
						type: "text",
						...props.numeric === true ? { inputMode: "numeric" } : {},
						...props.invalid ? { "aria-invalid": true } : {},
						value: props.text,
						placeholder: props.placeholder ?? "",
						disabled: props.disabled,
						onChange: (event) => {
							props.onEdit(event.target.value);
						}
					}),
					(0, react_jsx_runtime.jsx)("p", {
						className: props.invalid ? fields_module_css_default.invalid : fields_module_css_default.hint,
						children: props.invalid ? props.invalidLabel : props.hint
					})
				]
			});
		}
		/**
		* A write-only credential control. The value never rides a response, so the
		* control reports only whether one is configured and starts blank; a blank
		* draft writes nothing, which keeps the stored key rather than clearing it.
		* @param props - the field's copy, its staged text, and the configured state.
		* @returns the labelled control.
		*/
		function SecretField(props) {
			return (0, react_jsx_runtime.jsxs)("div", {
				className: fields_module_css_default.field,
				children: [
					(0, react_jsx_runtime.jsxs)("div", {
						className: fields_module_css_default.head,
						children: [(0, react_jsx_runtime.jsx)("label", {
							className: fields_module_css_default.label,
							htmlFor: props.id,
							children: props.label
						}), (0, react_jsx_runtime.jsx)("span", {
							className: fields_module_css_default.badges,
							children: (0, react_jsx_runtime.jsx)("span", {
								className: props.configured ? fields_module_css_default.badge : fields_module_css_default.badgeMuted,
								children: props.stateLabel
							})
						})]
					}),
					(0, react_jsx_runtime.jsx)("input", {
						id: props.id,
						className: fields_module_css_default.input,
						type: "password",
						autoComplete: "new-password",
						value: props.text,
						disabled: props.disabled,
						onChange: (event) => {
							props.onEdit(event.target.value);
						}
					}),
					(0, react_jsx_runtime.jsx)("p", {
						className: fields_module_css_default.hint,
						children: props.hint
					})
				]
			});
		}
		/**
		* A boolean switch field. The staged value is the string "true"/"false" so it
		* round-trips through the shared staged-text form contract like other fields.
		* @param props - label, staged state and toggle/reset callbacks.
		* @returns the labelled switch control.
		*/
		function BooleanField(props) {
			return (0, react_jsx_runtime.jsxs)("div", {
				className: fields_module_css_default.field,
				children: [
					(0, react_jsx_runtime.jsxs)("div", {
						className: fields_module_css_default.head,
						children: [
							(0, react_jsx_runtime.jsx)("span", {
								className: fields_module_css_default.label,
								children: props.label
							}),
							props.overridden ? (0, react_jsx_runtime.jsxs)("span", {
								className: fields_module_css_default.badges,
								children: [(0, react_jsx_runtime.jsx)("span", {
									className: fields_module_css_default.badge,
									children: props.overriddenLabel
								}), (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: fields_module_css_default.reset,
									disabled: props.disabled,
									onClick: props.onReset,
									children: props.resetLabel
								})]
							}) : null,
							(0, react_jsx_runtime.jsx)("button", {
								type: "button",
								role: "switch",
								id: props.id,
								"aria-label": props.label,
								"aria-checked": props.checked,
								disabled: props.disabled,
								className: "dshSettingsSwitch",
								onClick: () => {
									props.onToggle(!props.checked);
								},
								children: (0, react_jsx_runtime.jsx)("span", {
									className: "dshSettingsSwitchThumb"
								})
							})
						]
					}),
					(0, react_jsx_runtime.jsx)("p", {
						className: fields_module_css_default.hint,
						children: props.hint
					})
				]
			});
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/clsx@2.1.1/node_modules/clsx/dist/clsx.mjs
		function r(e) {
			var t, f, n = "";
			if ("string" == typeof e || "number" == typeof e) n += e;
			else if ("object" == typeof e) if (Array.isArray(e)) {
				var o = e.length;
				for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
			} else for (f in e) e[f] && (n && (n += " "), n += f);
			return n;
		}
		function clsx() {
			for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
			return n;
		}
		//#endregion
		//#region \0dsh-css:D:\HermesTemp\deepseek-harness\packages\client\ui-settings-plugins\src\client\PluginCard.module.css.mjs
		const css$1 = ".RyFx_G_card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);border-radius:12px;list-style:none;transition:border-color .16s,background .16s}.RyFx_G_card:hover{border-color:var(--dsw-alias-label-dimmed)}.RyFx_G_cardOpen{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-label-dimmed)}.RyFx_G_header{appearance:none;width:100%;font:inherit;color:inherit;text-align:left;cursor:pointer;background:0 0;border:0;border-radius:12px;align-items:center;gap:12px;padding:14px 16px;display:flex}.RyFx_G_header:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}.RyFx_G_headText{flex-direction:column;flex:1;gap:4px;min-width:0;display:flex}.RyFx_G_name{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:600;line-height:1.4}.RyFx_G_description{color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:1.5}.RyFx_G_chevron{color:var(--dsw-alias-label-tertiary);flex:none;transition:transform .16s}.RyFx_G_chevronOpen{transform:rotate(180deg)}.RyFx_G_body{border-top:1px solid var(--dsw-alias-border-l2);margin:0 16px;padding-bottom:8px}.RyFx_G_readOnly{color:var(--dsw-alias-label-tertiary);margin:12px 0 0;font-size:12px;line-height:1.5}.RyFx_G_pending{white-space:nowrap;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary);border-radius:999px;flex:none;padding:1px 8px;font-size:11px;font-weight:500;line-height:17px}.RyFx_G_footer{border-top:1px solid var(--dsw-alias-border-l2);justify-content:flex-end;align-items:center;gap:8px;padding:12px 0 4px;display:flex}.RyFx_G_failed{min-width:0;color:var(--dsw-alias-label-error);flex:1;margin:0;font-size:12px;line-height:1.5}.RyFx_G_discard,.RyFx_G_save{appearance:none;font:inherit;cursor:pointer;border:1px solid #0000;border-radius:8px;padding:5px 14px;font-size:13px;line-height:1.5}.RyFx_G_discard{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);background:0 0}.RyFx_G_discard:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-dimmed)}.RyFx_G_save{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-3)}.RyFx_G_discard:disabled,.RyFx_G_save:disabled{opacity:.4;cursor:default}.RyFx_G_discard:focus-visible,.RyFx_G_save:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}";
		const tagId$1 = "@deepseek-ai/dsh-client-ui-settings-plugins/PluginCard.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-settings-plugins";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var PluginCard_module_css_default = {
			"description": "RyFx_G_description",
			"cardOpen": "RyFx_G_cardOpen",
			"name": "RyFx_G_name",
			"header": "RyFx_G_header",
			"save": "RyFx_G_save",
			"card": "RyFx_G_card",
			"discard": "RyFx_G_discard",
			"body": "RyFx_G_body",
			"readOnly": "RyFx_G_readOnly",
			"failed": "RyFx_G_failed",
			"chevron": "RyFx_G_chevron",
			"footer": "RyFx_G_footer",
			"pending": "RyFx_G_pending",
			"chevronOpen": "RyFx_G_chevronOpen",
			"headText": "RyFx_G_headText"
		};
		//#endregion
		//#region lib/types/client/PluginCard.js
		/**
		* One plugin's card: a header naming the plugin and what its settings govern,
		* disclosing that plugin's controls in place, with the save that writes them.
		*
		* The header is its own button rather than a shared disclosure row because a
		* card stacks its name over its description, while that row lays the two side
		* by side — the layout, not the behavior, is what differs. Disclosure is
		* card-local state: which card a user has open is a reading gesture, not
		* something the Host or the section has any stake in. Staged edits outlive
		* collapsing, so the header marks a card holding unsaved edits.
		*
		* A card renders nothing while its namespace is unavailable: a deployment that
		* does not compose the owning plugin should show no trace of it, rather than a
		* disabled card the user cannot act on.
		*/
		/**
		* Render one plugin card.
		* @param props - the plugin's copy keys, its form state, and its controls.
		* @returns the card, or nothing when the namespace is unavailable.
		*/
		function PluginCard(props) {
			const [open, setOpen] = (0, react.useState)(() => Boolean(props.initialOpen));
			const { state } = props;
			if (!state.available) return null;
			const title = props.t(props.titleKey);
			const blocked = !state.dirty || state.invalid || state.saving;
			return (0, react_jsx_runtime.jsxs)("li", {
				className: clsx(PluginCard_module_css_default.card, open && PluginCard_module_css_default.cardOpen),
				children: [(0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: PluginCard_module_css_default.header,
					"aria-expanded": open,
					"aria-label": `${props.t(open ? "collapse" : "expand")}: ${title}`,
					onClick: () => {
						setOpen(!open);
					},
					children: [
						(0, react_jsx_runtime.jsxs)("span", {
							className: PluginCard_module_css_default.headText,
							children: [(0, react_jsx_runtime.jsx)("span", {
								className: PluginCard_module_css_default.name,
								children: title
							}), (0, react_jsx_runtime.jsx)("span", {
								className: PluginCard_module_css_default.description,
								children: props.t(props.descriptionKey)
							})]
						}),
						state.dirty ? (0, react_jsx_runtime.jsx)("span", {
							className: PluginCard_module_css_default.pending,
							children: props.t("unsaved")
						}) : null,
						(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutline14, { className: clsx(PluginCard_module_css_default.chevron, open && PluginCard_module_css_default.chevronOpen) })
					]
				}), open ? (0, react_jsx_runtime.jsxs)("div", {
					className: PluginCard_module_css_default.body,
					children: [
						!state.writable ? (0, react_jsx_runtime.jsx)("p", {
							className: PluginCard_module_css_default.readOnly,
							role: "status",
							children: props.t("readOnly")
						}) : null,
						props.children,
						(0, react_jsx_runtime.jsxs)("div", {
							className: PluginCard_module_css_default.footer,
							children: [
								state.failed ? (0, react_jsx_runtime.jsx)("p", {
									className: PluginCard_module_css_default.failed,
									role: "status",
									children: props.t("saveFailed")
								}) : null,
								(0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: PluginCard_module_css_default.discard,
									disabled: !state.dirty || state.saving,
									onClick: props.onDiscard,
									children: props.t("discard")
								}),
								(0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: PluginCard_module_css_default.save,
									disabled: blocked,
									onClick: props.onSave,
									children: props.t(state.saving ? "saving" : "save")
								})
							]
						})
					]
				}) : null]
			});
		}
		//#endregion
		//#region lib/types/client/AgentLoopCard.js
		/**
		* Render the agent-loop card.
		* @param props - locale copy, the card snapshot, and its form actions.
		* @returns the card.
		*/
		function AgentLoopCard(props) {
			const { t } = props;
			const state = props.useAgentLoopCard((snapshot) => snapshot);
			return (0, react_jsx_runtime.jsx)(PluginCard, {
				t,
				titleKey: "agentLoopTitle",
				descriptionKey: "agentLoopDescription",
				initialOpen: props.initialOpen,
				state,
				onSave: props.save,
				onDiscard: props.discard,
				children: (0, react_jsx_runtime.jsx)(ValueField, {
					id: "plugin-config-agent-loop-parallel",
					label: t("agentLoopMaxParallel"),
					hint: t("agentLoopMaxParallelHint"),
					overriddenLabel: t("overridden"),
					resetLabel: t("reset"),
					invalidLabel: t("invalidNumber"),
					numeric: true,
					disabled: !state.writable,
					...state.maxParallelToolCalls,
					onEdit: (text) => {
						props.edit("maxParallelToolCalls", text);
					},
					onReset: () => {
						props.resetField("maxParallelToolCalls");
					}
				})
			});
		}
		//#endregion
		//#region lib/types/client/BashCard.js
		/**
		* Render the shell card.
		* @param props - locale copy, the card snapshot, and its form actions.
		* @returns the card.
		*/
		function BashCard(props) {
			const { t } = props;
			const state = props.useBashCard((snapshot) => snapshot);
			const disabled = !state.writable;
			return (0, react_jsx_runtime.jsxs)(PluginCard, {
				t,
				titleKey: "bashTitle",
				descriptionKey: "bashDescription",
				initialOpen: props.initialOpen,
				state,
				onSave: props.save,
				onDiscard: props.discard,
				children: [(0, react_jsx_runtime.jsx)(ValueField, {
					id: "plugin-config-bash-timeout",
					label: t("bashTimeoutMs"),
					hint: t("bashTimeoutMsHint"),
					overriddenLabel: t("overridden"),
					resetLabel: t("reset"),
					invalidLabel: t("invalidNumber"),
					numeric: true,
					disabled,
					...state.timeoutMs,
					onEdit: (text) => {
						props.edit("timeoutMs", text);
					},
					onReset: () => {
						props.resetField("timeoutMs");
					}
				}), (0, react_jsx_runtime.jsx)(ValueField, {
					id: "plugin-config-bash-output",
					label: t("bashMaxOutputBytes"),
					hint: t("bashMaxOutputBytesHint"),
					overriddenLabel: t("overridden"),
					resetLabel: t("reset"),
					invalidLabel: t("invalidNumber"),
					numeric: true,
					disabled,
					...state.maxOutputBytes,
					onEdit: (text) => {
						props.edit("maxOutputBytes", text);
					},
					onReset: () => {
						props.resetField("maxOutputBytes");
					}
				})]
			});
		}
		//#endregion
		//#region \0dsh-css:D:\HermesTemp\deepseek-harness\packages\client\ui-settings-plugins\src\client\PluginsSettingsSection.module.css.mjs
		const css = ".-FWsIq_section{max-width:760px;color:var(--dsw-alias-label-primary);flex-direction:column;gap:12px;display:flex}.-FWsIq_heading{margin:0;font-size:18px;font-weight:600}.-FWsIq_intro{color:var(--dsw-alias-label-tertiary);margin:0;font-size:13px}.-FWsIq_tabs{border-bottom:1px solid var(--dsw-alias-border-l2);align-items:flex-end;gap:22px;margin-top:2px;display:flex}.-FWsIq_tab{color:var(--dsw-alias-label-tertiary);font:inherit;cursor:pointer;background:0 0;border:0;padding:7px 1px 9px;font-size:13px;line-height:20px;position:relative}.-FWsIq_tab:hover,.-FWsIq_tab[data-active=true]{color:var(--dsw-alias-label-primary)}.-FWsIq_tab[data-active=true]:after,.-FWsIq_tab:focus-visible:after{background:var(--dsw-alias-label-primary);content:\"\";border-radius:2px 2px 0 0;height:2px;position:absolute;bottom:-1px;left:0;right:0}.-FWsIq_tab:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px;color:var(--dsw-alias-label-primary);border-radius:2px}.-FWsIq_panel{min-width:0;padding-top:2px}.-FWsIq_cards{flex-direction:column;gap:10px;margin:0;padding:0;list-style:none;display:flex}.-FWsIq_empty{color:var(--dsw-alias-label-tertiary);margin:0;font-size:13px}";
		const tagId = "@deepseek-ai/dsh-client-ui-settings-plugins/PluginsSettingsSection.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-settings-plugins";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var PluginsSettingsSection_module_css_default = {
			"tab": "-FWsIq_tab",
			"cards": "-FWsIq_cards",
			"panel": "-FWsIq_panel",
			"empty": "-FWsIq_empty",
			"heading": "-FWsIq_heading",
			"intro": "-FWsIq_intro",
			"section": "-FWsIq_section",
			"tabs": "-FWsIq_tabs"
		};
		//#endregion
		//#region lib/types/client/ConfigurablePluginsTab.js
		/** Render cards registered by plugins that expose editable settings. */
		function ConfigurablePluginsTab({ t, renderSlot, cardCount }) {
			return cardCount === 0 ? (0, react_jsx_runtime.jsx)("p", {
				className: PluginsSettingsSection_module_css_default.empty,
				children: t("empty")
			}) : (0, react_jsx_runtime.jsx)("ul", {
				className: PluginsSettingsSection_module_css_default.cards,
				children: renderSlot("settings.plugin.item", {})
			});
		}
		//#endregion
		//#region lib/types/client/PluginsSettingsSection.js
		/** Plugins settings section: localized tabs around feature-owned pages. */
		/** Render one Plugins page whose contents arrive from feature-owned tabs. */
		const pluginCenterControlsCss=".dshPluginCenter{box-sizing:border-box;width:100%;min-width:0;max-width:100%;flex:1 1 auto;height:100%;overflow-y:auto;overflow-x:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:32px clamp(20px,4vw,48px) 48px}.dshPluginCenter *,.dshPluginCenter *::before,.dshPluginCenter *::after{box-sizing:border-box}.dshPluginCenterInner{width:auto;max-width:960px;min-width:0;margin:0 auto;display:flex;flex-direction:column;gap:24px}.dshPluginCenterHeader{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.dshPluginCenterHeader h1{margin:0;font-size:16px;font-weight:600;line-height:24px;color:var(--dsw-alias-label-primary)}.dshPluginCenterHeader p{margin:4px 0 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary)}.dshPluginCenterActions{display:flex;align-items:center;gap:8px;flex:none}.dshPluginCenterInventory{width:100%;min-width:0;display:flex;flex-direction:column}.dshPluginBtn{display:inline-flex;align-items:center;justify-content:center;gap:4px;box-sizing:border-box;height:36px;padding:0 14px;border-radius:var(--dsw-radius-md,12px);border:.5px solid transparent;background:transparent;box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;line-height:22px;cursor:pointer;white-space:nowrap}.dshPluginBtn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.dshPluginBtn:active:not(:disabled){background:var(--dsw-alias-interactive-bg-active)}.dshPluginBtn:disabled{opacity:.4;cursor:default}.dshPluginBtnPrimary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);box-shadow:none}.dshPluginBtnPrimary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}.dshPluginCenter :focus-visible,.dshPluginMarket :focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.dshPluginInstall{box-sizing:border-box;display:flex;flex-direction:column;align-items:stretch;gap:12px;padding:16px 18px!important;margin:0!important;max-width:none!important;border:.5px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);font:inherit;line-height:1.5}.dshPluginInstall h3{font-size:14px;font-weight:500;line-height:20px;margin:0}.dshPluginInstall button{align-self:flex-start}.dshPluginInstall>div{align-self:flex-start}.dshPluginInstall p{margin:0;color:var(--dsw-alias-label-tertiary);font-size:12.5px;line-height:18px}.dshPluginInstall label{display:flex;flex-direction:column;align-items:stretch;gap:4px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}.dshPluginInstall :is(input:not([type=checkbox]),select,textarea),.dshPluginMarket :is(input:not([type=checkbox]),select,textarea){box-sizing:border-box;width:100%;max-width:100%;min-height:34px;padding:0 10px;font:inherit;font-size:13px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);border:.5px solid var(--dsw-alias-border-l2);border-radius:8px;outline:none}.dshPluginInstall textarea,.dshPluginMarket textarea{padding:8px 10px;line-height:1.5;resize:vertical}.dshPluginInstall select:not([multiple]):not([size]),.dshPluginMarket select:not([multiple]):not([size]){-webkit-appearance:none;appearance:none;height:36px;padding:0 28px 0 10px!important;background-color:var(--dsw-alias-bg-layer-1)!important;border-radius:var(--dsw-radius-md,12px)!important;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 4.25 6 7.75l3.5-3.5' fill='none' stroke='%238e8e93' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 9px center!important;background-size:12px 12px!important;background-repeat:no-repeat!important;cursor:pointer}.dshPluginInstall select:disabled,.dshPluginMarket select:disabled{opacity:.45;cursor:default}.dshPluginInstall :is(input,select,textarea):focus-visible,.dshPluginMarket :is(input,select,textarea):focus-visible{border-color:var(--dsw-alias-state-business-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary) 18%,transparent)}.dshPluginInstall [role=alert],.dshPluginMarket [role=alert]{color:var(--dsw-alias-state-error-primary)}.dshPluginInstall pre{margin:0;padding:10px 12px;border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);font-family:var(--ds-font-family-code);font-size:12px;line-height:18px}.dshPluginMarket{box-sizing:border-box;display:flex;flex-direction:column;gap:14px;max-width:960px;width:100%;padding:0;margin:0;color:var(--dsw-alias-label-primary)}.dshPluginMarket h3{font-size:16px;font-weight:500;line-height:24px;margin:0}.dshPluginMarket p{margin:0;color:var(--dsw-alias-label-tertiary);font-size:12.5px;line-height:18px}.dshPluginMarketToolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.dshPluginMarketToolbar input{flex:1 1 220px;width:auto}.dshPluginMarketList{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:2px}.dshPluginMarketRow{display:flex;gap:14px;align-items:center;padding:10px;border-radius:14px;transition:background .14s}.dshPluginMarketRow:hover{background:var(--dsw-alias-interactive-bg-hover)}.dshPluginMarketIcon{width:42px;height:42px;border:.5px solid var(--dsw-alias-border-l2);border-radius:12px;object-fit:cover;flex:none;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-secondary)}.dshPluginMarketMain{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.dshPluginMarketMain strong{font-size:14px;font-weight:500;line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dshPluginMarketMeta{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere}.dshPluginMarketDesc{margin:4px 0 0!important;color:var(--dsw-alias-label-secondary)!important;font-size:13px!important;line-height:20px!important}.dshPluginMarketTags{display:flex;gap:8px;flex-wrap:wrap;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);margin-top:2px}.dshPluginMarketTags .warn{color:var(--dsw-alias-state-error-primary)}.dshPluginMarketActions{display:flex;gap:6px;flex:none;align-items:center}.dshPluginMarketDetail{margin-top:10px;padding:14px;border:.5px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-3)}.dshPluginMarketDetail pre{margin:8px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;max-height:360px;overflow:auto;font:inherit;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}@media(max-width:640px){.dshPluginCenter{padding:20px 16px 32px}.dshPluginCenterInner{gap:18px}.dshPluginInstall{padding:14px!important}}";
		const pluginCenterWorkspaceCss = ".dshPmPage{position:relative;box-sizing:border-box;display:flex;flex-direction:column;width:100%;min-width:0;max-width:100%;flex:1 1 auto;height:100%;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px}\n.dshPmPage *,.dshPmPage *::before,.dshPmPage *::after{box-sizing:border-box}\n.dshPmBar{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:8px 16px;border-bottom:.5px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-base);z-index:5}\n.dshPmTitle{margin:0;display:flex;align-items:center;height:36px;font-size:16px;font-weight:500;line-height:24px;color:var(--dsw-alias-label-primary)}\n.dshPmToolbar{display:flex;align-items:center;justify-content:flex-end;gap:12px;min-width:0}\n.dshPmBtn{display:inline-flex;align-items:center;justify-content:center;gap:4px;box-sizing:border-box;height:32px;padding:0 12px;border:.5px solid transparent;border-radius:var(--dsw-radius-md,12px);background:transparent;box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;cursor:pointer;white-space:nowrap}\n.dshPmBtn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}\n.dshPmBtn:active:not(:disabled){background:var(--dsw-alias-interactive-bg-active)}\n.dshPmBtn:disabled{opacity:.4;cursor:default}\n.dshPmBtnPrimary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);box-shadow:none;border-color:transparent}\n.dshPmBtnPrimary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}\n.dshPmPage :focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}\n.dshPmIcon{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;flex:none}\n.dshPmIcon svg{display:block}\n.dshPmIconSpin{animation:dshPmSpin .9s linear infinite}\n@keyframes dshPmSpin{to{transform:rotate(360deg)}}\n.dshPmAddGroup{position:relative;display:inline-flex;flex:none;align-items:stretch}\n.dshPmAddMain{border-top-right-radius:0;border-bottom-right-radius:0}\n.dshPmAddMore{width:32px;padding:0;border-left:.5px solid color-mix(in srgb,var(--dsw-alias-label-primary-foreground) 30%,transparent);border-top-left-radius:0;border-bottom-left-radius:0}\n.dshPmMenu{position:absolute;top:calc(100% + 6px);right:0;z-index:30;min-width:216px;padding:6px;border:.5px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-base));box-shadow:0 8px 24px rgba(0,0,0,.12);display:flex;flex-direction:column;gap:2px}\n.dshPmMenuItem{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;height:34px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;text-align:start;cursor:pointer;white-space:nowrap}\n.dshPmMenuItem:hover{background:var(--dsw-alias-interactive-bg-hover)}\n.dshPmBody{flex:1 1 auto;min-height:0;min-width:0;display:grid;grid-template-columns:236px minmax(0,1fr)}\n.dshPmNav{min-width:0;min-height:0;display:flex;flex-direction:column;border-right:.5px solid var(--dsw-alias-border-l3);padding-left:10px;box-sizing:border-box}\n.dshPmSearchHeader{flex:none;padding:14px 10px 14px 0;border-bottom:.5px solid var(--dsw-alias-border-l3)}\n.dshPmSearchField{display:flex;align-items:center;height:32px;margin:0 4px;width:calc(100% - 8px);padding:0 4px 0 0;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md,12px);background:transparent;color:var(--dsw-alias-label-caption);box-sizing:border-box}\n.dshPmSearchLeading{display:inline-flex;flex:none;align-items:center;justify-content:center;width:28px;height:32px;color:var(--dsw-alias-label-tertiary)}\n.dshPmSearchInput{flex:1;width:0;min-width:0;margin-left:-2px;padding:0;border:0;outline:none;background:transparent;font:inherit;font-size:13px;line-height:18px;color:var(--dsw-alias-label-primary)}\n.dshPmSearchInput::placeholder{color:var(--dsw-alias-label-tertiary)}\n.dshPmSearchClear{display:inline-flex;flex:none;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}\n.dshPmSearchClear:hover{background:var(--dsw-alias-interactive-bg-hover)}\n.dshPmScroll{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 10px 24px 0}\n.dshPmGroup{min-width:0;width:100%}\n.dshPmGroup+.dshPmGroup{margin-top:24px}\n.dshPmGroupHeader{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 6px 8px}\n.dshPmGroupHeading{margin:0;font-size:14px;line-height:20px;font-weight:400;color:var(--dsw-alias-label-tertiary)}\n.dshPmEntries{display:flex;flex-direction:column;gap:2px}\n.dshPmEntryRow{position:relative;display:flex;align-items:center}\n.dshPmEntry{width:100%;min-width:0;display:flex;align-items:center;gap:6px;box-sizing:border-box;min-height:34px;padding:5px 6px;border:0;border-radius:var(--dsw-radius-md,12px);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:400;line-height:22px;text-align:start;cursor:pointer}\n.dshPmEntry:hover,.dshPmEntry[aria-current=\"page\"]{background-color:var(--dsw-alias-interactive-bg-hover)}\n.dshPmEntryIcon{position:relative;display:flex;flex:none;align-items:center;justify-content:center;width:24px;height:24px}\n.dshPmEntryIcon svg{display:block;width:22px;height:22px}\n.dshPmEntryIcon[data-muted=\"true\"]{opacity:.65}\n.dshPmEntryLabel{min-width:0;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.dshPmEntryRow[data-enabled=\"false\"] .dshPmEntryLabel{color:var(--dsw-alias-label-tertiary)}\n.dshPmExpand{box-sizing:border-box;width:100%;height:28px;margin-top:2px;padding:0 6px;border:0;border-radius:var(--dsw-radius-sm,8px);background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:12px;line-height:20px;text-align:start;cursor:pointer}\n.dshPmExpand:hover{color:var(--dsw-alias-label-secondary)}\n.dshPmSearchEmpty{margin:0 6px;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px}\n.dshPmDetail{min-width:0;min-height:0;overflow-y:auto;box-sizing:border-box;padding:32px 40px 40px;display:flex;flex-direction:column}\n.dshPmDetail[data-empty=\"true\"]{justify-content:center;align-items:center;padding-bottom:calc(24px + 8vh)}\n.dshPmDetailInner{width:100%;max-width:960px;min-width:0;margin:0 auto;display:flex;flex-direction:column}\n.dshPmEmpty{display:flex;flex-direction:column;align-items:center;text-align:center;color:var(--dsw-alias-label-tertiary)}\n.dshPmEmptyArt{flex:none;width:120px;height:120px;margin-bottom:12px;background:url(\"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQ4IiBoZWlnaHQ9IjE0OCIgdmlld0JveD0iMCAwIDE0OCAxNDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKC02IDApIiBkPSJNMTMuNTY2NyA2My41MTcxQzkuODY2NjYgNDMuMTY3MSAyNS4yODMzIDI0LjA1MDUgNDcuNDgzMyAyMi44MTcxQzY5LjY4MzMgMjEuNTgzOCA4Mi4wMTY3IDM4Ljg1MDUgODMuODY2NyA1OS4yMDA1Qzg1LjcxNjcgNzkuNTUwNSA2OS42ODMzIDkzLjczMzggNDcuNDgzMyA5NC4zNTA1QzI1LjI4MzMgOTQuOTY3MSAxNy4yNjY3IDgzLjg2NzEgMTMuNTY2NyA2My41MTcxWiIgZmlsbD0iI0Y1RjdGQSIvPgo8cGF0aCBkPSJNNzAuMyA1NS41MDAzQzg4LjE4MzMgNDQuNDAwMyAxMTYuNTUgNTYuMTE3IDEzMC4xMTcgNzQuNjE3QzE0NC45MTcgOTQuOTY2OSAxMzQuNDMzIDExNy4xNjcgMTE0LjA4MyAxMjIuMUM5My4xMTY3IDEyNy42NSA2OS4wNjY3IDExNy4xNjcgNjQuMTMzMyA5OC4wNTAzQzU5LjIgODAuMTY3IDU3LjM1IDY0LjEzMzYgNzAuMyA1NS41MDAzWiIgZmlsbD0iI0Y1RjdGQSIvPgo8cGF0aCBkPSJNNzUuMjMzMyAxMzUuMDVDOTcuMzcwNyAxMzUuMDUgMTE1LjMxNyAxMzMuOTQ1IDExNS4zMTcgMTMyLjU4M0MxMTUuMzE3IDEzMS4yMjEgOTcuMzcwNyAxMzAuMTE2IDc1LjIzMzMgMTMwLjExNkM1My4wOTU5IDEzMC4xMTYgMzUuMTUgMTMxLjIyMSAzNS4xNSAxMzIuNTgzQzM1LjE1IDEzMy45NDUgNTMuMDk1OSAxMzUuMDUgNzUuMjMzMyAxMzUuMDVaIiBmaWxsPSIjRURGMEY0Ii8+CjxwYXRoIGQ9Ik0yNC41NTczIDQ0LjQ2MzRMMzguNTI1MiA0Mi4wMDA1TDM3Ljk4OTggMzguOTY0QzM3LjEwMjcgMzMuOTMzMiA0MC40NjIxIDI5LjEzNTQgNDUuNDkzIDI4LjI0ODNDNTAuNTIzOCAyNy4zNjEzIDU1LjMyMTYgMzAuNzIwNyA1Ni4yMDg3IDM1Ljc1MTZMNTYuNzQ0MSAzOC43ODhMNjkuNDk3NCAzNi41MzkzQzczLjUyMTkgMzUuODI5NyA3Ny4zNjAzIDM4LjUxNzMgNzguMDY5OSA0Mi41NDE5TDgwLjYzOTkgNTcuMTE3TDc3LjYwMzQgNTcuNjUyNUM3Mi41NzI2IDU4LjUzOTUgNjkuMjEzMSA2My4zMzczIDcwLjEwMDIgNjguMzY4MkM3MC45ODczIDczLjM5OSA3NS43ODUxIDc2Ljc1ODUgODAuODE1OSA3NS44NzE0TDgzLjg1MjQgNzUuMzM2TDg3LjE3MiA5NC4xNjIyQzg3Ljg4MTYgOTguMTg2OCA4NS4xOTQgMTAyLjAyNSA4MS4xNjk0IDEwMi43MzVMNjYuNTk0MyAxMDUuMzA1TDY2LjA1ODkgMTAyLjI2OEM2NS4xNzE4IDk3LjIzNzQgNjAuMzc0IDkzLjg3OCA1NS4zNDMxIDk0Ljc2NTFDNTAuMzEyMyA5NS42NTIxIDQ2Ljk1MjggMTAwLjQ1IDQ3LjgzOTkgMTA1LjQ4MUw0OC4zNzUzIDEwOC41MTdMMzYuMjI5NCAxMTAuNjU5QzMyLjIwNDggMTExLjM2OSAyOC4zNjY0IDEwOC42ODEgMjcuNjU2OCAxMDQuNjU2TDI0Ljk3OTcgODkuNDczOUwyMS45NDMyIDkwLjAwOTNDMTYuOTEyNCA5MC44OTY0IDEyLjExNDYgODcuNTM3IDExLjIyNzUgODIuNTA2MUMxMC4zNDA0IDc3LjQ3NTIgMTMuNjk5OSA3Mi42Nzc1IDE4LjczMDcgNzEuNzkwNEwyMS43NjcyIDcxLjI1NUwxOC41NTQ3IDUzLjAzNkMxNy44NDUxIDQ5LjAxMTUgMjAuNTMyOCA0NS4xNzMxIDI0LjU1NzMgNDQuNDYzNFoiIGZpbGw9IiNDQUQyREIiLz4KPHBhdGggZD0iTTYxLjY2NjcgNTYuNzM0Mkg3My4zODM0VjUzLjAzNDJDNzMuMzgzNCA0Ny45MjU3IDc3LjUyNDkgNDMuNzg0MiA4Mi42MzM0IDQzLjc4NDJDODcuNzQxOSA0My43ODQyIDkxLjg4MzQgNDcuOTI1NyA5MS44ODM0IDUzLjAzNDJWNTYuNzM0MkgxMDguNTMzQzExMi42MiA1Ni43MzQyIDExNS45MzMgNjAuMDQ3NSAxMTUuOTMzIDY0LjEzNDJWNzcuNzAwOEgxMTkuNjMzQzEyNC43NDIgNzcuNzAwOCAxMjguODgzIDgxLjg0MjQgMTI4Ljg4MyA4Ni45NTA4QzEyOC44ODMgOTIuMDU5MyAxMjQuNzQyIDk2LjIwMDggMTE5LjYzMyA5Ni4yMDA4SDExNS45MzNWMTEyLjIzNEMxMTUuOTMzIDExNi4zMjEgMTEyLjYyIDExOS42MzQgMTA4LjUzMyAxMTkuNjM0SDkzLjExNjdWMTE1LjkzNEM5My4xMTY3IDExMC44MjYgODguOTc1MiAxMDYuNjg0IDgzLjg2NjcgMTA2LjY4NEM3OC43NTgyIDEwNi42ODQgNzQuNjE2NyAxMTAuODI2IDc0LjYxNjcgMTE1LjkzNFYxMTkuNjM0SDYxLjY2NjdDNTcuNTgwMSAxMTkuNjM0IDU0LjI2NjcgMTE2LjMyMSA1NC4yNjY3IDExMi4yMzRWOTcuNDM0Mkg1MC41NjY3QzQ1LjQ1ODIgOTcuNDM0MiA0MS4zMTY3IDkzLjI5MjYgNDEuMzE2NyA4OC4xODQyQzQxLjMxNjcgODMuMDc1NyA0NS40NTgyIDc4LjkzNDIgNTAuNTY2NyA3OC45MzQySDU0LjI2NjdWNjQuMTM0MkM1NC4yNjY3IDYwLjA0NzUgNTcuNTgwMSA1Ni43MzQyIDYxLjY2NjcgNTYuNzM0MloiIGZpbGw9IiNFREYwRjQiLz4KPHBhdGggZD0iTTEwMS43NSA3NS44NDk2SDY4LjQ1QzY3LjQyODMgNzUuODQ5NiA2Ni42IDc2LjY3NzkgNjYuNiA3Ny42OTk2QzY2LjYgNzguNzIxMyA2Ny40MjgzIDc5LjU0OTYgNjguNDUgNzkuNTQ5NkgxMDEuNzVDMTAyLjc3MiA3OS41NDk2IDEwMy42IDc4LjcyMTMgMTAzLjYgNzcuNjk5NkMxMDMuNiA3Ni42Nzc5IDEwMi43NzIgNzUuODQ5NiAxMDEuNzUgNzUuODQ5NloiIGZpbGw9IiNDQUQyREIiLz4KPHBhdGggZD0iTTk0LjM1IDcyLjc2NjZIOTMuMTE2N0M5MS40MTM4IDcyLjc2NjYgOTAuMDMzNCA3NC4xNDcxIDkwLjAzMzQgNzUuODQ5OVY3OS41NDk5QzkwLjAzMzQgODEuMjUyOCA5MS40MTM4IDgyLjYzMzMgOTMuMTE2NyA4Mi42MzMzSDk0LjM1Qzk2LjA1MjkgODIuNjMzMyA5Ny40MzM0IDgxLjI1MjggOTcuNDMzNCA3OS41NDk5Vjc1Ljg0OTlDOTcuNDMzNCA3NC4xNDcxIDk2LjA1MjkgNzIuNzY2NiA5NC4zNSA3Mi43NjY2WiIgZmlsbD0iI0NBRDJEQiIvPgo8cGF0aCBkPSJNMTAxLjc1IDkxLjI2NjZINjguNDVDNjcuNDI4MyA5MS4yNjY2IDY2LjYgOTIuMDk0OSA2Ni42IDkzLjExNjZDNjYuNiA5NC4xMzgzIDY3LjQyODMgOTQuOTY2NiA2OC40NSA5NC45NjY2SDEwMS43NUMxMDIuNzcyIDk0Ljk2NjYgMTAzLjYgOTQuMTM4MyAxMDMuNiA5My4xMTY2QzEwMy42IDkyLjA5NDkgMTAyLjc3MiA5MS4yNjY2IDEwMS43NSA5MS4yNjY2WiIgZmlsbD0iI0NBRDJEQiIvPgo8cGF0aCBkPSJNNzcuNyA4OC4xODM2SDc2LjQ2NjdDNzQuNzYzOCA4OC4xODM2IDczLjM4MzQgODkuNTY0IDczLjM4MzQgOTEuMjY2OVY5NC45NjY5QzczLjM4MzQgOTYuNjY5OCA3NC43NjM4IDk4LjA1MDMgNzYuNDY2NyA5OC4wNTAzSDc3LjdDNzkuNDAyOSA5OC4wNTAzIDgwLjc4MzQgOTYuNjY5OCA4MC43ODM0IDk0Ljk2NjlWOTEuMjY2OUM4MC43ODM0IDg5LjU2NCA3OS40MDI5IDg4LjE4MzYgNzcuNyA4OC4xODM2WiIgZmlsbD0iI0NBRDJEQiIvPgo8cGF0aCBkPSJNMTA0LjA0OSAyNy42Njc5TDEwOC4yNzEgMjYuNzcwNEwxMDcuODg2IDI0Ljk2MDlDMTA3LjM5MSAyMi42Mjg5IDEwOC44NzkgMjAuMzM2NyAxMTEuMjExIDE5Ljg0MUMxMTMuNTQzIDE5LjM0NTQgMTE1LjgzNSAyMC44MzM5IDExNi4zMzEgMjMuMTY1OUwxMTYuNzE2IDI0Ljk3NTVMMTIwLjkzOCAyNC4wNzhDMTIyLjkzNyAyMy42NTMxIDEyNC45MDIgMjQuOTI4OSAxMjUuMzI3IDI2LjkyNzhMMTI2LjIyNCAzMS4xNTAyTDEyNC40MTQgMzEuNTM0OEMxMjIuMDgzIDMyLjAzMDUgMTIwLjU5NCAzNC4zMjI3IDEyMS4wOSAzNi42NTQ2QzEyMS41ODUgMzguOTg2NiAxMjMuODc3IDQwLjQ3NTIgMTI2LjIwOSAzOS45Nzk1TDEyOC4wMTkgMzkuNTk0OUwxMjguOTE2IDQzLjgxNzJDMTI5LjM0MSA0NS44MTYyIDEyOC4wNjYgNDcuNzgwNyAxMjYuMDY3IDQ4LjIwNTZMMTA5LjE3NyA1MS43OTU1QzEwNy4xNzggNTIuMjIwNCAxMDUuMjE0IDUwLjk0NDcgMTA0Ljc4OSA0OC45NDU3TDEwMy44OTEgNDQuNzIzM0wxMDUuNzAxIDQ0LjMzODdDMTA4LjAzMyA0My44NDMgMTA5LjUyMSA0MS41NTA4IDEwOS4wMjYgMzkuMjE4OUMxMDguNTMgMzYuODg2OSAxMDYuMjM4IDM1LjM5ODQgMTAzLjkwNiAzNS44OTRMMTAyLjA5NiAzNi4yNzg3TDEwMS4xOTkgMzIuMDU2M0MxMDAuNzc0IDMwLjA1NzQgMTAyLjA1IDI4LjA5MjggMTA0LjA0OSAyNy42Njc5WiIgZmlsbD0iI0NBRDJEQiIvPgo8cGF0aCBkPSJNODguOCAxMy41NjY0TDg5LjcyNSAxNy41NzQ3TDkzLjczMzQgMTguNDk5N0w4OS43MjUgMTkuNDI0N0w4OC44IDIzLjQzMzFMODcuODc1IDE5LjQyNDdMODMuODY2NyAxOC40OTk3TDg3Ljg3NSAxNy41NzQ3TDg4LjggMTMuNTY2NFoiIGZpbGw9IiNDQUQyREIiLz4KPHBhdGggZD0iTTEzNS42NjcgNTguNTg0TDEzNi40MDcgNjIuMTYwN0wxMzkuOTgzIDYyLjkwMDdMMTM2LjQwNyA2My42NDA2TDEzNS42NjcgNjcuMjE3M0wxMzQuOTI3IDYzLjY0MDZMMTMxLjM1IDYyLjkwMDdMMTM0LjkyNyA2Mi4xNjA3TDEzNS42NjcgNTguNTg0WiIgZmlsbD0iI0NBRDJEQiIvPgo8cGF0aCBkPSJNMTcuODgzMyAxMTEuNjE2TDE4Ljc0NjcgMTE1LjY4NkwyMi44MTY3IDExNi41NUwxOC43NDY3IDExNy40MTNMMTcuODgzMyAxMjEuNDgzTDE3LjAyIDExNy40MTNMMTIuOTUgMTE2LjU1TDE3LjAyIDExNS42ODZMMTcuODgzMyAxMTEuNjE2WiIgZmlsbD0iI0NBRDJEQiIvPgo8L3N2Zz4K\") center/contain no-repeat}\nhtml[style*=\"dark\"] .dshPmEmptyArt{background-image:url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNDAiIGhlaWdodD0iMjQwIiB2aWV3Qm94PSIwIDAgMjQwIDI0MCIgZmlsbD0ibm9uZSI+CiAgPGcgaWQ9ImJhY2tkcm9wIiBmaWxsPSIjMkMyQzJFIj4KICAgIDxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xMCAwKSIgZD0iTTIyIDEwM0MxNiA3MCA0MSAzOSA3NyAzN0MxMTMgMzUgMTMzIDYzIDEzNiA5NkMxMzkgMTI5IDExMyAxNTIgNzcgMTUzQzQxIDE1NCAyOCAxMzYgMjIgMTAzWiIvPgogICAgPHBhdGggZD0iTTExNCA5MEMxNDMgNzIgMTg5IDkxIDIxMSAxMjFDMjM1IDE1NCAyMTggMTkwIDE4NSAxOThDMTUxIDIwNyAxMTIgMTkwIDEwNCAxNTlDOTYgMTMwIDkzIDEwNCAxMTQgOTBaIi8+CiAgPC9nPgogIDxlbGxpcHNlIGlkPSJncm91bmQtc2hhZG93IiBjeD0iMTIyIiBjeT0iMjE1IiByeD0iNjUiIHJ5PSI0IiBmaWxsPSIjNDM0NTRBIi8+CiAgPGcgaWQ9InJlYXItcGx1Z2luIiB0cmFuc2Zvcm09InJvdGF0ZSgtMTAgODUgMTIxKSI+CiAgICA8cGF0aCBkPSJNNDkgNjVINzJWNjBDNzIgNTEuNzE2IDc4LjcxNiA0NSA4NyA0NUM5NS4yODQgNDUgMTAyIDUxLjcxNiAxMDIgNjBWNjVIMTIzQzEyOS42MjcgNjUgMTM1IDcwLjM3MyAxMzUgNzdWMTAxSDEzMEMxMjEuNzE2IDEwMSAxMTUgMTA3LjcxNiAxMTUgMTE2QzExNSAxMjQuMjg0IDEyMS43MTYgMTMxIDEzMCAxMzFIMTM1VjE2MkMxMzUgMTY4LjYyNyAxMjkuNjI3IDE3NCAxMjMgMTc0SDk5VjE2OUM5OSAxNjAuNzE2IDkyLjI4NCAxNTQgODQgMTU0Qzc1LjcxNiAxNTQgNjkgMTYwLjcxNiA2OSAxNjlWMTc0SDQ5QzQyLjM3MyAxNzQgMzcgMTY4LjYyNyAzNyAxNjJWMTM3SDMyQzIzLjcxNiAxMzcgMTcgMTMwLjI4NCAxNyAxMjJDMTcgMTEzLjcxNiAyMy43MTYgMTA3IDMyIDEwN0gzN1Y3N0MzNyA3MC4zNzMgNDIuMzczIDY1IDQ5IDY1WiIgZmlsbD0iIzQzNDU0QSIvPgogIDwvZz4KICA8ZyBpZD0iZnJvbnQtcGx1Z2luIj4KICAgIDxwYXRoIGQ9Ik0xMDAgOTJIMTE5Vjg2QzExOSA3Ny43MTYgMTI1LjcxNiA3MSAxMzQgNzFDMTQyLjI4NCA3MSAxNDkgNzcuNzE2IDE0OSA4NlY5MkgxNzZDMTgyLjYyNyA5MiAxODggOTcuMzczIDE4OCAxMDRWMTI2SDE5NEMyMDIuMjg0IDEyNiAyMDkgMTMyLjcxNiAyMDkgMTQxQzIwOSAxNDkuMjg0IDIwMi4yODQgMTU2IDE5NCAxNTZIMTg4VjE4MkMxODggMTg4LjYyNyAxODIuNjI3IDE5NCAxNzYgMTk0SDE1MVYxODhDMTUxIDE3OS43MTYgMTQ0LjI4NCAxNzMgMTM2IDE3M0MxMjcuNzE2IDE3MyAxMjEgMTc5LjcxNiAxMjEgMTg4VjE5NEgxMDBDOTMuMzczIDE5NCA4OCAxODguNjI3IDg4IDE4MlYxNThIODJDNzMuNzE2IDE1OCA2NyAxNTEuMjg0IDY3IDE0M0M2NyAxMzQuNzE2IDczLjcxNiAxMjggODIgMTI4SDg4VjEwNEM4OCA5Ny4zNzMgOTMuMzczIDkyIDEwMCA5MloiIGZpbGw9IiM2MTY2NkIiLz4KICAgIDxnIGlkPSJjb25maWd1cmF0aW9uLXNsaWRlcnMiIGZpbGw9IiM4MTg1OEMiPgogICAgICA8cmVjdCB4PSIxMDgiIHk9IjEyMyIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYiIHJ4PSIzIi8+CiAgICAgIDxyZWN0IHg9IjE0NiIgeT0iMTE4IiB3aWR0aD0iMTIiIGhlaWdodD0iMTYiIHJ4PSI1Ii8+CiAgICAgIDxyZWN0IHg9IjEwOCIgeT0iMTQ4IiB3aWR0aD0iNjAiIGhlaWdodD0iNiIgcng9IjMiLz4KICAgICAgPHJlY3QgeD0iMTE5IiB5PSIxNDMiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxNiIgcng9IjUiLz4KICAgIDwvZz4KICA8L2c+CiAgPGcgaWQ9ImZsb2F0aW5nLXBsdWdpbiIgdHJhbnNmb3JtPSJyb3RhdGUoLTEyIDE4NCA1OSkiPgogICAgPHBhdGggZD0iTTE3MiA0MkgxNzlWMzlDMTc5IDM1LjEzNCAxODIuMTM0IDMyIDE4NiAzMkMxODkuODY2IDMyIDE5MyAzNS4xMzQgMTkzIDM5VjQySDIwMEMyMDMuMzE0IDQyIDIwNiA0NC42ODYgMjA2IDQ4VjU1SDIwM0MxOTkuMTM0IDU1IDE5NiA1OC4xMzQgMTk2IDYyQzE5NiA2NS44NjYgMTk5LjEzNCA2OSAyMDMgNjlIMjA2Vjc2QzIwNiA3OS4zMTQgMjAzLjMxNCA4MiAyMDAgODJIMTcyQzE2OC42ODYgODIgMTY2IDc5LjMxNCAxNjYgNzZWNjlIMTY5QzE3Mi44NjYgNjkgMTc2IDY1Ljg2NiAxNzYgNjJDMTc2IDU4LjEzNCAxNzIuODY2IDU1IDE2OSA1NUgxNjZWNDhDMTY2IDQ0LjY4NiAxNjguNjg2IDQyIDE3MiA0MloiIGZpbGw9IiM0MzQ1NEEiLz4KICA8L2c+CiAgPGcgaWQ9InNwYXJrbGVzIiBmaWxsPSIjODE4NThDIj4KICAgIDxwYXRoIGQ9Ik0xNDQgMjJMMTQ1LjUgMjguNUwxNTIgMzBMMTQ1LjUgMzEuNUwxNDQgMzhMMTQyLjUgMzEuNUwxMzYgMzBMMTQyLjUgMjguNVoiLz4KICAgIDxwYXRoIGQ9Ik0yMjAgOTVMMjIxLjIgMTAwLjhMMjI3IDEwMkwyMjEuMiAxMDMuMkwyMjAgMTA5TDIxOC44IDEwMy4yTDIxMyAxMDJMMjE4LjggMTAwLjhaIi8+CiAgICA8cGF0aCBkPSJNMjkgMTgxTDMwLjQgMTg3LjZMMzcgMTg5TDMwLjQgMTkwLjRMMjkgMTk3TDI3LjYgMTkwLjRMMjEgMTg5TDI3LjYgMTg3LjZaIi8+CiAgPC9nPgo8L3N2Zz4K\")}\n@media (prefers-color-scheme:dark){html:not([style*=\"light\"]) .dshPmEmptyArt{background-image:url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNDAiIGhlaWdodD0iMjQwIiB2aWV3Qm94PSIwIDAgMjQwIDI0MCIgZmlsbD0ibm9uZSI+CiAgPGcgaWQ9ImJhY2tkcm9wIiBmaWxsPSIjMkMyQzJFIj4KICAgIDxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xMCAwKSIgZD0iTTIyIDEwM0MxNiA3MCA0MSAzOSA3NyAzN0MxMTMgMzUgMTMzIDYzIDEzNiA5NkMxMzkgMTI5IDExMyAxNTIgNzcgMTUzQzQxIDE1NCAyOCAxMzYgMjIgMTAzWiIvPgogICAgPHBhdGggZD0iTTExNCA5MEMxNDMgNzIgMTg5IDkxIDIxMSAxMjFDMjM1IDE1NCAyMTggMTkwIDE4NSAxOThDMTUxIDIwNyAxMTIgMTkwIDEwNCAxNTlDOTYgMTMwIDkzIDEwNCAxMTQgOTBaIi8+CiAgPC9nPgogIDxlbGxpcHNlIGlkPSJncm91bmQtc2hhZG93IiBjeD0iMTIyIiBjeT0iMjE1IiByeD0iNjUiIHJ5PSI0IiBmaWxsPSIjNDM0NTRBIi8+CiAgPGcgaWQ9InJlYXItcGx1Z2luIiB0cmFuc2Zvcm09InJvdGF0ZSgtMTAgODUgMTIxKSI+CiAgICA8cGF0aCBkPSJNNDkgNjVINzJWNjBDNzIgNTEuNzE2IDc4LjcxNiA0NSA4NyA0NUM5NS4yODQgNDUgMTAyIDUxLjcxNiAxMDIgNjBWNjVIMTIzQzEyOS42MjcgNjUgMTM1IDcwLjM3MyAxMzUgNzdWMTAxSDEzMEMxMjEuNzE2IDEwMSAxMTUgMTA3LjcxNiAxMTUgMTE2QzExNSAxMjQuMjg0IDEyMS43MTYgMTMxIDEzMCAxMzFIMTM1VjE2MkMxMzUgMTY4LjYyNyAxMjkuNjI3IDE3NCAxMjMgMTc0SDk5VjE2OUM5OSAxNjAuNzE2IDkyLjI4NCAxNTQgODQgMTU0Qzc1LjcxNiAxNTQgNjkgMTYwLjcxNiA2OSAxNjlWMTc0SDQ5QzQyLjM3MyAxNzQgMzcgMTY4LjYyNyAzNyAxNjJWMTM3SDMyQzIzLjcxNiAxMzcgMTcgMTMwLjI4NCAxNyAxMjJDMTcgMTEzLjcxNiAyMy43MTYgMTA3IDMyIDEwN0gzN1Y3N0MzNyA3MC4zNzMgNDIuMzczIDY1IDQ5IDY1WiIgZmlsbD0iIzQzNDU0QSIvPgogIDwvZz4KICA8ZyBpZD0iZnJvbnQtcGx1Z2luIj4KICAgIDxwYXRoIGQ9Ik0xMDAgOTJIMTE5Vjg2QzExOSA3Ny43MTYgMTI1LjcxNiA3MSAxMzQgNzFDMTQyLjI4NCA3MSAxNDkgNzcuNzE2IDE0OSA4NlY5MkgxNzZDMTgyLjYyNyA5MiAxODggOTcuMzczIDE4OCAxMDRWMTI2SDE5NEMyMDIuMjg0IDEyNiAyMDkgMTMyLjcxNiAyMDkgMTQxQzIwOSAxNDkuMjg0IDIwMi4yODQgMTU2IDE5NCAxNTZIMTg4VjE4MkMxODggMTg4LjYyNyAxODIuNjI3IDE5NCAxNzYgMTk0SDE1MVYxODhDMTUxIDE3OS43MTYgMTQ0LjI4NCAxNzMgMTM2IDE3M0MxMjcuNzE2IDE3MyAxMjEgMTc5LjcxNiAxMjEgMTg4VjE5NEgxMDBDOTMuMzczIDE5NCA4OCAxODguNjI3IDg4IDE4MlYxNThIODJDNzMuNzE2IDE1OCA2NyAxNTEuMjg0IDY3IDE0M0M2NyAxMzQuNzE2IDczLjcxNiAxMjggODIgMTI4SDg4VjEwNEM4OCA5Ny4zNzMgOTMuMzczIDkyIDEwMCA5MloiIGZpbGw9IiM2MTY2NkIiLz4KICAgIDxnIGlkPSJjb25maWd1cmF0aW9uLXNsaWRlcnMiIGZpbGw9IiM4MTg1OEMiPgogICAgICA8cmVjdCB4PSIxMDgiIHk9IjEyMyIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYiIHJ4PSIzIi8+CiAgICAgIDxyZWN0IHg9IjE0NiIgeT0iMTE4IiB3aWR0aD0iMTIiIGhlaWdodD0iMTYiIHJ4PSI1Ii8+CiAgICAgIDxyZWN0IHg9IjEwOCIgeT0iMTQ4IiB3aWR0aD0iNjAiIGhlaWdodD0iNiIgcng9IjMiLz4KICAgICAgPHJlY3QgeD0iMTE5IiB5PSIxNDMiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxNiIgcng9IjUiLz4KICAgIDwvZz4KICA8L2c+CiAgPGcgaWQ9ImZsb2F0aW5nLXBsdWdpbiIgdHJhbnNmb3JtPSJyb3RhdGUoLTEyIDE4NCA1OSkiPgogICAgPHBhdGggZD0iTTE3MiA0MkgxNzlWMzlDMTc5IDM1LjEzNCAxODIuMTM0IDMyIDE4NiAzMkMxODkuODY2IDMyIDE5MyAzNS4xMzQgMTkzIDM5VjQySDIwMEMyMDMuMzE0IDQyIDIwNiA0NC42ODYgMjA2IDQ4VjU1SDIwM0MxOTkuMTM0IDU1IDE5NiA1OC4xMzQgMTk2IDYyQzE5NiA2NS44NjYgMTk5LjEzNCA2OSAyMDMgNjlIMjA2Vjc2QzIwNiA3OS4zMTQgMjAzLjMxNCA4MiAyMDAgODJIMTcyQzE2OC42ODYgODIgMTY2IDc5LjMxNCAxNjYgNzZWNjlIMTY5QzE3Mi44NjYgNjkgMTc2IDY1Ljg2NiAxNzYgNjJDMTc2IDU4LjEzNCAxNzIuODY2IDU1IDE2OSA1NUgxNjZWNDhDMTY2IDQ0LjY4NiAxNjguNjg2IDQyIDE3MiA0MloiIGZpbGw9IiM0MzQ1NEEiLz4KICA8L2c+CiAgPGcgaWQ9InNwYXJrbGVzIiBmaWxsPSIjODE4NThDIj4KICAgIDxwYXRoIGQ9Ik0xNDQgMjJMMTQ1LjUgMjguNUwxNTIgMzBMMTQ1LjUgMzEuNUwxNDQgMzhMMTQyLjUgMzEuNUwxMzYgMzBMMTQyLjUgMjguNVoiLz4KICAgIDxwYXRoIGQ9Ik0yMjAgOTVMMjIxLjIgMTAwLjhMMjI3IDEwMkwyMjEuMiAxMDMuMkwyMjAgMTA5TDIxOC44IDEwMy4yTDIxMyAxMDJMMjE4LjggMTAwLjhaIi8+CiAgICA8cGF0aCBkPSJNMjkgMTgxTDMwLjQgMTg3LjZMMzcgMTg5TDMwLjQgMTkwLjRMMjkgMTk3TDI3LjYgMTkwLjRMMjEgMTg5TDI3LjYgMTg3LjZaIi8+CiAgPC9nPgo8L3N2Zz4K\")}}\n.dshPmEmpty h2{margin:0;color:var(--dsw-alias-label-primary);font-size:16px;line-height:24px;font-weight:500}\n.dshPmEmpty p{margin:8px 0 0;font-size:14px;line-height:20px;overflow-wrap:anywhere}\n.dshPmDetailHead{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0}\n.dshPmDetailArt{display:inline-flex;flex:none;align-items:center;justify-content:center;width:48px;height:48px;border:.5px solid var(--dsw-alias-border-l3);border-radius:12px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}\n.dshPmDetailMain{display:flex;flex-direction:column;gap:8px;min-width:0;margin-top:20px}\n.dshPmDetailTitle{margin:0;font-size:20px;line-height:28px;font-weight:500;color:var(--dsw-alias-label-primary)}\n.dshPmDetailDesc{margin:0;color:var(--dsw-alias-label-secondary);font-size:14px;line-height:22px}\n.dshPmDetailSection{margin-top:28px;display:flex;flex-direction:column;gap:12px}\n.dshPmSectionTitle{margin:0;font-size:14px;line-height:20px;font-weight:500;color:var(--dsw-alias-label-primary)}\n.dshPmField{display:flex;flex-direction:column;gap:4px;min-width:0}\n.dshPmFieldLabel{font-size:14px;line-height:20px;font-weight:500;color:var(--dsw-alias-label-primary)}\n.dshPmFieldValue{font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}\n.dshPmMono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:var(--dsw-alias-label-tertiary)}\n.dshPmMuted{margin:12px 0 0;font-size:12.5px;line-height:18px;color:var(--dsw-alias-label-tertiary)}\n.dshPmError{margin:8px 0 0;font-size:12.5px;line-height:18px;color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere}\n.dshPmActions{display:flex;align-items:center;gap:8px;margin-top:8px}\n.dshPmCardSlot ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:16px}\n.dshPmCardSlot .RyFx_G_card,.dshPmCardSlot .RyFx_G_cardOpen{border:0;border-radius:0;background:transparent}\n.dshPmCardSlot .RyFx_G_header{display:none}\n.dshPmCardSlot .RyFx_G_body{border-top:0;margin:0;padding:0;display:block}\n.dshPmCardSlot details.dshSettingsDisclosure{border:0;border-radius:0;background:transparent;padding:0;margin:0}\n.dshPmCardSlot details.dshSettingsDisclosure>summary{display:none}\n.dshPmCardSlot details.dshSettingsDisclosure[open]>summary{margin-bottom:0}\n.dshPmOverlay{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.32)}\n.dshPmDialog{display:flex;flex-direction:column;width:min(720px,100%);max-height:min(84vh,860px);border:.5px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 18px 48px rgba(0,0,0,.18);overflow:hidden}\n.dshPmDialog[data-wide=\"true\"]{width:min(920px,100%)}\n.dshPmDialogHead{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:.5px solid var(--dsw-alias-border-l3)}\n.dshPmDialogHead h2{margin:0;font-size:16px;line-height:24px;font-weight:500}\n.dshPmDialogClose{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}\n.dshPmDialogClose:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}\n.dshPmDialogBody{flex:1 1 auto;min-height:0;overflow-y:auto;padding:20px 24px 24px}\n.dshPmDialogBody .dshPluginMarket{max-width:none}\n.dshPmDialogBody .dshPluginInstall{margin:0!important}\n.dshPmDialogBody .dshPluginMarket>h3{display:none}\n.dshPmDialogBody .dshPluginMarketToolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.dshPmDialogBody .dshPluginMarketToolbar input{flex:1 1 260px;min-width:0;height:32px;box-sizing:border-box;padding:0 10px;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md,12px);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;outline:none}\n.dshPmDialogBody .dshPluginBtn{display:inline-flex;align-items:center;justify-content:center;gap:4px;box-sizing:border-box;height:32px;padding:0 12px;border:.5px solid transparent;border-radius:var(--dsw-radius-md,12px);background:transparent;box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;cursor:pointer;white-space:nowrap}\n.dshPmDialogBody .dshPluginBtn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}\n.dshPmDialogBody .dshPluginBtn:disabled{opacity:.4;cursor:default}\n.dshPmDialogBody .dshPluginBtnPrimary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);box-shadow:none}\n@media (max-width:820px){.dshPmBody{grid-template-columns:200px minmax(0,1fr)}.dshPmDetail{padding:24px 20px 32px}}";

        if (typeof document !== "undefined") {
            let tag = document.querySelector("style[data-plugin-center-controls]");
            if (!tag) {
                tag = document.createElement("style");
                tag.dataset.pluginCenterControls = "1";
                document.head.appendChild(tag);
            }
            tag.textContent = pluginCenterControlsCss + pluginCenterWorkspaceCss;
        }        async function pluginOperationRequest(input,signal){
            const response=await fetch("/__dsh-plugin-manager",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input),signal});
            const value=await response.json();if(!response.ok)throw new Error(value.error||"插件操作失败");return value;
        }
        function pluginOperationActive(operation){return operation&&["running","cancelling","awaiting-client","rolling-back","committing"].includes(operation.phase);}
        function PluginInstallControls({initialAction}={}){
            
            const [spec,setSpec]=react.useState(""),[registry,setRegistry]=react.useState(""),[action,setAction]=react.useState(initialAction||"add"),[sending,setSending]=react.useState(false),[confirm,setConfirm]=react.useState(false),[error,setError]=react.useState(""),[operation,setOperation]=react.useState(null),[configurationError,setConfigurationError]=react.useState(""),[clientFailures,setClientFailures]=react.useState([]);
            const alive=react.useRef(false),generation=react.useRef(0),inFlight=react.useRef(false);
            react.useEffect(()=>{
                alive.current=true;const abort=new AbortController();let timer,disposed=false;
                const refresh=async()=>{const captured=generation.current;let delay=5000;try{const value=await pluginOperationRequest({action:"status"},abort.signal);delay=pluginOperationActive(value.operation)?750:5000;if(!disposed&&alive.current&&captured===generation.current){setOperation(value.operation);setConfigurationError(value.configurationError||"");setClientFailures(Array.isArray(globalThis.__DSH_PLUGIN_FAILURES__)?globalThis.__DSH_PLUGIN_FAILURES__.slice():[]);}}catch(e){if(!disposed&&alive.current&&e.name!=="AbortError"&&captured===generation.current)setError(e.message);}finally{if(!disposed&&alive.current)timer=setTimeout(refresh,delay);}};
                refresh();return()=>{disposed=true;alive.current=false;clearTimeout(timer);abort.abort();};
            },[]);
            const mutate=async(input)=>{if(inFlight.current)return;inFlight.current=true;setSending(true);setError("");generation.current++;try{const value=await pluginOperationRequest(input);if(alive.current){setOperation(value.operation);setConfirm(false);}}catch(e){if(alive.current)setError(e.message);}finally{generation.current++;inFlight.current=false;if(alive.current)setSending(false);}};
            const busy=sending||pluginOperationActive(operation),h=react.createElement;
            const phase={running:"正在处理","awaiting-client":"等待界面切换","rolling-back":"正在恢复原状态",committing:"正在保存",cancelling:"正在取消并清理",succeeded:"已完成",failed:"操作失败",cancelled:"已取消",interrupted:"操作被中断","recovery-required":"需要恢复检查"}[operation?.phase]||"";
            return h("section",{className:"dshSettingsDisclosure dshPluginInstall"},
                h("h3",null,"安装与移除"),h("p",null,"支持本地目录绝对路径（/abs/path 或 file:/abs/path）、本地或 HTTP(S) tarball（.tgz/.tar.gz）、GitHub（github:owner/repo[#ref] 或 https://github.com/owner/repo）与 npm 包名（如 dsh-context 或 dsh-context@版本）。"),
                clientFailures.map(failure=>h("p",{key:failure.id,role:"alert"},`插件 ${failure.id} 无法启动：${failure.message}。其他功能可继续使用，可在插件清单中停用或移除。`)),
                configurationError&&h("div",{role:"alert"},h("p",null,configurationError),h("button",{type:"button",className:"dshPluginBtn",disabled:busy,onClick:()=>mutate({action:"recover"})},"恢复上次有效配置")),
                h("label",null,"操作",h("select",{value:action,disabled:busy,onChange:e=>{setAction(e.target.value);setConfirm(false)}},h("option",{value:"add"},"安装 / 更新"),h("option",{value:"remove"},"移除"))),
                h("label",null,action==="add"?"插件来源":"已安装包名",h("input",{value:spec,disabled:busy,maxLength:400,placeholder:action==="add"?"/abs/path/to/plugin.tgz、github:owner/repo 或 dsh-context":"@scope/package",onChange:e=>{setSpec(e.target.value);setConfirm(false)},style:{width:"100%",boxSizing:"border-box"}})),
                action==="add"&&h("label",null,"Registry（可选）",h("input",{value:registry,disabled:busy,maxLength:2048,placeholder:"https://registry.npmjs.org",onChange:e=>setRegistry(e.target.value),style:{width:"100%",boxSizing:"border-box"}})),
                h("button",{type:"button",className:"dshPluginBtn dshPluginBtnPrimary",disabled:busy||!spec.trim(),onClick:()=>setConfirm(true)},busy?"正在处理…":"检查操作"),
                confirm&&h("div",null,h("p",null,action==="add"?"插件将在浏览器中运行；确认信任此来源并安装？":"移除后重启应用生效；确认移除此插件？"),h("button",{type:"button",className:"dshPluginBtn dshPluginBtnPrimary",disabled:busy,onClick:()=>mutate({action,spec:spec.trim(),...(action==="add"&&registry.trim()?{registry:registry.trim()}:{})})},"确认"),h("button",{type:"button",className:"dshPluginBtn",disabled:busy,onClick:()=>setConfirm(false)},"取消")),
                operation&&h("div",{"aria-live":"polite"},h("p",{role:"status"},phase),pluginOperationActive(operation)&&h("button",{type:"button",className:"dshPluginBtn",disabled:sending||operation.phase==="cancelling",onClick:()=>mutate({action:"cancel",operationId:operation.operationId})},"取消操作"),operation.pendingBuilds&&operation.pendingBuilds.length>0&&h("div",{role:"alert"},h("p",null,"以下依赖的构建脚本待批准："+operation.pendingBuilds.join("、")),h("button",{type:"button",className:"dshPluginBtn dshPluginBtnPrimary",disabled:busy,onClick:()=>mutate({action:"add",spec:operation.spec,registry:operation.registry||undefined,approvedBuilds:operation.pendingBuilds})},"允许这些脚本并重试")),operation.restartRequired&&h("p",null,"更新已提交，刷新页面后生效。"),operation.error&&h("p",{role:"alert"},operation.error),operation.log&&h("pre",{style:{whiteSpace:"pre-wrap",overflowWrap:"anywhere",maxHeight:240,overflow:"auto"}},operation.log)),
                error&&h("p",{role:"alert"},error));
        }

        async function pluginMarketRequest(input){
            const response=await fetch("/__dsh-plugin-market",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
            const value=await response.json();if(!response.ok)throw new Error(value.error||"插件市场请求失败");return value;
        }
        function PluginMarketPreview({detail}){
            const h=react.createElement;
            if(!detail)return null;
            const text=detail.markdown||detail.error||"暂无详情";
            return h("div",{className:"dshPluginMarketDetail"},
                h("div",{style:{display:"flex",justifyContent:"space-between",gap:8,alignItems:"center"}},h("strong",null,"README"),h("button",{type:"button",className:"dshPluginBtn",onClick:()=>detail.onClose&&detail.onClose()},"关闭")),
                detail.origin&&h("p",{style:{fontSize:12,wordBreak:"break-all"}},detail.origin),
                h("pre",null,text));
        }
        function DiscoverTab(){
            const h=react.createElement;
            const [state,setState]=react.useState(null),[entries,setEntries]=react.useState([]),[total,setTotal]=react.useState(0),[query,setQuery]=react.useState(""),[busy,setBusy]=react.useState(false),[error,setError]=react.useState(""),[showConfig,setShowConfig]=react.useState(false),[indexesText,setIndexesText]=react.useState(""),[detail,setDetail]=react.useState(null),[notice,setNotice]=react.useState("");
            const alive=react.useRef(true);
            react.useEffect(()=>()=>{alive.current=false;},[]);
            const run=async(action,extra)=>{setBusy(true);setError("");try{return await pluginMarketRequest({action,...extra});}catch(e){if(alive.current)setError(e.message);return null;}finally{if(alive.current)setBusy(false);}};
            const loadState=async(refresh)=>{const value=await run(refresh?"refresh":"state",{});if(value&&alive.current){setState(value);setIndexesText((value.indexes||[]).join("\n"));}};
            const search=async(q)=>{const value=await run("search",{query:q===void 0?query:q,limit:100});if(value&&alive.current){setEntries(value.entries||[]);setTotal(value.total||0);}};
            react.useEffect(()=>{loadState(false).then(()=>search(""));},[]);
            react.useEffect(()=>{if(!state)return;const timer=setTimeout(()=>{search(query);},250);return()=>clearTimeout(timer);},[query]);
            const openDetail=async(entry)=>{setDetail(null);const value=await run("detail",{name:entry.name});if(value&&alive.current){setDetail({...value.detail,entry:value.entry,version:value.version,onClose:()=>setDetail(null)});}};
            const install=async(entry,version)=>{const install=version&&version.install?version.install:entry.install;if(!install)return;setNotice("");try{const result=await pluginOperationRequest({action:"add",spec:install.spec,...(install.registry?{registry:install.registry}:{})});if(alive.current)setNotice(`已提交安装 ${entry.name}：${result.operation?result.operation.phase||"running":"已提交"}，可在插件中心查看进度与构建脚本审批。`);}catch(e){if(alive.current)setError(e.message);}await loadState(false);await search(query);};
            const saveIndexes=async()=>{const indexes=indexesText.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);const value=await run("set-indexes",{indexes,refresh:true});if(value&&alive.current){setState(value);setIndexesText((value.indexes||[]).join("\n"));setShowConfig(false);setNotice("插件市场索引已更新。");await search(query);}};
            return h("section",{className:"dshPluginMarket"},
                h("h3",null,"插件市场"),
                h("p",null,"从配置的市场索引发现并安装插件；安装使用精确版本目标（npm 或固定提交的 Git 来源）。"),
                h("div",{className:"dshPluginMarketToolbar"},
                    h("input",{value:query,placeholder:"搜索插件名称、描述或关键词",onChange:e=>setQuery(e.target.value)}),
                    h("button",{type:"button",className:"dshPluginBtn",disabled:busy,onClick:()=>search(query)},"搜索"),
                    h("button",{type:"button",className:"dshPluginBtn",disabled:busy,onClick:()=>loadState(false)},"刷新"),
                    h("button",{type:"button",className:"dshPluginBtn",disabled:busy,onClick:()=>setShowConfig(!showConfig)},"索引设置")),
                showConfig&&h("div",{style:{display:"flex",flexDirection:"column",gap:8}},
                    h("label",{style:{display:"flex",flexDirection:"column",gap:6,fontSize:12,color:"var(--dsw-alias-label-tertiary)"}},"索引地址（每行一个，支持 https://…/index.json 或 git+https://…?path=index.json&ref=main）",h("textarea",{rows:4,value:indexesText,onChange:e=>setIndexesText(e.target.value)})),
                    h("button",{type:"button",className:"dshPluginBtn dshPluginBtnPrimary",style:{alignSelf:"flex-start"},disabled:busy,onClick:saveIndexes},"保存索引")),
                state&&state.sources&&state.sources.filter(source=>!source.ok).map(source=>h("p",{key:source.url,role:"alert"},`索引读取失败 ${source.url}：${source.error||"未知错误"}`)),
                state&&state.sources&&state.sources.length===0&&h("p",null,"尚未配置插件市场索引。点击“索引设置”添加索引地址。"),
                error&&h("p",{role:"alert"},error),
                notice&&h("p",{role:"status"},notice),
                entries.length>0&&h("p",null,`共 ${total} 个插件`),
                h("ul",{className:"dshPluginMarketList"},entries.map(entry=>h("li",{key:entry.name,className:"dshPluginMarketRow"},
                    entry.icon?h("img",{src:entry.icon,alt:"",className:"dshPluginMarketIcon"}):h("span",{className:"dshPluginMarketIcon","aria-hidden":"true",children:h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.4,strokeLinecap:"round",strokeLinejoin:"round"},h("path",{d:"M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"}),h("path",{d:"M12 12l8-4.5"}),h("path",{d:"M12 12L4 7.5"}),h("path",{d:"M12 12v9"}))}),
                    h("div",{className:"dshPluginMarketMain"},
                        h("strong",null,entry.title||entry.name),
                        h("div",{className:"dshPluginMarketMeta"},entry.name," · ",entry.latestVersion||"",entry.indexTitle?` · ${entry.indexTitle}`:""),
                        entry.description&&h("p",{className:"dshPluginMarketDesc"},entry.description),
                        h("div",{className:"dshPluginMarketTags"},
                            entry.installed&&h("span",null,`已安装 ${entry.installedVersion||""}`),
                            !entry.compatible&&h("span",{className:"warn",role:"alert"},"当前 DSH 版本不兼容"),
                            entry.author&&h("span",null,`作者 ${entry.author}`),
                            entry.metadata&&Array.isArray(entry.metadata.labels)&&entry.metadata.labels.map(label=>h("span",{key:label},`#${label}`)))),
                    h("div",{className:"dshPluginMarketActions"},
                        h("button",{type:"button",className:"dshPluginBtn",disabled:busy,onClick:()=>openDetail(entry)},"详情"),
                        h("button",{type:"button",className:"dshPluginBtn dshPluginBtnPrimary",disabled:busy||entry.installed,onClick:()=>install(entry)},"安装"))))),
                detail&&h("div",null,
                    h("h4",null,detail.entry?.title||detail.entry?.name),
                    detail.version&&h("p",null,`版本 ${detail.version.version}`),
                    h(PluginMarketPreview,{detail})));
        }

		function PluginsSettingsSection({ t, renderSlot, useTabs }) {
			const tabsId = (0, react.useId)();
			const tabRefs = (0, react.useRef)([]);
			const rows = useTabs((value) => value);
			const [activeId, setActiveId] = (0, react.useState)(() => { try { return globalThis.localStorage?.getItem("dsh.settings.plugins.active") || void 0; } catch { return void 0; } });
			const [visitedIds, setVisitedIds] = (0, react.useState)(() => /* @__PURE__ */ new Set());
			const active = rows.find((row) => row.id === activeId)?.id ?? rows[0]?.id;
			(0, react.useEffect)(() => {
				if (active === void 0) return;
				setVisitedIds((previous) => {
					if (previous.has(active)) return previous;
					return new Set([...previous, active]);
				});
			}, [active]);
			return (0, react_jsx_runtime.jsxs)("div", {
				className: PluginsSettingsSection_module_css_default.section,
				children: [
					(0, react_jsx_runtime.jsx)("h2", {
						className: PluginsSettingsSection_module_css_default.heading,
						children: t("title")
					}),
					(0, react_jsx_runtime.jsx)("p", {
						className: PluginsSettingsSection_module_css_default.intro,
						children: t("intro")
					}),
					rows.length === 0 ? (0, react_jsx_runtime.jsx)("p", {
						className: PluginsSettingsSection_module_css_default.empty,
						children: t("empty")
					}) : (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [(0, react_jsx_runtime.jsx)("div", {
						className: PluginsSettingsSection_module_css_default.tabs,
						role: "tablist",
						"aria-label": t("tabs"),
						children: rows.map((row, index) => {
							const selected = row.id === active;
							return (0, react_jsx_runtime.jsx)("button", {
								ref: (element) => {
									tabRefs.current[index] = element;
								},
								id: `${tabsId}-tab-${row.id}`,
								type: "button",
								role: "tab",
								className: PluginsSettingsSection_module_css_default.tab,
								"aria-selected": selected,
								"aria-controls": `${tabsId}-panel-${row.id}`,
								"data-active": selected ? "true" : void 0,
								tabIndex: selected ? 0 : -1,
								onClick: () => {
									setActiveId(row.id);
									try { globalThis.localStorage?.setItem("dsh.settings.plugins.active", row.id); } catch {}
								},
								onKeyDown: (event) => {
									let nextIndex;
									switch (event.key) {
										case "ArrowRight":
											nextIndex = (index + 1) % rows.length;
											break;
										case "ArrowLeft":
											nextIndex = (index - 1 + rows.length) % rows.length;
											break;
										case "Home":
											nextIndex = 0;
											break;
										case "End":
											nextIndex = rows.length - 1;
											break;
										default: return;
									}
									event.preventDefault();
									const nextRow = rows[nextIndex];
									const nextTab = tabRefs.current[nextIndex];
									setActiveId(nextRow.id);
									nextTab.focus();
								},
								children: row.label
							}, row.id);
						})
					}), rows.filter((row) => row.id === active || visitedIds.has(row.id)).map((row) => {
						const selected = row.id === active;
						return (0, react_jsx_runtime.jsx)("div", {
							id: `${tabsId}-panel-${row.id}`,
							className: PluginsSettingsSection_module_css_default.panel,
							role: "tabpanel",
							"aria-labelledby": `${tabsId}-tab-${row.id}`,
							hidden: !selected,
							children: renderSlot("settings.plugins.tab", {}, { only: row.id })
						}, row.id);
					})] })
				]
			});
		}
		//#endregion
		//#region lib/types/client/WebSearchCard.js
		/**
		* Render the web-search card.
		* @param props - locale copy, the card snapshot, and its form actions.
		* @returns the card.
		*/
        function SearchChoiceField({ id, label, value, disabled, options, onChange }) {
            return react.createElement("div", { className: fields_module_css_default.field },
                react.createElement("div", { className: fields_module_css_default.head }, react.createElement("label", { className: fields_module_css_default.label, htmlFor: id }, label)),
                react.createElement("select", { id, className: fields_module_css_default.input, value, disabled, onChange: event => onChange(event.target.value) }, options.map(([id, label]) => react.createElement("option", { key: id, value: id }, label))));
        }
		function WebSearchCard(props) {
			const { t } = props;
			const state = props.useWebSearchCard((snapshot) => snapshot);
			const disabled = !state.writable;
			return (0, react_jsx_runtime.jsxs)(PluginCard, {
				t,
				titleKey: "webSearchTitle",
				descriptionKey: "webSearchDescription",
				initialOpen: props.initialOpen,
				state,
				onSave: props.save,
				onDiscard: props.discard,
				children: [
                    react.createElement(SearchChoiceField, { id: "web-search-mode", label: t("webSearchMode"), value: state.mode?.text || "deepseek", disabled, options: [["deepseek", "DeepSeek"], ["hosted", t("webSearchHosted")]], onChange: value => props.edit("mode", value) }),
                    ...(state.mode?.text === "hosted" ? [react.createElement(SearchChoiceField, { key: "access", id: "web-search-access", label: t("webSearchAccess"), value: state.access?.text || "live", disabled, options: [["live", t("webSearchLive")], ["cached", t("webSearchCached")]], onChange: value => props.edit("access", value) }), react.createElement("p", { key: "hint", className: fields_module_css_default.hint }, t("webSearchHostedHint"))] : [

					(0, react_jsx_runtime.jsx)(SecretField, {
						id: "plugin-config-web-search-key",
						label: t("webSearchApiKey"),
						hint: t("webSearchApiKeyHint"),
						disabled: !state.apiKeyWritable,
						text: state.apiKey.text,
						configured: state.apiKeyConfigured,
						stateLabel: state.apiKeyConfigured ? t("webSearchApiKeySet") : t("webSearchApiKeyUnset"),
						onEdit: (text) => {
							props.edit("apiKey", text);
						}
					}),
					(0, react_jsx_runtime.jsx)(ValueField, {
						id: "plugin-config-web-search-endpoint",
						label: t("webSearchBaseUrl"),
						hint: t("webSearchBaseUrlHint"),
						overriddenLabel: t("overridden"),
						resetLabel: t("reset"),
						invalidLabel: t("invalidNumber"),
						disabled,
						...state.baseURL,
						onEdit: (text) => {
							props.edit("baseURL", text);
						},
						onReset: () => {
							props.resetField("baseURL");
						}
					}),
					(0, react_jsx_runtime.jsx)(ValueField, {
						id: "plugin-config-web-search-max-uses",
						label: t("webSearchMaxUses"),
						hint: t("webSearchMaxUsesHint"),
						overriddenLabel: t("overridden"),
						resetLabel: t("reset"),
						invalidLabel: t("invalidNumber"),
						numeric: true,
						disabled,
						...state.maxUses,
						onEdit: (text) => {
							props.edit("maxUses", text);
						},
						onReset: () => {
							props.resetField("maxUses");
						}
					})
                    ])
				]
			});
		}
		/**
		* Render the knowledge-base card.
		* @param props - locale copy, the card snapshot, and its form actions.
		* @returns the card.
		*/
		function KnowledgeCard(props) {
			const { t } = props;
			const state = props.useKnowledgeCard((snapshot) => snapshot);
			return (0, react_jsx_runtime.jsx)(PluginCard, {
				t,
				titleKey: "knowledgeTitle",
				descriptionKey: "knowledgeDescription",
				initialOpen: props.initialOpen,
				state,
				onSave: props.save,
				onDiscard: props.discard,
				children: (0, react_jsx_runtime.jsx)(BooleanField, {
					id: "plugin-config-knowledge-enabled",
					label: t("knowledgeEnabled"),
					hint: t("knowledgeEnabledHint"),
					overriddenLabel: t("overridden"),
					resetLabel: t("reset"),
					checked: state.enabled.text === "true",
					overridden: state.enabled.overridden,
					disabled: !state.writable,
					onToggle: (checked) => {
						props.edit("enabled", checked ? "true" : "false");
					},
					onReset: () => {
						props.resetField("enabled");
					}
				})
			});
		}
		/**
		* Render the memory & context card.
		* @param props - locale copy, the card snapshot, and its form actions.
		* @returns the card.
		*/
		function MemoryCard(props) {
			const { t } = props;
			const state = props.useMemoryCard((snapshot) => snapshot);
			return (0, react_jsx_runtime.jsx)(PluginCard, {
				t,
				titleKey: "memoryTitle",
				descriptionKey: "memoryDescription",
				initialOpen: props.initialOpen,
				state,
				onSave: props.save,
				onDiscard: props.discard,
				children: (0, react_jsx_runtime.jsx)(BooleanField, {
					id: "plugin-config-memory-enabled",
					label: t("memoryEnabled"),
					hint: t("memoryEnabledHint"),
					overriddenLabel: t("overridden"),
					resetLabel: t("reset"),
					checked: state.enabled.text === "true",
					overridden: state.enabled.overridden,
					disabled: !state.writable,
					onToggle: (checked) => {
						props.edit("pluginEnabled", checked ? "true" : "false");
					},
					onReset: () => {
						props.resetField("pluginEnabled");
					}
				})
			});
		}
		/**
		* Render the reminders card.
		* @param props - locale copy, the card snapshot, and its form actions.
		* @returns the card.
		*/
		function ScheduleCard(props) {
			const { t } = props;
			const state = props.useScheduleCard((snapshot) => snapshot);
			return (0, react_jsx_runtime.jsx)(PluginCard, {
				t,
				titleKey: "scheduleTitle",
				descriptionKey: "scheduleDescription",
				initialOpen: props.initialOpen,
				state,
				onSave: props.save,
				onDiscard: props.discard,
				children: (0, react_jsx_runtime.jsx)(BooleanField, {
					id: "plugin-config-schedule-enabled",
					label: t("scheduleEnabled"),
					hint: t("scheduleEnabledHint"),
					overriddenLabel: t("overridden"),
					resetLabel: t("reset"),
					checked: state.enabled.text === "true",
					overridden: state.enabled.overridden,
					disabled: !state.writable,
					onToggle: (checked) => {
						props.edit("enabled", checked ? "true" : "false");
					},
					onReset: () => {
						props.resetField("enabled");
					}
				})
			});
		}
		/**
		* Render the collaboration card.
		* @param props - locale copy, the card snapshot, and its form actions.
		* @returns the card.
		*/
		function TeamCard(props) {
			const { t } = props;
			const state = props.useTeamCard((snapshot) => snapshot);
			return (0, react_jsx_runtime.jsx)(PluginCard, {
				t,
				titleKey: "teamTitle",
				descriptionKey: "teamDescription",
				initialOpen: props.initialOpen,
				state,
				onSave: props.save,
				onDiscard: props.discard,
				children: (0, react_jsx_runtime.jsx)(BooleanField, {
					id: "plugin-config-team-enabled",
					label: t("teamEnabled"),
					hint: t("teamEnabledHint"),
					overriddenLabel: t("overridden"),
					resetLabel: t("reset"),
					checked: state.enabled.text === "true",
					overridden: state.enabled.overridden,
					disabled: !state.writable,
					onToggle: (checked) => {
						props.edit("enabled", checked ? "true" : "false");
					},
					onReset: () => {
						props.resetField("enabled");
					}
				})
			});
		}
		/**
		* Render the security shield card.
		* @param props - locale copy, the card snapshot, and its form actions.
		* @returns the card.
		*/
		function SecurityCard(props) {
			const { t } = props;
			const state = props.useSecurityCard((snapshot) => snapshot);
			return (0, react_jsx_runtime.jsx)(PluginCard, {
				t,
				titleKey: "securityTitle",
				descriptionKey: "securityDescription",
				initialOpen: props.initialOpen,
				state,
				onSave: props.save,
				onDiscard: props.discard,
				children: (0, react_jsx_runtime.jsx)(BooleanField, {
					id: "plugin-config-security-enabled",
					label: t("securityEnabled"),
					hint: t("securityEnabledHint"),
					overriddenLabel: t("overridden"),
					resetLabel: t("reset"),
					checked: state.enabled.text === "true",
					overridden: state.enabled.overridden,
					disabled: !state.writable,
					onToggle: (checked) => {
						props.edit("enabled", checked ? "true" : "false");
					},
					onReset: () => {
						props.resetField("enabled");
					}
				})
			});
		}
		//#endregion
		//#region lib/types/client/card-form.js
		/**
		* Shared form model behind every plugin card.
		*
		* A card stages what the user types and writes it only when they save. Each
		* settings write is a durable, revision-fenced document mutation, so a control
		* that committed as it settled turned one edit into a write the user never
		* asked for and could not preview; staged text makes what is on screen exactly
		* what a save would store.
		*
		* A field shows its effective value — the user layer over the composition
		* layer over the schema default — and whether the user layer carries it. That
		* presence, not a value comparison, is what marks a field overridden: an
		* override equal to the composition default is still an override.
		*/
		/**
		* A whole-number field. An empty draft clears the field; any other draft that
		* is not a finite number blocks the save.
		* @param field - field name inside the namespace section.
		* @returns the field's conversion spec.
		*/
		function numberField(field) {
			return {
				field,
				format: (value) => typeof value === "number" ? String(value) : "",
				parse: (text) => {
					const trimmed = text.trim();
					if (trimmed === "") return { kind: "clear" };
					const parsed = Number(trimmed);
					return Number.isFinite(parsed) ? {
						kind: "set",
						value: parsed
					} : void 0;
				}
			};
		}
		/**
		* A free-text field. An empty draft clears the field, so emptying the control
		* and saving is the same gesture as resetting it.
		* @param field - field name inside the namespace section.
		* @returns the field's conversion spec.
		*/
		function textField(field) {
			return {
				field,
				format: (value) => typeof value === "string" ? value : "",
				parse: (text) => {
					const trimmed = text.trim();
					return trimmed === "" ? { kind: "clear" } : {
						kind: "set",
						value: trimmed
					};
				}
			};
		}
	/**
	* A boolean field. Staged as "true"/"false"; an unknown draft is invalid.
	* @param field - field name inside the namespace section.
	* @returns the field's conversion spec.
	*/
	function booleanField(field) {
		return {
			field,
			format: (value) => typeof value === "boolean" ? value ? "true" : "false" : "true",
			parse: (text) => text === "true" ? {
				kind: "set",
				value: true
			} : text === "false" ? {
				kind: "set",
				value: false
			} : void 0
		};
	}
		/**
		* Stages one card's edits over one settings namespace and writes them on save.
		*
		* The form publishes through a snapshot store because slot components read
		* through a snapshot selector, while both the scope and the local drafts
		* change underneath; every projection is rebuilt from the two together.
		*/
		var CardForm = class {
			scope;
			specs;
			secretSpecs;
			staged = /* @__PURE__ */ new Map();
			listeners = /* @__PURE__ */ new Set();
			saving = false;
			failed = false;
			/**
			* @param scope - the bound settings scope for this card's namespace.
			* @param specs - the section fields this card edits.
			* @param secrets - the card's write-only controls, written outside the section.
			*/
			constructor(scope, specs, secrets = []) {
				this.scope = scope;
				this.specs = new Map(specs.map((spec) => [spec.field, spec]));
				this.secretSpecs = new Map(secrets.map((spec) => [spec.field, spec]));
				scope.subscribe(() => {
					this.publish();
				});
			}
			/**
			* Publish a projection of this form, rebuilt whenever the scope or a draft changes.
			* @param project - build the card's state from the form's current reads.
			* @returns the store the card's component reads through its bound selector.
			*/
			bind(project) {
				const store = (0, _deepseek_ai_dsh_client_runtime_client.createSnapshotStore)(project());
				this.listeners.add(() => {
					store.set(project());
				});
				return store;
			}
			/**
			* Read the card-level state: what the Host serves, and what a save would do.
			* @returns the form state every card shares.
			*/
			shell() {
				const snapshot = this.scope.getSnapshot();
				const plan = this.plan();
				return {
					available: snapshot.status === "ready",
					writable: snapshot.writable,
					dirty: plan.length > 0,
					invalid: plan.some((item) => item.run === void 0),
					saving: this.saving,
					failed: this.failed
				};
			}
			/**
			* Read one control's state.
			* @param field - field name of a section field or of a write-only control.
			* @returns the draft text, whether a save would leave an override, and whether it is invalid.
			*/
			field(field) {
				const staged = this.staged.get(field);
				if (this.secretSpecs.has(field)) return {
					text: staged?.text ?? "",
					overridden: false,
					invalid: false
				};
				const spec = this.spec(field);
				if (staged === void 0) return {
					text: spec.format(this.sectionValue(field)),
					overridden: this.stored(field),
					invalid: false
				};
				const write = staged.clear ? { kind: "clear" } : spec.parse(staged.text);
				return {
					text: staged.text,
					overridden: write?.kind === "set",
					invalid: write === void 0
				};
			}
			/**
			* Build the edit, reset, save, and discard actions bound to this form.
			* @returns the actions a card's slot entry injects.
			*/
			actions() {
				return {
					edit: (field, text) => {
						this.stage(field, {
							text,
							clear: false
						});
					},
					resetField: (field) => {
						this.stage(field, {
							text: this.spec(field).format(this.baseValue(field)),
							clear: true
						});
					},
					save: () => {
						this.save();
					},
					discard: () => {
						if (this.staged.size === 0 && !this.failed) return;
						this.staged.clear();
						this.failed = false;
						this.publish();
					}
				};
			}
			/**
			* Write every staged edit, then re-seed from what the Host accepted.
			*
			* The Host is the only authority on whether a value was accepted — its
			* validators own the constraints no schema can express — so the outcome is
			* read back from the section rather than predicted here. A save that did not
			* land keeps its drafts, so the user can correct them instead of retyping.
			* @returns settlement after every write and the read-back.
			*/
			async save() {
				const plan = this.plan();
				const writes = plan.flatMap((item) => item.run === void 0 ? [] : [item.run]);
				if (plan.length === 0 || this.saving || writes.length !== plan.length) return;
				this.saving = true;
				this.failed = false;
				this.publish();
				let landed = true;
				for (const write of writes) landed = await write() && landed;
				if (landed) this.staged.clear();
				this.saving = false;
				this.failed = !landed;
				if (landed && typeof window !== "undefined") window.dispatchEvent(new Event("dsh:plugin-settings-saved"));
				this.publish();
			}
			/**
			* Every staged edit a save would write. An entry whose draft is not a value
			* its field accepts carries no write: the form is still dirty, and the save
			* refuses rather than dropping the edit.
			* @returns the planned writes, in the order the fields were staged.
			*/
			plan() {
				const plan = [];
				for (const [field, staged] of this.staged) {
					const secret = this.secretSpecs.get(field);
					if (secret !== void 0) {
						const value = staged.text.trim();
						if (value !== "") plan.push({
							field,
							run: () => secret.write(value)
						});
						continue;
					}
					const spec = this.spec(field);
					if (staged.clear) {
						if (this.stored(field)) plan.push({
							field,
							run: () => this.clear(field)
						});
						continue;
					}
					if (staged.text === spec.format(this.sectionValue(field))) continue;
					const write = spec.parse(staged.text);
					if (write === void 0) plan.push({
						field,
						run: void 0
					});
					else if (write.kind === "clear") plan.push({
						field,
						run: () => this.clear(field)
					});
					else plan.push({
						field,
						run: () => this.store(field, write.value)
					});
				}
				return plan;
			}
			async clear(field) {
				await this.scope.unset(field);
				return !this.stored(field);
			}
			async store(field, value) {
				await this.scope.set(field, value);
				return this.userLayer()?.[field] === value;
			}
			stage(field, edit) {
				this.staged.set(field, edit);
				this.failed = false;
				this.publish();
			}
			spec(field) {
				const spec = this.specs.get(field);
				if (spec === void 0) throw new Error(`plugin card has no field ${field}`);
				return spec;
			}
			snapshotOf() {
				return this.scope.getSnapshot();
			}
			sectionValue(field) {
				return this.snapshotOf().value?.[field];
			}
			baseValue(field) {
				return this.snapshotOf().base?.[field];
			}
			userLayer() {
				return this.snapshotOf().user;
			}
			stored(field) {
				const user = this.userLayer();
				return user !== void 0 && Object.hasOwn(user, field);
			}
			publish() {
				for (const listener of this.listeners) listener();
			}
		};
		//#endregion
		//#region lib/types/client/agent-loop-card-controller.js
		/** The agent-loop card's staged form over the `agent-loop` settings namespace. */
		/**
		* Namespace of the agent loop's user-owned settings. Spelled here rather than
		* imported: a client package must not depend on a Host package.
		*/
		const AGENT_LOOP_NS = "agent-loop";
		/** Bridges the `agent-loop` scope onto the card's staged form. */
		var AgentLoopCardController = class {
			form;
			store;
			/** @param scope - the bound settings scope for the `agent-loop` namespace. */
			constructor(scope) {
				this.form = new CardForm(scope, [numberField("maxParallelToolCalls")]);
				this.store = this.form.bind(() => this.projection());
			}
			projection() {
				return {
					...this.form.shell(),
					maxParallelToolCalls: this.form.field("maxParallelToolCalls")
				};
			}
			/**
			* Build the face the card's slot registration injects.
			* @returns the card's snapshot and its form actions.
			*/
			inject() {
				return {
					hooks: { agentLoopCard: this.store },
					...this.form.actions()
				};
			}
		};
		//#endregion
		//#region lib/types/client/bash-card-controller.js
		/** The shell card's staged form over the `bash` settings namespace. */
		/**
		* Namespace of the shell capability. Spelled here rather than imported: a
		* client package must not depend on a Host package, and the executor families
		* that own it spell the same value.
		*/
		const SHELL_NS = "shell";
		/** Bridges the `bash` scope onto the shell card's staged form. */
		var BashCardController = class {
			form;
			store;
			/** @param scope - the bound settings scope for the `bash` namespace. */
			constructor(scope) {
				this.form = new CardForm(scope, [numberField("timeoutMs"), numberField("maxOutputBytes")]);
				this.store = this.form.bind(() => this.projection());
			}
			projection() {
				return {
					...this.form.shell(),
					timeoutMs: this.form.field("timeoutMs"),
					maxOutputBytes: this.form.field("maxOutputBytes")
				};
			}
			/**
			* Build the face the card's slot registration injects.
			* @returns the card's snapshot and its form actions.
			*/
			inject() {
				return {
					hooks: { bashCard: this.store },
					...this.form.actions()
				};
			}
		};
		//#endregion
		//#region lib/types/client/web-search-card-controller.js
		/**
		* The web-search card's staged form over the `web-search-deepseek` settings
		* namespace.
		*
		* The key is the one control that does not live in the section: its literal
		* never rides a response, so the card learns only whether one is configured
		* and writes it through the credentials domain, addressed by the reference the
		* section names. It is still staged with the rest of the form, so one save
		* covers everything the card shows.
		*/
		/**
		* Namespace of the DeepSeek search provider. Spelled here rather than
		* imported: a client package must not depend on a Host package.
		*/
		const WEB_SEARCH_NS = "web-search-deepseek";
		/** Credential reference the provider resolves when the section names none. */
		const DEFAULT_API_KEY_REF = "DEEPSEEK_API_KEY";
		/** Form field the credential control stages under. */
		const API_KEY_FIELD = "apiKey";
		/** Bridges the `web-search-deepseek` scope and the credentials domain onto the card. */
		var WebSearchCardController = class {
			scope;
			api;
			form;
			store;
			credential = {
				ref: "",
				configured: false,
				writable: true
			};
			/**
			* @param scope - the bound settings scope for the `web-search-deepseek` namespace.
			* @param api - wire face used for the credential the section references.
			*/
			constructor(scope, api) {
				this.scope = scope;
				this.api = api;
				this.form = new CardForm(scope, [textField("baseURL"), numberField("maxUses"), textField("mode"), textField("access")], [{
					field: API_KEY_FIELD,
					write: (text) => this.writeKey(text)
				}]);
				this.store = this.form.bind(() => this.projection());
				scope.subscribe(() => {
					this.readCredential();
				});
				this.readCredential();
			}
			projection() {
				return {
					...this.form.shell(),
					baseURL: this.form.field("baseURL"),
                    mode: this.form.field("mode"), access: this.form.field("access"),
					maxUses: this.form.field("maxUses"),
					apiKey: this.form.field(API_KEY_FIELD),
					apiKeyConfigured: this.credential.configured,
					apiKeyWritable: this.credential.writable
				};
			}
			/**
			* Ask the credentials domain about the reference the section currently names.
			*
			* The answer is stored with the reference it describes: `apiKeyEnv` can
			* change between the request and its response, and two reads can settle out
			* of order, so a response is published only while it still answers for the
			* reference in force.
			*/
			async readCredential() {
				const ref = refOf(this.scope.getSnapshot());
				if (ref !== this.credential.ref) {
					this.credential = {
						ref,
						configured: false,
						writable: true
					};
					this.store.set(this.projection());
				}
				let response;
				try {
					response = await this.api.credentials.describe({ refs: [ref] });
				} catch (_credentialReadFailure) {
					return;
				}
				if (!response.result.ok || ref !== refOf(this.scope.getSnapshot())) return;
				const view = response.result.value.credentials[ref];
				const next = {
					ref,
					configured: view?.configured ?? false,
					writable: view?.writable ?? true
				};
				if (next.configured === this.credential.configured && next.writable === this.credential.writable) return;
				this.credential = next;
				this.store.set(this.projection());
			}
			/**
			* Re-read after the Host reports a change to the reference this card watches.
			*
			* A key can be written from somewhere else — the Models page addresses the
			* same reference — and the settings section does not change when it is, so
			* without this the badge keeps reporting a state the Host already replaced.
			* @param ref - the reference the Host reports as changed.
			*/
			refreshCredential(ref) {
				if (ref !== this.credential.ref) return;
				this.readCredential();
			}
			/**
			* Build the face the card's slot registration injects.
			* @returns the card's snapshot and its form actions.
			*/
			inject() {
				return {
					hooks: { webSearchCard: this.store },
					...this.form.actions()
				};
			}
			/**
			* Write the staged key, then re-read whether the Host now holds one.
			* @param value - the staged credential literal.
			* @returns whether the Host reports a configured credential afterwards.
			*/
			async writeKey(value) {
				try {
					await this.api.credentials.set({
						ref: refOf(this.scope.getSnapshot()),
						value
					});
				} catch (_credentialWriteFailure) {}
				await this.readCredential();
				return this.credential.configured;
			}
		};
		/**
		* The credential reference the section names, or the provider's default.
		* @param snapshot - the current scope snapshot.
		* @returns the reference to address.
		*/
		function refOf(snapshot) {
			const declared = snapshot.value?.apiKeyEnv;
			return declared !== void 0 && declared.length > 0 ? declared : DEFAULT_API_KEY_REF;
		}
		//#endregion
		//#region lib/types/client/knowledge-card-controller.js
		/** Namespace of the knowledge-base plugin switch. */
		const KNOWLEDGE_NS = "knowledge";
		/** Bridges the `knowledge` scope onto the knowledge card's staged form. */
		var KnowledgeCardController = class {
			form;
			store;
			/** @param scope - the bound settings scope for the `knowledge` namespace. */
			constructor(scope) {
				this.form = new CardForm(scope, [booleanField("enabled")]);
				this.store = this.form.bind(() => this.projection());
			}
			projection() {
				return {
					...this.form.shell(),
					enabled: this.form.field("enabled")
				};
			}
			/**
			* Build the face the card's slot registration injects.
			* @returns the card's snapshot and its form actions.
			*/
			inject() {
				return {
					hooks: { knowledgeCard: this.store },
					...this.form.actions()
				};
			}
		};
		//#endregion
		//#region lib/types/client/memory-card-controller.js
		/** Namespace shared with the memory & context settings section. */
		const MEMORY_NS = "memory";
		/** Bridges the `memory` scope onto the memory card's staged form. */
		var MemoryCardController = class {
			form;
			store;
			/** @param scope - the bound settings scope for the `memory` namespace. */
			constructor(scope) {
				this.form = new CardForm(scope, [booleanField("pluginEnabled")]);
				this.store = this.form.bind(() => this.projection());
			}
			projection() {
				return {
					...this.form.shell(),
					enabled: this.form.field("pluginEnabled")
				};
			}
			/**
			* Build the face the card's slot registration injects.
			* @returns the card's snapshot and its form actions.
			*/
			inject() {
				return {
					hooks: { memoryCard: this.store },
					...this.form.actions()
				};
			}
		};
		//#endregion
		//#region lib/types/client/schedule-card-controller.js
		/** Namespace of the reminders plugin switch. */
		const SCHEDULE_NS = "schedule";
		/** Bridges the `schedule` scope onto the reminders card's staged form. */
		var ScheduleCardController = class {
			form;
			store;
			/** @param scope - the bound settings scope for the `schedule` namespace. */
			constructor(scope) {
				this.form = new CardForm(scope, [booleanField("enabled")]);
				this.store = this.form.bind(() => this.projection());
			}
			projection() {
				return {
					...this.form.shell(),
					enabled: this.form.field("enabled")
				};
			}
			/**
			* Build the face the card's slot registration injects.
			* @returns the card's snapshot and its form actions.
			*/
			inject() {
				return {
					hooks: { scheduleCard: this.store },
					...this.form.actions()
				};
			}
		};
		//#endregion
		//#region lib/types/client/team-card-controller.js
		/** Namespace of the collaboration plugin switch. */
		const TEAM_NS = "agent-teams";
		/** Bridges the `agent-teams` scope onto the collaboration card's staged form. */
		var TeamCardController = class {
			form;
			store;
			/** @param scope - the bound settings scope for the `agent-teams` namespace. */
			constructor(scope) {
				this.form = new CardForm(scope, [booleanField("enabled")]);
				this.store = this.form.bind(() => this.projection());
			}
			projection() {
				return {
					...this.form.shell(),
					enabled: this.form.field("enabled")
				};
			}
			/**
			* Build the face the card's slot registration injects.
			* @returns the card's snapshot and its form actions.
			*/
			inject() {
				return {
					hooks: { teamCard: this.store },
					...this.form.actions()
				};
			}
		};
		//#endregion
		//#region lib/types/client/security-card-controller.js
		/** Namespace of the security shield plugin switch. */
		const SECURITY_NS = "security";
		/** Bridges the `security` scope onto the security shield card's staged form. */
		var SecurityCardController = class {
			form;
			store;
			/** @param scope - the bound settings scope for the `security` namespace. */
			constructor(scope) {
				this.form = new CardForm(scope, [booleanField("enabled")]);
				this.store = this.form.bind(() => this.projection());
			}
			projection() {
				return {
					...this.form.shell(),
					enabled: this.form.field("enabled")
				};
			}
			/**
			* Build the face the card's slot registration injects.
			* @returns the card's snapshot and its form actions.
			*/
			inject() {
				return {
					hooks: { securityCard: this.store },
					...this.form.actions()
				};
			}
		};
		//#endregion
		//#region lib/types/client/locales.js
		/** Locale bundles for the plugin configuration section and its plugin cards. */
		/** English copy. */
		const en = {
			nav: "Plugins",
			title: "Plugins",
			intro: "Configure and inspect the plugins installed in this deployment.",
			tabs: "Plugin views",
			configurableTab: "Plugin configuration",
			empty: "This deployment exposes no plugin settings.",
			overridden: "Overridden",
			reset: "Reset to default",
			readOnly: "This deployment stores settings read-only.",
			expand: "Show settings",
			collapse: "Hide settings",
			save: "Save",
			saving: "Saving…",
			discard: "Discard",
			unsaved: "Unsaved",
			saveFailed: "The deployment did not accept these values; they were left for you to correct.",
			invalidNumber: "Enter a number, or leave blank to use the default.",
			bashTitle: "Shell",
			bashDescription: "Limits every command the agent runs.",
			bashTimeoutMs: "Command timeout (ms)",
			bashTimeoutMsHint: "How long one command may run before it is terminated.",
			bashMaxOutputBytes: "Output cap per stream (bytes)",
			bashMaxOutputBytesHint: "Output beyond this spills to a temporary file rather than being lost.",
			agentLoopTitle: "Agent loop",
			agentLoopDescription: "How the agent dispatches tool calls.",
			agentLoopMaxParallel: "Parallel tool calls",
			agentLoopMaxParallelHint: "Upper bound on parallel-safe calls running at once within one step.",
			webSearchTitle: "Web search",
			webSearchDescription: "Search provider and request settings.", webSearchMode: "Search service", webSearchHosted: "Hosted search · existing model connection", webSearchAccess: "Internet access", webSearchLive: "Live", webSearchCached: "Cached", webSearchHostedHint: "Uses the current conversation connection and model. Optional search task assignments override them. The provider must support native Responses web search.",
			webSearchApiKey: "API key",
			webSearchApiKeyHint: "Stored outside the settings file. Leave blank to keep the current key.",
			webSearchApiKeySet: "A key is configured.",
			webSearchApiKeyUnset: "No key is configured; search is unavailable until one is.",
			webSearchBaseUrl: "Endpoint",
			webSearchBaseUrlHint: "Leave blank to use the provider default.",
			webSearchMaxUses: "Max searches per request",
			webSearchMaxUsesHint: "How many times one request may search before it must answer.",
			knowledgeTitle: "Knowledge base",
			knowledgeDescription: "Document knowledge bases the agent can search and cite.",
			knowledgeEnabled: "Enable knowledge base",
			knowledgeEnabledHint: "When off, hides the Knowledge entry and the agent stops searching knowledge bases.",
			memoryTitle: "Memory & context",
			memoryDescription: "Cross-session memory, learning and context compaction.",
			memoryEnabled: "Enable memory & context",
			memoryEnabledHint: "When off, hides the Memory & context settings section and stops the memory tool, prompt injection, learning and auto compaction.",
			scheduleTitle: "Reminders",
			scheduleDescription: "Scheduled tasks delivered back into this conversation.",
			scheduleEnabled: "Enable reminders",
			scheduleEnabledHint: "When off, hides the tasks entry and the agent stops creating or managing scheduled tasks.",
			teamTitle: "Collaboration",
			teamDescription: "Named teammates sharing a task board and peer mailbox.",
			teamEnabled: "Enable collaboration",
			teamEnabledHint: "When off, hides the collaboration controls and the agent_team tool, and stops team prompt guidance.",
			securityTitle: "Security shield",
			securityDescription: "Controls how tools are approved before they run.",
			securityEnabled: "Enable security shield",
			securityEnabledHint: "When off, hides the Security shield settings page and disables approval timeout, unattended policy, sensitive path, outside-workspace write, credential and destructive command checks."
		};
		/** Simplified Chinese copy. */
		const zh = {
			nav: "插件",
			title: "插件",
			intro: "配置和查看本部署已安装的插件。",
			tabs: "插件视图",
			configurableTab: "插件配置",
			empty: "本部署没有开放任何插件设置。",
			overridden: "已覆盖",
			reset: "恢复默认",
			readOnly: "本部署的设置为只读。",
			expand: "展开设置",
			collapse: "收起设置",
			save: "保存",
			saving: "保存中…",
			discard: "放弃修改",
			unsaved: "未保存",
			saveFailed: "本部署没有接受这些值，已保留供你修改。",
			invalidNumber: "请填数字；留空表示使用默认值。",
			bashTitle: "终端",
			bashDescription: "限制 agent 运行的每一条命令。",
			bashTimeoutMs: "命令超时（毫秒）",
			bashTimeoutMsHint: "单条命令允许运行多久，超时即终止。",
			bashMaxOutputBytes: "单流输出上限（字节）",
			bashMaxOutputBytesHint: "超出部分会转存到临时文件，而不是被丢弃。",
			agentLoopTitle: "Agent 循环",
			agentLoopDescription: "Agent 如何派发工具调用。",
			agentLoopMaxParallel: "并行工具调用数",
			agentLoopMaxParallelHint: "同一步内最多同时运行多少个可并行的调用。",
			webSearchTitle: "网页搜索与获取",
			webSearchDescription: "搜索、获取服务及请求设置。", webSearchMode: "搜索服务", webSearchHosted: "托管搜索 · 已有模型连接", webSearchAccess: "联网方式", webSearchLive: "实时联网", webSearchCached: "缓存搜索", webSearchHostedHint: "沿用当前对话的连接和模型；可选的搜索任务分工会覆盖默认选择，服务端需支持 Responses 原生搜索。",
			webSearchApiKey: "API Key",
			webSearchApiKeyHint: "不写入设置文件。留空表示保持当前密钥。",
			webSearchApiKeySet: "已配置密钥。",
			webSearchApiKeyUnset: "未配置密钥；配置之前搜索不可用。",
			webSearchBaseUrl: "接口地址",
			webSearchBaseUrlHint: "留空则使用提供方默认地址。",
			webSearchMaxUses: "单次请求最多搜索次数",
			webSearchMaxUsesHint: "一次请求在必须作答前最多可以搜索多少次。",
			knowledgeTitle: "知识库",
			knowledgeDescription: "智能体可检索并引用的文档知识库。",
			knowledgeEnabled: "启用知识库",
			knowledgeEnabledHint: "关闭后隐藏侧栏“知识”入口，智能体不再检索知识库。",
			memoryTitle: "记忆与上下文",
			memoryDescription: "跨会话记忆、学习与上下文自动压缩。",
			memoryEnabled: "启用记忆与上下文",
			memoryEnabledHint: "关闭后隐藏“记忆与上下文”设置页，并停用记忆工具、记忆注入、学习与自动压缩。",
			scheduleTitle: "提醒",
			scheduleDescription: "到点后回送到本会话执行的定时任务。",
			scheduleEnabled: "启用提醒",
			scheduleEnabledHint: "关闭后隐藏“任务”入口，智能体不再创建或管理定时任务。",
			teamTitle: "协作",
			teamDescription: "共享任务板与同伴信箱的命名队友。",
			teamEnabled: "启用协作",
			teamEnabledHint: "关闭后隐藏协作入口与 agent_team 工具，并停止协作提示注入。",
			securityTitle: "安全盾",
			securityDescription: "控制工具在执行前如何审批。",
			securityEnabled: "启用安全盾",
			securityEnabledHint: "关闭后隐藏“安全盾”设置页，并停用审批超时、无人确认、敏感路径、工作区外写入、凭据与破坏性命令等安全策略。"
		};
		//#endregion
		//#region lib/types/client/index.js
		/**
		* Plugins settings surface, browser half — one section whose feature-owned
		* tabs include configurable Host plugin cards and read-only inventory.
		*
		* The section declares `settings.plugins.tab`; its own `configurable` tab then
		* declares `settings.plugin.item` and renders whatever cards were registered
		* into it. The three cards this package ships are the host-plane sections the
		* deployment already exposes; each binds its namespace through the client
		* settings scope, which keeps them unaware of one another and of other tabs.
		*/
		/** Dictionary namespace owned by this plugin. */
		const NS = "settings.plugins";
		/** Required services (cordis fiber inject). */
		const inject = [
			"slots",
			"locale",
			"connection",
			"remote",
			"settingsScope"
		];
		/**
		* Mount the plugin configuration section and the cards this package ships.
		* @param ctx - the browser plugin context.
		*/
		function apply(ctx) {
			const { api } = ctx.get("connection");
			const t = ctx.locale.bind(NS);
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "ui-settings-plugins: section dictionaries");
			const bash = new BashCardController(ctx.settingsScope.bind({ namespace: SHELL_NS }));
			const agentLoop = new AgentLoopCardController(ctx.settingsScope.bind({ namespace: AGENT_LOOP_NS }));
			const webSearch = new WebSearchCardController(ctx.settingsScope.bind({ namespace: WEB_SEARCH_NS }), api);
			const knowledge = new KnowledgeCardController(ctx.settingsScope.bind({ namespace: KNOWLEDGE_NS }));
			const memory = new MemoryCardController(ctx.settingsScope.bind({ namespace: MEMORY_NS }));
			const schedule = new ScheduleCardController(ctx.settingsScope.bind({ namespace: SCHEDULE_NS }));
			const team = new TeamCardController(ctx.settingsScope.bind({ namespace: TEAM_NS }));
			const security = new SecurityCardController(ctx.settingsScope.bind({ namespace: SECURITY_NS }));
			ctx.effect(() => ctx.remote.$on("credentials/updated", (ref) => {
				webSearch.refreshCredential(ref);
			}), "ui-settings-plugins: credential invalidations");
			let tabsVersion = -1;
			let tabsRevision = -1;
			let tabs = [];
			const sectionInjected = () => ({ hooks: { tabs: {
				getSnapshot: () => {
					const version = ctx.slots.getVersion("settings.plugins.tab");
					const revision = ctx.locale.getSnapshot().revision;
					if (version !== tabsVersion || revision !== tabsRevision) {
						tabsVersion = version;
						tabsRevision = revision;
						tabs = ctx.slots.entries("settings.plugins.tab").map((entry) => ({
							/* v8 ignore next -- list-slot registration requires id */
							id: entry.options.id ?? "",
							order: entry.options.order ?? 0,
							label: (0, _deepseek_ai_dsh_client_ui_slots.resolveSlotLabel)(entry.options.label) ?? ""
						})).sort((a, b) => a.order - b.order);
					}
					return tabs;
				},
				subscribe: (listener) => {
					const offLedger = ctx.slots.subscribe("settings.plugins.tab", listener);
					const offLocale = ctx.locale.subscribe(listener);
					return () => {
						offLedger();
						offLocale();
					};
				}
			} } });
//#region Plugin center workspace (aligned with official Plugins workspace)
			const pmArtUid = () => "dshPm" + String((0, react.useId)()).replace(/[^a-zA-Z0-9]/g, "");
			const PmArtTerminal = ({ size = 22 }) => react.createElement("svg", { width: size, height: size, viewBox: "0 0 36 36", fill: "none", "aria-hidden": true },
				react.createElement("path", { d: "M10 11L16.606 17.606C16.6841 17.6841 16.6841 17.8107 16.606 17.8888L10 24.4948", stroke: "#679EFE", strokeWidth: 3.5 }),
				react.createElement("path", { d: "M20.1211 24.4946H26.8685", stroke: "#679EFE", strokeWidth: 3.5 }));
			const PmArtLoop = ({ size = 22 }) => {
				const uid = pmArtUid();
				return react.createElement("svg", { width: size, height: size, viewBox: "0 0 36 36", fill: "none", "aria-hidden": true },
					react.createElement("path", { d: "M18.0486 28.4901C12.0858 28.4901 7.25195 23.6562 7.25195 17.6934C13.2148 17.6934 18.0486 22.5272 18.0486 28.4901Z", fill: "#A797FC" }),
					react.createElement("path", { d: "M18.0486 6.89667C12.0858 6.89667 7.25195 11.7305 7.25195 17.6934C13.2148 17.6934 18.0486 12.8595 18.0486 6.89667Z", fill: "url(#" + uid + "a)" }),
					react.createElement("path", { d: "M18.0485 28.4901C24.0114 28.4901 28.8452 23.6562 28.8452 17.6934C22.8824 17.6934 18.0485 22.5272 18.0485 28.4901Z", fill: "#4561EE" }),
					react.createElement("path", { d: "M18.0485 6.89667C24.0114 6.89667 28.8452 11.7305 28.8452 17.6934C22.8824 17.6934 18.0485 12.8595 18.0485 6.89667Z", fill: "#658EFF" }),
					react.createElement("defs", null, react.createElement("linearGradient", { id: uid + "a", x1: "16.7911", y1: "16.1655", x2: "8.98192", y2: "8.74289", gradientUnits: "userSpaceOnUse" }, react.createElement("stop", { stopColor: "#A23AE7" }), react.createElement("stop", { offset: "1", stopColor: "#E2E2E2" }))));
			};
			const PmArtSubagent = ({ size = 22 }) => {
				const uid = pmArtUid();
				return react.createElement("svg", { width: size, height: size, viewBox: "0 0 36 36", fill: "none", "aria-hidden": true },
					react.createElement("rect", { x: "14.9893", y: "15.1877", width: "12.2365", height: "12.2365", rx: "2", fill: "url(#" + uid + "a)", fillOpacity: "0.8" }),
					react.createElement("rect", { x: "8.87109", y: "9.0697", width: "12.2365", height: "12.2365", rx: "2", fill: "url(#" + uid + "b)", fillOpacity: "0.8" }),
					react.createElement("defs", null,
						react.createElement("linearGradient", { id: uid + "a", x1: "21.1075", y1: "15.1877", x2: "21.1075", y2: "27.4243", gradientUnits: "userSpaceOnUse" }, react.createElement("stop", { stopColor: "#45E7A4" }), react.createElement("stop", { offset: "1", stopColor: "#05909D" })),
						react.createElement("linearGradient", { id: uid + "b", x1: "14.9894", y1: "9.0697", x2: "14.9894", y2: "21.3063", gradientUnits: "userSpaceOnUse" }, react.createElement("stop", { stopColor: "#69B9FF" }), react.createElement("stop", { offset: "1", stopColor: "#324DE2" }))));
			};
			const PmArtSearch = ({ size = 22 }) => {
				const uid = pmArtUid();
				return react.createElement("svg", { width: size, height: size, viewBox: "0 0 36 36", fill: "none", "aria-hidden": true },
					react.createElement("path", { d: "M26.5362 26.9865L22.3813 22.8317", stroke: "#658EFF", strokeWidth: "3" }),
					react.createElement("g", { clipPath: "url(#" + uid + "ring)" },
						react.createElement("g", { transform: "matrix(0.0119394 -0.00173904 0.00173904 0.0119394 15.7661 16.2159)" },
							react.createElement("foreignObject", { x: "-958.94", y: "-958.94", width: "1917.88", height: "1917.88" },
								react.createElement("div", { style: { background: "conic-gradient(from 90deg, rgb(65, 225, 172) 0deg, rgb(101, 142, 255) 62.0619deg, rgb(65, 225, 172) 360deg)", height: "100%", width: "100%" } })))),
					react.createElement("defs", null, react.createElement("clipPath", { id: uid + "ring" }, react.createElement("path", { d: "M21.9717 16.2159H19.9717C19.9717 18.5386 18.0888 20.4215 15.7661 20.4215V22.4215V24.4215C20.2979 24.4215 23.9717 20.7478 23.9717 16.2159H21.9717ZM15.7661 22.4215V20.4215C13.4434 20.4215 11.5605 18.5386 11.5605 16.2159H9.56055H7.56055C7.56055 20.7478 11.2343 24.4215 15.7661 24.4215V22.4215ZM9.56055 16.2159H11.5605C11.5605 13.8933 13.4434 12.0104 15.7661 12.0104V10.0104V8.01038C11.2343 8.01038 7.56055 11.6841 7.56055 16.2159H9.56055ZM15.7661 10.0104V12.0104C18.0888 12.0104 19.9717 13.8933 19.9717 16.2159H21.9717H23.9717C23.9717 11.6841 20.2979 8.01038 15.7661 8.01038V10.0104Z" }))));
			};
			const PmArtDefault = ({ size = 22 }) => {
				const uid = pmArtUid();
				return react.createElement("svg", { width: size, height: size, viewBox: "0 0 36 36", fill: "none", "aria-hidden": true },
					react.createElement("path", { d: "M24.6294 8.63696C26.2862 8.63705 27.6294 9.98016 27.6294 11.637V12.7825C27.6292 14.4391 26.2861 15.7824 24.6294 15.7825H23.4839C22.6519 15.7825 21.5454 16.3459 21.5454 17.1778V18.1573C21.5454 18.7757 22.216 19.1966 22.8345 19.1965H24.6294C26.2861 19.1965 27.6292 20.5398 27.6294 22.1965V23.9924C27.6292 25.6491 26.2861 26.9924 24.6294 26.9924H22.8345C21.1778 26.9924 19.8347 25.649 19.8345 23.9924V22.1965C19.8345 21.7148 19.4957 21.2327 19.014 21.2327H16.4792C15.7975 21.2327 15.3374 22.0061 15.3374 22.6877V23.8333C15.3373 25.49 13.9942 26.8333 12.3374 26.8333H11.1919C9.53509 26.8333 8.19198 25.49 8.19189 23.8333V22.6877C8.19189 21.0309 9.53504 19.6877 11.1919 19.6877H12.3374C13.1964 19.6877 14.3999 19.0959 14.3999 18.2369V16.0185C14.3999 14.9518 15.2646 14.0872 16.3312 14.0872H19.435C20.0596 14.0872 20.484 13.4071 20.4839 12.7825V11.637C20.4839 9.98011 21.827 8.63696 23.4839 8.63696H24.6294ZM13.4116 11.2468C13.4116 12.6882 12.2431 13.8567 10.8018 13.8567C9.36037 13.8567 8.19189 12.6882 8.19189 11.2468C8.19189 9.80544 9.36037 8.63696 10.8018 8.63696C12.2431 8.63696 13.4116 9.80544 13.4116 11.2468Z", fill: "url(#" + uid + "a)" }),
					react.createElement("defs", null, react.createElement("linearGradient", { id: uid + "a", x1: "15.1481", y1: "9.94188", x2: "15.1481", y2: "13.6375", gradientUnits: "userSpaceOnUse" }, react.createElement("stop", { stopColor: "#54ECE7" }), react.createElement("stop", { offset: "1", stopColor: "#658EFF" }))));
			};
			const PmIcon = ({ name, size = 13 } = {}) => {
				const p = { width: size, height: size, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
				if (name === "refresh") return react.createElement("svg", p, react.createElement("path", { d: "M13.5 8a5.5 5.5 0 1 1-1.61-3.89" }), react.createElement("path", { d: "M13.5 2.5v3h-3" }));
				if (name === "plus") return react.createElement("svg", p, react.createElement("path", { d: "M8 3v10M3 8h10" }));
				if (name === "chevron") return react.createElement("svg", p, react.createElement("path", { d: "M4 6l4 4 4-4" }));
				if (name === "search") return react.createElement("svg", p, react.createElement("circle", { cx: "7", cy: "7", r: "4.2" }), react.createElement("path", { d: "M10.2 10.2L13.5 13.5" }));
				return react.createElement("svg", p, react.createElement("path", { d: "M4 4l8 8M12 4l-8 8" }));
			};
			const PM_BUILTIN_META = {
				"bash": { label: "终端", desc: "限制 agent 运行的每一条命令。", Art: PmArtTerminal },
				"agent-loop": { label: "Agent 循环", desc: "Agent 如何派发工具调用。", Art: PmArtLoop },
				"web-search": { label: "网页搜索与获取", desc: "搜索、获取服务及请求设置。", Art: PmArtSearch },
				"knowledge": { label: "知识库", desc: "智能体可检索并引用的文档知识库。", Art: PmArtDefault },
				"memory": { label: "记忆与上下文", desc: "跨会话记忆、学习与上下文自动压缩。", Art: PmArtDefault },
				"feedback-delivery": { label: "反馈投递", desc: "把会话反馈整理为可审阅的提交包，并投递到配置的接收端。", Art: PmArtDefault },
				"schedule": { label: "自动化任务", desc: "按计划自动运行任务或发送提醒。", Art: PmArtDefault },
				"team": { label: "协作", desc: "共享任务板与同伴信箱的命名队友。", Art: PmArtDefault },
				"security": { label: "安全盾", desc: "控制工具在执行前如何审批。", Art: PmArtDefault },
				"dsh-better-sidebar": { label: "侧边栏增强", desc: "扩展侧边栏的布局与快捷操作。", Art: PmArtDefault },
				"computer-use": { label: "Computer Use", desc: "让智能体查看并操作远程设备桌面。", Art: PmArtDefault }
			};
			const PM_HOST_META = {
				"dsh-schedule": { label: "定时提醒", desc: "按计划自动运行任务或发送提醒。" },
				"dsh-better-sidebar": { label: "侧边栏增强", desc: "扩展侧边栏的布局与快捷操作。" },
				"dsh-context-jump": { label: "上下文跳转", desc: "在会话中快速定位与跳转上下文。" },
				"dsh-auto-review": { label: "自动授权审查", desc: "自动审查工具调用的授权请求。" },
				"dsh-sidebar-workbench-suite": { label: "侧栏工作台", desc: "侧栏工作台扩展套件。" },
				"dsh-voice-input": { label: "语音输入", desc: "用语音转文字的方式输入消息。" },
				"dsh-time-context": { label: "时间上下文", desc: "向会话注入当前时间信息。" },
				"dsh-artifacts": { label: "产物", desc: "生成、保存并展示文件产物。" }
			};
			const PM_HIDDEN_THIRD_PARTY = new Set(["dsh-better-sidebar", "dsh-sidebar-workbench-suite"]);
			const pmShortName = (name) => String(name || "").replace(/^@deepseek-ai\//, "").replace(/^dsh-/, "");
			const pmHostMeta = (entry) => {
				const direct = PM_HOST_META[entry.moduleName] || PM_HOST_META[pmShortName(entry.moduleName)];
				return direct || { label: pmShortName(entry.moduleName) || entry.entryId, desc: "宿主插件 · " + entry.moduleName };
			};
			const pmBuiltinCatalog = () => {
				let entries = [];
				try { entries = ctx.slots.entries("settings.plugin.item") || []; } catch { entries = []; }
				const seen = new Set(), ordered = [];
				const rows = entries.map((entry) => ({ id: entry.options && entry.options.id, order: entry.options && entry.options.order || 0 })).filter((row) => Boolean(row.id) && !PM_HIDDEN_THIRD_PARTY.has(row.id)).sort((a, b) => a.order - b.order);
				for (const row of rows) if (!seen.has(row.id)) { seen.add(row.id); ordered.push(row.id); }
				return ordered.map((id) => {
					const meta = PM_BUILTIN_META[id] || { label: id, desc: "配置该插件的运行参数。", Art: PmArtDefault };
					return { id, label: meta.label, desc: meta.desc, Art: meta.Art };
				});
			};
			async function pmFetchHostEntries() {
				const rpcId = "pm-" + Date.now() + "-" + Math.random().toString(16).slice(2);
				const response = await fetch("/api/pluginInventory.list", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "client-request", rpcId, method: "pluginInventory.list", payload: {} }) });
				if (!response.ok) throw new Error("pluginInventory.list HTTP " + response.status);
				const envelope = await response.json();
				const value = envelope && (envelope.result && envelope.result.value || envelope.value);
				if (!value || !Array.isArray(value.entries)) throw new Error("invalid plugin inventory response");
				return value.entries;
			}
			function PluginCenterSettingSlot({ renderSlot, id, refreshTick }) {
				const h = react.createElement;
				const hostRef = react.useRef(null);
				const [empty, setEmpty] = react.useState(false);
				react.useEffect(() => {
					let alive = true;
					const check = () => {
						if (!alive || !hostRef.current) return;
						const slot = hostRef.current.querySelector('[data-slot="plugin-center.setting"]');
						setEmpty(!slot || slot.children.length === 0);
					};
					const t1 = setTimeout(check, 260), t2 = setTimeout(check, 1000);
					return () => { alive = false; clearTimeout(t1); clearTimeout(t2); };
				}, [id, refreshTick]);
				return h("div", { className: "dshPmDetailSection dshPmCardSlot", ref: hostRef },
					renderSlot ? renderSlot("plugin-center.setting", { initialOpen: true, selectedId: id }) : null,
					empty ? h("p", { className: "dshPmMuted" }, "此插件没有需要配置的设置项。") : null);
			}
			function PluginCenterWorkspace(props) {
				const h = react.createElement;
				const [query, setQuery] = react.useState("");
				const [view, setView] = react.useState("installed");
				const [selected, setSelected] = react.useState(null);
				const [hostEntries, setHostEntries] = react.useState([]);
				const [hostStatus, setHostStatus] = react.useState("loading");
				const [refreshing, setRefreshing] = react.useState(false);
				const [refreshTick, setRefreshTick] = react.useState(0);
				const [expanded, setExpanded] = react.useState({});
				const [menuOpen, setMenuOpen] = react.useState(false);
				const [dialog, setDialog] = react.useState(null);
				const addGroupRef = react.useRef(null);
				const mounted = react.useRef(true);
				react.useEffect(() => {
					mounted.current = true;
					return () => { mounted.current = false; };
				}, []);
				react.useEffect(() => {
					let alive = true;
					Promise.resolve().then(pmFetchHostEntries).then((entries) => {
						if (!alive) return;
						setHostEntries(entries); setHostStatus("ready");
					}, () => {
						if (!alive) return;
						setHostStatus("error");
					}).finally(() => { if (alive) setRefreshing(false); });
					return () => { alive = false; };
				}, [refreshTick]);
				react.useEffect(() => {
					const onChange = () => setRefreshTick((value) => value + 1);
					window.addEventListener("dsh-plugin-center-changed", onChange);
					return () => window.removeEventListener("dsh-plugin-center-changed", onChange);
				}, []);
				react.useEffect(() => {
					if (!menuOpen) return;
					const onDown = (event) => { if (addGroupRef.current && !addGroupRef.current.contains(event.target)) setMenuOpen(false); };
					const onKey = (event) => { if (event.key === "Escape") setMenuOpen(false); };
					document.addEventListener("pointerdown", onDown);
					document.addEventListener("keydown", onKey);
					return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
				}, [menuOpen]);
				react.useEffect(() => {
					if (!dialog) return;
					const onKey = (event) => { if (event.key === "Escape") { event.stopPropagation(); setDialog(null); } };
					document.addEventListener("keydown", onKey, true);
					return () => document.removeEventListener("keydown", onKey, true);
				}, [dialog]);
				const builtin = pmBuiltinCatalog();
				const hosts = hostEntries.filter((entry) => !PM_HIDDEN_THIRD_PARTY.has(entry.moduleName) && !PM_HIDDEN_THIRD_PARTY.has(pmShortName(entry.moduleName))).map((entry) => {
					const meta = pmHostMeta(entry);
					return { kind: "host", key: "host:" + entry.entryId, id: entry.entryId, entryId: entry.entryId, moduleName: entry.moduleName, enabled: entry.enabled === true, label: meta.label, desc: meta.desc, Art: PmArtDefault };
				});
				const groups = [
					{ id: "builtin", label: "内置", items: builtin.map((item) => ({ ...item, kind: "builtin", key: "builtin:" + item.id })) },
					{ id: "host", label: "实验性", items: hosts, limit: 5 }
				];
				const normalized = query.trim().toLocaleLowerCase();
				const searching = normalized.length > 0;
				const filterItem = (item) => !searching || [item.label, item.desc, item.id || "", item.moduleName || ""].join(" ").toLocaleLowerCase().includes(normalized);
				const visibleGroups = groups.map((group) => ({ ...group, filtered: group.items.filter(filterItem) })).filter((group) => group.filtered.length > 0);
				const refresh = () => { setRefreshing(true); setRefreshTick((value) => value + 1); };
				const renderGroup = (group) => {
					const limit = group.limit || 0;
					const expandedNow = searching || !limit || Boolean(expanded[group.id]) || group.filtered.length <= limit;
					let visible = group.filtered;
					if (!expandedNow) {
						visible = group.filtered.slice(0, limit);
						if (selected && selected.key) {
							const selIndex = group.filtered.findIndex((item) => item.key === selected.key);
							if (selIndex >= limit) visible = [...visible.slice(0, limit - 1), group.filtered[selIndex]];
						}
					}
					const remaining = searching || !limit ? 0 : Math.max(0, group.filtered.length - limit);
					return h("section", { className: "dshPmGroup", key: group.id, "data-mine-group": group.id },
						h("div", { className: "dshPmGroupHeader" }, h("h2", { className: "dshPmGroupHeading" }, group.label)),
						h("div", { className: "dshPmEntries" }, visible.map((item) => {
							const active = selected && selected.key === item.key;
							return h("div", { key: item.key, className: "dshPmEntryRow", "data-enabled": item.kind === "host" ? String(item.enabled) : undefined },
								h("button", {
									type: "button", className: "dshPmEntry", "aria-label": item.label, "aria-current": active ? "page" : undefined,
									onClick: () => setSelected({ key: item.key, kind: item.kind, id: item.id, title: item.label, desc: item.desc })
								},
									h("span", { className: "dshPmEntryIcon", "data-muted": item.kind === "host" && item.enabled === false ? "true" : undefined, "aria-hidden": true }, h(item.Art, { size: 22 })),
									h("span", { className: "dshPmEntryLabel" }, item.label)));
						})),
						remaining > 0 && h("button", {
							type: "button", className: "dshPmExpand", "aria-expanded": expandedNow,
							onClick: () => setExpanded((previous) => ({ ...previous, [group.id]: !previous[group.id] }))
						}, expandedNow ? "收起" : "展开其余 " + remaining + " 项"));
				};
				const renderSinglePluginSetting = (slotName, slotProps) => props.renderSlot(slotName, slotProps || {});
				const renderPluginCenterItemDetail = (item) => props.renderSlot("plugin-center.item", { entryId: item.id, title: item.title, description: item.desc });
				let detail;
				if (!selected) {
					detail = h("div", { className: "dshPmEmpty" },
						h("span", { className: "dshPmEmptyArt", "aria-hidden": true }),
						h("h2", null, "管理和配置你的插件"),
						h("p", null, "在这里配置官方插件，安装和管理其他插件"));
				} else if (selected.kind === "builtin") {
					const meta = builtin.find((item) => item.id === selected.id);
					detail = h("div", { className: "dshPmDetailInner", key: "builtin-" + selected.id + "-" + refreshTick },
						h("div", { className: "dshPmDetailHead" }, h("span", { className: "dshPmDetailArt" }, h(meta && meta.Art || PmArtDefault, { size: 28 }))),
						h("div", { className: "dshPmDetailMain" },
							h("h1", { className: "dshPmDetailTitle" }, meta && meta.label || selected.title),
							h("p", { className: "dshPmDetailDesc" }, meta && meta.desc || selected.desc)),
						h(PluginCenterSettingSlot, { renderSlot: renderSinglePluginSetting, id: selected.id, refreshTick }));
				} else {
					detail = h("div", { className: "dshPmDetailInner", key: "host-" + selected.id + "-" + refreshTick },
						renderPluginCenterItemDetail(selected));
				}
				const menuItems = [
					{ id: "add", label: "从来源安装…", onSelect: () => { setMenuOpen(false); setDialog({ kind: "install", mode: "add" }); } },
					{ id: "remove", label: "移除插件…", onSelect: () => { setMenuOpen(false); setDialog({ kind: "install", mode: "remove" }); } },
					{ id: "market", label: "浏览插件市场…", onSelect: () => { setMenuOpen(false); setDialog({ kind: "market" }); } }
				];
				const dialogNode = dialog && h("div", { className: "dshPmOverlay", onMouseDown: (event) => { if (event.target === event.currentTarget) setDialog(null); } },
					h("div", { className: "dshPmDialog", role: "dialog", "aria-modal": "true", "aria-label": dialog.kind === "market" ? "插件市场" : (dialog.mode === "remove" ? "移除插件" : "添加插件"), "data-wide": dialog.kind === "market" ? "true" : undefined },
						h("header", { className: "dshPmDialogHead" },
							h("h2", null, dialog.kind === "market" ? "插件市场" : (dialog.mode === "remove" ? "移除插件" : "添加插件")),
							h("button", { type: "button", className: "dshPmDialogClose", "aria-label": "关闭", onClick: () => setDialog(null) }, h("span", { className: "dshPmIcon" }, h(PmIcon, { name: "close" })))),
						h("div", { className: "dshPmDialogBody" },
							dialog.kind === "market" ? h(DiscoverTab) : h(PluginInstallControls, { key: dialog.mode, initialAction: dialog.mode }))));
				return h("section", { className: "dshPmPage", "data-plugin-panel": "", "aria-busy": refreshing || hostStatus === "loading" },
					h("header", { className: "dshPmBar" },
						h("h1", { className: "dshPmTitle" }, "插件"),
						h("div", { className: "dshPmToolbar" },
							h("div", { role: "tablist", "aria-label": "插件视图", style: { display: "inline-flex", gap: 2, padding: 2, borderRadius: 9, border: "0.5px solid var(--dsw-alias-border-l3)", marginRight: 6 } },
								[["installed", "已安装"], ["discover", "发现"]].map(([id, label]) => h("button", { key: id, type: "button", role: "tab", "aria-selected": view === id, className: "dshPmBtn", style: { height: 28, boxShadow: "none", background: view === id ? "var(--dsw-alias-interactive-bg-hover)" : "transparent" }, onClick: () => setView(id) }, label))),
							h("button", { type: "button", className: "dshPmBtn", disabled: refreshing, "aria-label": "刷新", "aria-busy": refreshing || undefined, onClick: refresh },
								h("span", { className: refreshing ? "dshPmIcon dshPmIconSpin" : "dshPmIcon" }, h(PmIcon, { name: "refresh" })), "刷新"),
							h("div", { className: "dshPmAddGroup", ref: addGroupRef },
								h("button", { type: "button", className: "dshPmBtn dshPmBtnPrimary dshPmAddMain", "aria-label": "添加插件", onClick: () => { setMenuOpen(false); setDialog({ kind: "install", mode: "add" }); } },
									h("span", { className: "dshPmIcon" }, h(PmIcon, { name: "plus" })), "添加插件"),
								h("button", { type: "button", className: "dshPmBtn dshPmBtnPrimary dshPmAddMore", "aria-label": "更多添加方式", "aria-haspopup": "menu", "aria-expanded": menuOpen, onClick: () => setMenuOpen((value) => !value) },
									h("span", { className: "dshPmIcon" }, h(PmIcon, { name: "chevron", size: 12 }))),
								menuOpen && h("div", { className: "dshPmMenu", role: "menu" }, menuItems.map((item) => h("button", { key: item.id, type: "button", role: "menuitem", className: "dshPmMenuItem", onClick: item.onSelect }, item.label)))))),
					h("div", { className: "dshPmBody", style: view === "discover" ? { gridTemplateColumns: "minmax(0,1fr)" } : undefined },
						view === "discover" ? h("div", { style: { minWidth: 0, overflowY: "auto", padding: "24px 40px 40px" } },
							h("div", { style: { maxWidth: 960, margin: "0 auto" } }, h(DiscoverTab)))
						: [
							h("aside", { key: "nav", className: "dshPmNav" },
							h("div", { className: "dshPmSearchHeader" },
								h("div", { className: "dshPmSearchField" },
									h("span", { className: "dshPmSearchLeading", "aria-hidden": true }, h(PmIcon, { name: "search", size: 11 })),
									h("input", { className: "dshPmSearchInput", type: "text", role: "searchbox", value: query, placeholder: "搜索插件名称", "aria-label": "搜索插件名称", onChange: (event) => setQuery(event.target.value), onKeyDown: (event) => { if (event.key === "Escape") { event.preventDefault(); setQuery(""); } } }),
									query.length > 0 && h("button", { type: "button", className: "dshPmSearchClear", "aria-label": "清除插件搜索", onMouseDown: (event) => event.preventDefault(), onClick: () => setQuery("") }, h(PmIcon, { name: "close", size: 12 })))),
							h("div", { className: "dshPmScroll", "data-plugin-scroll-list": "" },
								hostStatus === "loading" && hostEntries.length === 0 && h("p", { className: "dshPmSearchEmpty", role: "status" }, "正在读取插件…"),
								visibleGroups.map(renderGroup),
								searching && visibleGroups.length === 0 && h("p", { className: "dshPmSearchEmpty", role: "status" }, "未找到匹配的插件"),
								hostStatus === "error" && hostEntries.length === 0 && h("p", { className: "dshPmSearchEmpty", role: "alert" }, "读取插件列表失败，请点击刷新重试。"))
						),
							h("div", { key: "detail", className: "dshPmDetail", "data-empty": !selected ? "true" : undefined }, detail)
						]),
					dialogNode);
			}
			//#endregion
			ctx.slots.inject("main",()=>ctx.slots.register({name:"main",key:"plugin-center",locale:NS,children:{"plugin-center.inventory":{kind:"single",scope:"root"},"plugin-center.item":{kind:"single",scope:"root"},"plugin-center.setting":{kind:"list",scope:"root"}}},PluginCenterWorkspace));
            const PluginCenterIcon=({size=16})=>react.createElement("svg",{width:size,height:size,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1,"aria-hidden":true},react.createElement("path",{key:0,d:"M7.84457 5.06199C11.6605 4.93876 14.7962 6.14848 14.8484 7.76397C14.8875 8.97461 13.1838 10.0696 10.7215 10.5942",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}),react.createElement("path",{key:1,d:"M5.12742 8.07731C5.00419 4.26138 6.21391 1.12568 7.8294 1.07351C9.04004 1.03441 10.135 2.73808 10.6596 5.20037",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}),react.createElement("path",{key:2,d:"M8.02457 10.6802C4.20865 10.8034 1.07294 9.5937 1.02077 7.97821C0.981678 6.76758 2.68535 5.67262 5.14763 5.14798",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}),react.createElement("path",{key:3,d:"M10.7476 7.89535C10.8708 11.7113 9.66109 14.847 8.0456 14.8991C6.83496 14.9382 5.74 13.2346 5.21536 10.7723",stroke:"currentColor",vectorEffect:"non-scaling-stroke"}));
            ctx.slots.inject("sidebar.panellist",()=>ctx.slots.register({name:"sidebar.panellist",id:"plugin-center",order:30,label:()=>"插件"},props=>react.createElement(PluginCenterIcon,{size:props?.size})));
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "plugins",
				order: 15,
				label: () => t("nav"),
				locale: NS,
				inject: sectionInjected,
				children: { "settings.plugins.tab": {
					kind: "list",
					scope: "root"
				} }
			}, PluginsSettingsSection));
			ctx.slots.inject("settings.plugins.tab", () => ctx.slots.register({
				name: "settings.plugins.tab",
				id: "market",
				order: 10,
				label: () => "插件市场"
			}, DiscoverTab));
			ctx.slots.inject("settings.plugins.tab", () => ctx.slots.register({
				name: "settings.plugins.tab",
				id: "configurable",
				order: 0,
				label: () => t("configurableTab"),
				locale: NS,
				inject: () => ({ cardCount: ctx.slots.entries("settings.plugin.item").length }),
				children: { "settings.plugin.item": {
					kind: "list",
					scope: "root"
				} }
			}, ConfigurablePluginsTab));
			ctx.slots.inject("plugin-center.setting", function* () {
				yield ctx.slots.register({
					name: "plugin-center.setting",
					id: "bash",
					order: 0,
					locale: NS,
					inject: () => bash.inject()
				}, (props) => props && props.selectedId === "bash" ? react.createElement(BashCard, props) : null);
				yield ctx.slots.register({
					name: "plugin-center.setting",
					id: "agent-loop",
					order: 10,
					locale: NS,
					inject: () => agentLoop.inject()
				}, (props) => props && props.selectedId === "agent-loop" ? react.createElement(AgentLoopCard, props) : null);
				yield ctx.slots.register({
					name: "plugin-center.setting",
					id: "web-search",
					order: 20,
					locale: NS,
					inject: () => webSearch.inject()
				}, (props) => props && props.selectedId === "web-search" ? react.createElement(WebSearchCard, props) : null);
				yield ctx.slots.register({
					name: "plugin-center.setting",
					id: "knowledge",
					order: 30,
					locale: NS,
					inject: () => knowledge.inject()
				}, (props) => props && props.selectedId === "knowledge" ? react.createElement(KnowledgeCard, props) : null);
				yield ctx.slots.register({
					name: "plugin-center.setting",
					id: "memory",
					order: 40,
					locale: NS,
					inject: () => memory.inject()
				}, (props) => props && props.selectedId === "memory" ? react.createElement(MemoryCard, props) : null);
				yield ctx.slots.register({
					name: "plugin-center.setting",
					id: "schedule",
					order: 50,
					locale: NS,
					inject: () => schedule.inject()
				}, (props) => props && props.selectedId === "schedule" ? react.createElement(ScheduleCard, props) : null);
				yield ctx.slots.register({
					name: "plugin-center.setting",
					id: "team",
					order: 60,
					locale: NS,
					inject: () => team.inject()
				}, (props) => props && props.selectedId === "team" ? react.createElement(TeamCard, props) : null);
				yield ctx.slots.register({
					name: "plugin-center.setting",
					id: "security",
					order: 70,
					locale: NS,
					inject: () => security.inject()
				}, (props) => props && props.selectedId === "security" ? react.createElement(SecurityCard, props) : null);
			});
			ctx.slots.inject("settings.plugin.item", function* () {
				yield ctx.slots.register({
					name: "settings.plugin.item",
					id: "bash",
					order: 0,
					locale: NS,
					inject: () => bash.inject()
				}, BashCard);
				yield ctx.slots.register({
					name: "settings.plugin.item",
					id: "agent-loop",
					order: 10,
					locale: NS,
					inject: () => agentLoop.inject()
				}, AgentLoopCard);
				yield ctx.slots.register({
					name: "settings.plugin.item",
					id: "web-search",
					order: 20,
					locale: NS,
					inject: () => webSearch.inject()
				}, WebSearchCard);
				yield ctx.slots.register({
					name: "settings.plugin.item",
					id: "knowledge",
					order: 30,
					locale: NS,
					inject: () => knowledge.inject()
				}, KnowledgeCard);
				yield ctx.slots.register({
					name: "settings.plugin.item",
					id: "memory",
					order: 40,
					locale: NS,
					inject: () => memory.inject()
				}, MemoryCard);
				yield ctx.slots.register({
					name: "settings.plugin.item",
					id: "schedule",
					order: 50,
					locale: NS,
					inject: () => schedule.inject()
				}, ScheduleCard);
				yield ctx.slots.register({
					name: "settings.plugin.item",
					id: "team",
					order: 60,
					locale: NS,
					inject: () => team.inject()
				}, TeamCard);
				yield ctx.slots.register({
					name: "settings.plugin.item",
					id: "security",
					order: 70,
					locale: NS,
					inject: () => security.inject()
				}, SecurityCard);
			});
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map
