window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-client-ui-model-selection",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let _deepseek_ai_cordis = require("@deepseek-ai/cordis");
		let _deepseek_ai_dsh_client_runtime_client = require("@deepseek-ai/dsh-client-runtime/client");
		let react_jsx_runtime = require("react/jsx-runtime");
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		const DshModelChevron = ({ dir, className }) => (0, react_jsx_runtime.jsx)("svg", {
			width: 14, height: 14, viewBox: "1 1 14 14", fill: "none", stroke: "currentColor", strokeWidth: 1, className, "aria-hidden": true,
			children: (0, react_jsx_runtime.jsx)("path", { d: dir === "right" ? "M6 12L9.29289 8.70711C9.68342 8.31658 9.68342 7.68342 9.29289 7.29289L6 4" : "M4 6L7.29289 9.29289C7.68342 9.68342 8.31658 9.68342 8.70711 9.29289L12 6", vectorEffect: "non-scaling-stroke" })
		});
		//#region lib/types/client/directory.js
		/** One session's shared directory controller; disposed with the session scope. */
		var ModelDirectory = class {
			sessions;
			sessionId;
			available;
			saveDefault;
			/** The shared snapshot both entries render from (uSES-safe store). */
			store = (0, _deepseek_ai_dsh_client_runtime_client.createSnapshotStore)({
				current: null,
				routable: null,
				groups: [],
				failures: [],
				status: "idle",
				error: null
			});
			/** Latest operation wins; an older response never overwrites a newer one. */
			generation = 0;
			disposed = false;
			loadPromise = null;
            loadGeneration = 0;
			selectionPromise = null;
			selectionTarget = null;
			/**
			* @param sessions - the session wire face (captured from the plugin's root connection).
			* @param sessionId - the owning session.
			* @param available - whether this session may use Agent-bound model RPCs.
			*/
			constructor(sessions, sessionId, available, saveDefault) {
				this.sessions = sessions;
				this.sessionId = sessionId;
				this.available = available;
				this.saveDefault = saveDefault;
			}
			/** Direct-parent address when this session is an addressed subagent child. */
			subagentAddress() {
				const value = typeof this.available === "function" ? this.available() : undefined;
				return value !== null && typeof value === "object" ? value : void 0;
			}
			/** Ordinary sessions and continuable child sessions offer model selection. */
			isSelectable() {
				const value = typeof this.available === "function" ? this.available() : false;
				if (typeof value === "boolean") return value;
				return value === void 0 || value === null || value.mode === "continuable";
			}
			/**
			* Refresh the advisory directory (both entries call this on open).
			* Failure preserves the last good groups and current selection.
			* @returns the fresh directory value.
			*/
			load() {
                this.assertAvailable();
                if (this.selectionPromise !== null) return this.selectionPromise.then(() => this.load(), () => this.load());
                if (this.loadPromise !== null) return this.loadGeneration === this.generation ? this.loadPromise : this.loadPromise.then(() => this.load(), () => this.load());
                const generation = ++this.generation;
                this.loadGeneration = generation;
                this.store.update((state) => { state.status = "loading"; state.error = null; });
                this.loadPromise = (async () => {
                    await Promise.resolve();
                    try {
                        const { result } = await this.sessions.models({ sessionId: this.sessionId });
                        if (!result.ok) throw new Error(`${result.error.code}: ${result.error.message}`);
                        if (this.disposed || generation !== this.generation) return result.value;
                        const { current, routable, groups, failures } = result.value;
                        this.store.update((state) => {
                            state.current = current; state.routable = routable;
                            state.groups = groups; state.failures = failures;
                            state.status = "ready"; state.error = null;
                        });
                        return result.value;
                    } catch (error) {
                        if (!this.disposed && generation === this.generation) this.store.update((state) => {
                            state.status = "error"; state.error = error instanceof Error ? error.message : String(error);
                        });
                        throw error;
                    } finally { this.loadPromise = null; }
                })();
                return this.loadPromise;
            }
            refresh() {
                if (this.disposed || !this.isSelectable()) return Promise.resolve(this.store.getSnapshot());
                if (this.selectionPromise !== null) return this.selectionPromise.then(() => this.load(), () => this.load());
                if (this.loadPromise !== null) {
                    ++this.generation;
                    return this.loadPromise.then(() => this.load(), () => this.load());
                }
                return this.load();
            }
			/**
			* Select the complete provider/model/reasoning selection (both entries submit through here). Success
			* updates the shared current; failure surfaces on the store and throws so
			* each entry's own retry surface engages.
			* @param selection - provider, provider-owned model id, and optional adapter-owned effort.
			*/
			select(selection, options = {}) {
                this.assertAvailable();
                if (this.selectionPromise !== null) {
                    if (JSON.stringify(selection) === this.selectionTarget) return this.selectionPromise;
                    return Promise.reject(new Error("A model change is already in progress"));
                }
                const generation = ++this.generation;
                this.selectionTarget = JSON.stringify(selection);
                this.store.update((state) => { state.status = "selecting"; state.error = null; });
                this.selectionPromise = (async () => {
                    await Promise.resolve();
                    try {
                        const address = this.subagentAddress();
                        const { result } = address !== void 0 && typeof this.sessions.selectModelByUser === "function"
                            ? await this.sessions.selectModelByUser({childSessionId:address.childSessionId ?? this.sessionId,provider:selection.provider,model:selection.model,...selection.reasoningEffort===void 0?{}:{reasoningEffort:selection.reasoningEffort}})
                            : await this.sessions.selectModel({sessionId:this.sessionId,provider:selection.provider,model:selection.model,executionMode:selection.executionMode??"standard",...selection.reasoningEffort===void 0?{}:{reasoningEffort:selection.reasoningEffort}});
                        if (!result.ok) throw new Error(`${result.error.code}: ${result.error.message}`);
                        if (this.disposed || generation !== this.generation) return;
                        this.store.update((state) => {
                            const selected = result.value.selected;
                            state.current = selected; state.routable = true; state.status = "ready"; state.error = null;
                        });
						try { if(options.saveDefault!==false && address === void 0) await this.saveDefault(result.value.selected); }
                        catch (error) {
                            // The session selection already succeeded and is durable. A
                            // failed global-default write must not report it as rolled back.
                            if (!this.disposed && generation === this.generation) this.store.update((state) => {
                                state.error="Model changed; the default could not be saved: "+(error instanceof Error?error.message:String(error));
                            });
                        }
                    } catch (error) {
                        if (!this.disposed && generation === this.generation) this.store.update((state) => {
                            state.status="error";state.error=error instanceof Error?error.message:String(error);
                        });
                        throw error;
                    } finally { this.selectionPromise=null;this.selectionTarget=null; }
                })();
                return this.selectionPromise;
            }
			/**
			* Repull the restarted Host's projection while retaining the last visible
			* directory. Routability remains unknown until the fresh read succeeds.
			*/
			resetConnected() {
                if (this.disposed) return;
                ++this.generation;
                this.store.update((state) => { state.routable=null;state.status="loading";state.error=null; });
                this.refresh().catch(() => {});
            }
			/** Scope teardown: late settlements lose write access to the store. */
			dispose() {
				this.disposed = true;
			}
			assertAvailable() {
				if (!this.isSelectable()) throw new Error("model selection is unavailable for addressed subagent sessions");
			}
		};
		//#endregion
		//#region lib/types/client/service.js
		/**
		* ModelDirectoryResolver (`ctx.modelDirectories`): the root owner of per-session
		* {@link ModelDirectory} instances. Both selection entries (the /model popup
		* and the composer model seat) resolve their session's directory through
		* this service, which is what makes the dual entry one shared state.
		*
		* Per-session storage follows the client service pattern (InputTriggerService /
		* CommandUiRuntime): a lazy service-internal map whose entry is deleted by the
		* owning scope's disposer. The host `dsh-scope` ScopedLayers registry does
		* does not belong here: it derives scope from the host carrier mechanism
		* (object-keyed), while client scopes tag contexts with branded SessionId
		* strings, and it models global+shadow named registries — this is a
		* per-session singleton with no global layer to merge.
		*/
		/** The `ctx.modelDirectories` session model-selection service. */
		var ModelDirectoryResolver = class extends _deepseek_ai_cordis.Service {
			static inject = [
				"connection",
				"sessions",
				"remote"
			];
			live = { directories: /* @__PURE__ */ new Map() };
			/**
			* @param ctx - owning root context (the service registers itself as `models`).
			*/
			constructor(ctx) {
				super(ctx, "modelDirectories");
				ctx.on("connection/reset", () => {
					for (const directory of this.live.directories.values()) directory.resetConnected();
				});
				const refresh = () => {
					for (const directory of this.live.directories.values()) directory.refresh().catch(() => void 0);
				};
				ctx.remote.$on("llm/adapters-updated", refresh);
				ctx.remote.$on("settings/document-updated", refresh);
			}
			/**
			* Resolve the per-session shared directory (lazy; the scope disposer
			* removes and disposes it). Unknown sessions fail loud.
			* @param sessionId - the owning session.
			* @returns the resident directory both entries share.
			*/
			directoryFor(sessionId) {
				const { live } = this;
				const existing = live.directories.get(sessionId);
				if (existing !== void 0) return existing;
				const sessions = this.ctx.get("sessions");
				const actx = sessions.scope(sessionId);
				if (actx === void 0) throw new Error(`ui-model-selection: session "${String(sessionId)}" resolved no scope`);
				const api = this.ctx.get("connection").api;
				const wire = {
					models: (payload, signal) => api.sessions.models(payload, signal),
					selectModel: (payload, signal) => api.sessions.selectModel(payload, signal),
					selectModelByUser: (payload, signal) => api.subagents.selectModelByUser(payload, signal)
				};
				const directory = new ModelDirectory(wire, sessionId, () => sessions.subagentAddress(sessionId), async (selection) => {
					const response = await api.settings.replace({
						ns: "agent-default-model",
						section: {
							provider: selection.provider,
							model: selection.model,
                            executionMode: selection.executionMode ?? "standard",
							...selection.reasoningEffort === void 0 ? {} : { reasoningEffort: selection.reasoningEffort }
						}
					});
					if (!response.result.ok) throw new Error(`default model update failed: ${response.result.error.message}`);
				});
				live.directories.set(sessionId, directory);
				actx.effect(() => () => {
					directory.dispose();
					live.directories.delete(sessionId);
				}, "ui-model-selection: session directory");
				return directory;
			}
		};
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
		//#region \0dsh-css:D:\HermesTemp\deepseek-harness\packages\client\ui-model-selection\src\client\ModelSelect.module.css.mjs
        const css = ".oHd92q_root{min-width:0;position:relative}.oHd92q_trigger{min-width:0;max-width:360px;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;border-radius:var(--dsw-radius-sm,8px);outline:none;align-items:center;gap:4px;padding:0 4px 0 8px;font-size:13px;font-weight:400;line-height:20px;display:flex}.oHd92q_trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.oHd92q_trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary))}.oHd92q_trigger:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}.oHd92q_triggerLabel{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.oHd92q_triggerEffort{color:var(--dsw-alias-label-caption);flex:none}.oHd92q_chevron{color:var(--dsw-alias-label-caption);flex:none;transition:transform .12s}.oHd92q_chevronOpen{transform:rotate(180deg)}.oHd92q_menu{z-index:20;border:0;background:var(--dsw-specific-menu);width:min(320px,100vw - 32px);max-height:min(480px,100vh - 96px);--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent);color:var(--dsw-alias-label-primary);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);border-radius:16px;flex-direction:column;padding:6px;display:flex;position:absolute;bottom:calc(100% + 8px);right:0;overflow:hidden}.oHd92q_status,.oHd92q_empty{color:var(--dsw-alias-label-tertiary);padding:10px;font-size:13px;line-height:20px}.oHd92q_error,.oHd92q_warning{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);border-radius:8px;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px;padding:7px 8px;font-size:12px;line-height:18px;display:flex}.oHd92q_warning{background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-state-warn-label)}.oHd92q_retry{color:inherit;font:inherit;cursor:pointer;background:0 0;border:none;flex:none;padding:0;font-weight:600}.oHd92q_search{box-sizing:border-box;flex:0 0 38px;min-height:38px;appearance:none;-webkit-appearance:none;width:100%;height:38px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:9px;background:var(--dsw-alias-bg-module-platform,#f5f6f8);color:var(--dsw-alias-label-primary);padding:0 10px;font:inherit;font-size:13px;outline:none}.oHd92q_search:focus{border-color:var(--dsw-alias-state-business-primary,#4d6bfe);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d6bfe) 12%,transparent)}.oHd92q_search::placeholder{color:var(--dsw-alias-label-tertiary)}.oHd92q_groups{min-height:0;overflow-y:auto;overscroll-behavior:contain;margin-top:6px}.oHd92q_group+.oHd92q_group{margin-top:4px}.oHd92q_groupTitle{z-index:1;background:var(--dsw-specific-menu);color:var(--dsw-alias-label-tertiary);padding:5px 8px 3px;font-size:12px;font-weight:500;line-height:18px;position:sticky;top:0}.oHd92q_option{width:100%;min-height:38px;color:inherit;text-align:left;cursor:pointer;background:0 0;border:none;border-radius:10px;outline:none;align-items:center;gap:8px;padding:6px 8px;display:flex}.oHd92q_option:hover:not(:disabled),.oHd92q_option:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}.oHd92q_selected{background:0 0}.oHd92q_option:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}.oHd92q_optionCopy{flex-direction:column;flex:1;min-width:0;display:flex}.oHd92q_modelName{color:inherit;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:500;line-height:20px;overflow:hidden}.oHd92q_description{color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:18px;overflow:hidden}.oHd92q_check{color:var(--dsw-alias-label-primary);flex:0 0 18px;place-items:center;display:grid}.oHd92q_cell{width:100%;height:40px;color:var(--dsw-alias-label-primary);cursor:pointer;text-align:left;background:0 0;border:none;border-radius:10px;align-items:center;gap:8px;padding:0 10px;font-size:14px;line-height:22px;display:flex}.oHd92q_cell:hover{background:var(--dsw-alias-interactive-bg-hover)}.oHd92q_cellLabel{text-overflow:ellipsis;white-space:nowrap;flex:auto;min-width:0;overflow:hidden}.oHd92q_cellValue{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--dsw-alias-label-tertiary);flex:0 auto;overflow:hidden}.oHd92q_cellChevron{color:var(--dsw-alias-label-tertiary);flex:none}.dshEffortSlider{display:flex;flex-direction:column;gap:2px;padding:8px 10px 6px}.dshEffortHead{display:flex;justify-content:space-between;align-items:center;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}.dshEffortHead strong{color:var(--dsw-alias-label-primary);font-weight:600}.dshEffortSlider input[type=range]{width:100%;margin:6px 0 2px;accent-color:var(--dsw-alias-state-business-primary,#4d6bfe);cursor:pointer}.dshEffortSlider input[type=range]:disabled{cursor:default;opacity:.5}.dshEffortTicks{display:grid;gap:2px}.dshEffortTicks button{background:0 0;border:0;padding:2px 0;font:inherit;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}.dshEffortTicks button:first-child{text-align:left}.dshEffortTicks button:last-child:not(:first-child){text-align:right}.dshEffortTicks button[data-active]{color:var(--dsw-alias-label-primary);font-weight:600}.dshEffortTicks button:disabled{cursor:default}.dshContextSection{display:flex;flex-direction:column;gap:3px;padding:8px 10px 6px;margin-top:2px;border-top:1px solid var(--dsw-alias-border-l1,#eee)}.dshContextSection input[type=range]{width:100%;margin:4px 0 2px;accent-color:var(--dsw-alias-state-business-primary,#4d6bfe);cursor:pointer}.dshContextSection input[type=range]:disabled{opacity:.5;cursor:default}.dshContextBar{height:4px;border-radius:2px;background:var(--dsw-alias-bg-layer-2,#eceef2);overflow:hidden;margin:2px 0 6px}.dshContextBar span{display:block;height:100%;background:var(--dsw-alias-state-business-primary,#4d6bfe)}.dshContextActions{display:flex;align-items:center;gap:8px}.dshContextActions button{background:0 0;border:1px solid var(--dsw-alias-border-l2,#ddd);border-radius:14px;padding:2px 10px;font:inherit;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary);cursor:pointer}.dshContextActions button:disabled{opacity:.5;cursor:default}.dshContextHint{flex:1;min-width:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}";
		const tagId = "@deepseek-ai/dsh-client-ui-model-selection/ModelSelect.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-model-selection";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var ModelSelect_module_css_default = {
			"root": "oHd92q_root",
			"warning": "oHd92q_warning",
			"modelName": "oHd92q_modelName",
			"group": "oHd92q_group",
			"chevron": "oHd92q_chevron",
			"empty": "oHd92q_empty",
			"optionCopy": "oHd92q_optionCopy",
			"check": "oHd92q_check",
			"description": "oHd92q_description",
			"cellChevron": "oHd92q_cellChevron",
			"retry": "oHd92q_retry",
			"groups": "oHd92q_groups",
			"error": "oHd92q_error",
			"option": "oHd92q_option",
			"cellValue": "oHd92q_cellValue",
			"chevronOpen": "oHd92q_chevronOpen",
			"selected": "oHd92q_selected",
			"triggerLabel": "oHd92q_triggerLabel",
			"groupTitle": "oHd92q_groupTitle",
			"cell": "oHd92q_cell",
			"cellLabel": "oHd92q_cellLabel",
			"menu": "oHd92q_menu",
			"trigger": "oHd92q_trigger",
			"triggerEffort": "oHd92q_triggerEffort",
			"status": "oHd92q_status"
			,"search": "oHd92q_search"
		};
		//#endregion
		//#region lib/types/client/ModelSelect.js
		/**
		* ModelSelect: the composer's named model seat (`conversation.input.model`).
		* Two-level selection per figma 496:26454's MenuDropdown: the root menu is
		* the Model / Effort row pair (label + current value + a right chevron),
		* each drilling into its own list — the provider-grouped model list over
		* the shared directory, and the effort levels. The trigger (313:14108's
		* ToggleButton) shows both: model name + effort in the caption tone.
		* Data and submission ride the SAME per-session ModelDirectory as the
		* /model popup; exact-model reasoning metadata and the selected effort come
		* from the Host rather than a client-owned vocabulary. A rejected selection
		* announces through the shared transient Toast anchored to the composer
		* card; the in-menu strip with Retry remains the catalog-load surface.
		*/
		/**
		* Render the composer model seat.
		* @param props - owner share (locked) + injected face (shared directory
		* store/verbs) + the standard locale seat.
		* @returns the trigger and, while open, the two-level menu.
		*/
        /** Discrete reasoning slider shared in spirit with the desktop client:
        * the drag or a label click commits one selection; arrow keys stay on
        * the range instead of moving menu focus. */
        function EffortSlider({ choices, current, disabled, onCommit, t }) {
            const index = Math.max(0, choices.findIndex((choice) => choice.effort === current));
            const [draft, setDraft] = (0, react.useState)(null);
            const shown = draft ?? index;
            const commit = (next) => {
                setDraft(null);
                if (next !== index) onCommit(choices[next].effort);
            };
            const valueOf = (event) => Number(event.currentTarget.value);
            return (0, react_jsx_runtime.jsxs)("div", { className: "dshEffortSlider", role: "group", "aria-label": t("menu.effort"), children: [
                (0, react_jsx_runtime.jsxs)("div", { className: "dshEffortHead", children: [(0, react_jsx_runtime.jsx)("span", { children: t("menu.effort") }), (0, react_jsx_runtime.jsx)("strong", { children: choices[shown]?.label })] }),
                choices.length > 1 && (0, react_jsx_runtime.jsx)("input", { type: "range", min: 0, max: choices.length - 1, step: 1, value: shown, disabled, "aria-label": t("menu.effort"), "aria-valuetext": choices[shown]?.label,
                    onChange: (event) => setDraft(valueOf(event)),
                    onPointerUp: (event) => commit(valueOf(event)),
                    onKeyDown: (event) => event.stopPropagation(),
                    onKeyUp: (event) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) commit(valueOf(event)); },
                    onBlur: (event) => { if (draft !== null) commit(valueOf(event)); } }),
                (0, react_jsx_runtime.jsx)("div", { className: "dshEffortTicks", style: { gridTemplateColumns: `repeat(${choices.length},minmax(0,1fr))` }, children: choices.map((choice, at) => (0, react_jsx_runtime.jsx)("button", { type: "button", "data-active": at === shown || void 0, disabled, title: choice.description ?? choice.label, onClick: () => commit(at), children: choice.label }, choice.key)) })
            ] });
        }
        function reasoningEffortLabel(effort, t) {
            const id = typeof effort === "string" ? effort : effort?.id;
            const name = typeof effort === "string" ? effort : effort?.name ?? id ?? "";
            const aliases = { none:["none"], off:["off","disabled"], minimal:["minimal"], low:["low"], medium:["medium"], high:["high"], xhigh:["xhigh","extrahigh"], max:["max","maximum"] };
            return aliases[id]?.includes(String(name).toLowerCase().replace(/[ -]/g, "")) ? t("effort.level." + id) : name;
        }
		/** Bound `context-compaction` settings once the settings service exists. */
		const contextSettingsHolder = { current: null, listeners: new Set() };
		/** Bound `agent-teams` settings: the collaboration plugin switch gates the team option. */
		const teamSettingsHolder = { current: null, listeners: new Set() };
		function useTeamPluginEnabled() {
			return (0, react.useSyncExternalStore)((listener) => {
				teamSettingsHolder.listeners.add(listener);
				const inner = teamSettingsHolder.current?.subscribe(listener);
				return () => {
					teamSettingsHolder.listeners.delete(listener);
					if (typeof inner === "function") inner();
				};
			}, () => teamSettingsHolder.current?.getSnapshot()?.value?.enabled === true);
		}
		const DEFAULT_COMPACT_THRESHOLD = .8;
		const noProjection = () => void 0;
		/** Usage and the automatic compaction threshold of the current model. */
		function ContextSection({ useProjection, current, compact, t }) {
			const pressure = (typeof useProjection === "function" ? useProjection : noProjection)("contextPressure");
			const settings = (0, react.useSyncExternalStore)((listener) => {
				contextSettingsHolder.listeners.add(listener);
				const inner = contextSettingsHolder.current?.subscribe(listener);
				return () => {
					contextSettingsHolder.listeners.delete(listener);
					inner?.();
				};
			}, () => contextSettingsHolder.current?.getSnapshot() ?? null);
			const [draft, setDraft] = (0, react.useState)(null);
			const [compacting, setCompacting] = (0, react.useState)(false);
			const [notice, setNotice] = (0, react.useState)(null);
			const used = pressure?.projectedTokens ?? pressure?.pressureTokens;
			const windowSize = pressure?.contextWindow;
			const compactNumber = (value) => { try { return new Intl.NumberFormat(void 0, { notation: "compact", maximumFractionDigits: 1 }).format(value); } catch { return String(value); } };
			const usage = used === void 0 || windowSize === void 0 ? t("context.unknown") : `${Math.min(100, Math.round(used / windowSize * 100))}% · ${compactNumber(used)} / ${compactNumber(windowSize)}`;
			const key = current === null ? null : `${current.provider}/${current.model}`;
			const thresholds = settings?.value?.thresholds ?? {};
			const stored = key === null ? void 0 : thresholds[key];
			const effective = stored ?? thresholds["*"] ?? DEFAULT_COMPACT_THRESHOLD;
			const shown = draft ?? Math.round(effective * 100);
			const writable = contextSettingsHolder.current !== null && key !== null;
			const commit = (percent) => {
				setDraft(null);
				if (!writable || percent === Math.round(effective * 100)) return;
				contextSettingsHolder.current.set("thresholds", { ...thresholds, [key]: percent / 100 }).catch((error) => setNotice(String(error?.message ?? error)));
			};
			const reset = () => {
				if (!writable || stored === void 0) return;
				const next = { ...thresholds };
				delete next[key];
				contextSettingsHolder.current.set("thresholds", next).catch((error) => setNotice(String(error?.message ?? error)));
			};
			const runCompact = () => {
				setCompacting(true);
				setNotice(null);
				Promise.resolve(compact?.()).then(() => setNotice(t("context.compactStarted")), (error) => setNotice(String(error?.message ?? error))).finally(() => setCompacting(false));
			};
			const valueOf = (event) => Number(event.currentTarget.value);
			return (0, react_jsx_runtime.jsxs)("div", { className: "dshContextSection", role: "group", "aria-label": t("context.title"), children: [
				(0, react_jsx_runtime.jsxs)("div", { className: "dshEffortHead", children: [(0, react_jsx_runtime.jsx)("span", { children: t("context.title") }), (0, react_jsx_runtime.jsx)("strong", { children: usage })] }),
				windowSize !== void 0 && used !== void 0 && (0, react_jsx_runtime.jsx)("div", { className: "dshContextBar", "aria-hidden": true, children: (0, react_jsx_runtime.jsx)("span", { style: { width: `${Math.min(100, used / windowSize * 100)}%` } }) }),
				(0, react_jsx_runtime.jsxs)("div", { className: "dshEffortHead", children: [(0, react_jsx_runtime.jsx)("span", { children: t("context.threshold") }), (0, react_jsx_runtime.jsx)("strong", { children: `${shown}%` })] }),
				(0, react_jsx_runtime.jsx)("input", { type: "range", min: 50, max: 95, step: 5, value: Math.min(95, Math.max(50, shown)), disabled: !writable, "aria-label": t("context.threshold"), "aria-valuetext": `${shown}%`,
					onChange: (event) => setDraft(valueOf(event)),
					onPointerUp: (event) => commit(valueOf(event)),
					onKeyDown: (event) => event.stopPropagation(),
					onKeyUp: (event) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) commit(valueOf(event)); },
					onBlur: (event) => { if (draft !== null) commit(valueOf(event)); } }),
				(0, react_jsx_runtime.jsxs)("div", { className: "dshContextActions", children: [
					(0, react_jsx_runtime.jsx)("span", { className: "dshContextHint", children: stored === void 0 ? t("context.defaultHint") : t("context.customHint") }),
					stored !== void 0 && (0, react_jsx_runtime.jsx)("button", { type: "button", onClick: reset, children: t("context.reset") }),
					compact !== void 0 && (0, react_jsx_runtime.jsx)("button", { type: "button", disabled: compacting, onClick: runCompact, children: compacting ? t("context.compacting") : t("context.compact") })
				] }),
				notice !== null && (0, react_jsx_runtime.jsx)("div", { className: "dshContextHint", role: "status", children: notice })
			] });
		}
		function ModelSelect({ locked, available, directory, load, select, t, useProjection, compact, setTeamEnabled }) {
			const teamPluginEnabled = useTeamPluginEnabled();
			const state = (0, react.useSyncExternalStore)((fn) => directory.subscribe(fn), () => directory.getSnapshot());
			const [open, setOpen] = (0, react.useState)(false);
			const [pane, setPane] = (0, react.useState)("root");
			const [modelQuery,setModelQuery]=(0,react.useState)("");
			const lastActionRef = (0, react.useRef)("load");
			const [toast, setToast] = (0, react.useState)(null);
			const toastSeq = (0, react.useRef)(0);
			const rootRef = (0, react.useRef)(null);
			const [teamEnabled, setTeamEnabledState] = (0, react.useState)(false);
			const [teamPending, setTeamPending] = (0, react.useState)(false);
			const [teamError, setTeamError] = (0, react.useState)(null);
			const toggleTeam = (next) => {
				if (typeof setTeamEnabled !== "function") { setTeamError(t("team.failed", { message: "unavailable" })); return; }
				setTeamPending(true); setTeamError(null);
				Promise.resolve(setTeamEnabled(next)).then((failure) => {
					if (failure) setTeamError(t("team.failed", { message: String(failure) }));
					else setTeamEnabledState(next);
				}, (error) => setTeamError(t("team.failed", { message: error instanceof Error ? error.message : String(error) }))).finally(() => setTeamPending(false));
			};
			(0, react.useEffect)(() => { if (!teamPluginEnabled) setTeamEnabledState(false); }, [teamPluginEnabled]);
			(0, react.useEffect)(() => { if (!teamPluginEnabled) setPane((current) => current === "team" ? "root" : current); }, [teamPluginEnabled]);
			const triggerRef = (0, react.useRef)(null);
			const itemRefs = (0, react.useRef)([]);
			const id = (0, react.useId)();
			const choices = (0, react.useMemo)(() => state.groups.flatMap((group) => group.models.map((model) => ({
				group,
				model,
				selection: {
					provider: group.id,
					model: model.id,
					...model.reasoning?.defaultEffort === void 0 ? {} : { reasoningEffort: model.reasoning.defaultEffort }
				}
			}))), [state.groups]);
			const filteredGroups=(0,react.useMemo)(()=>{const needle=modelQuery.trim().toLocaleLowerCase();if(!needle)return state.groups;return state.groups.map(group=>({...group,models:group.models.filter(model=>(group.name+" "+model.name+" "+model.id).toLocaleLowerCase().includes(needle))})).filter(group=>group.models.length>0)},[state.groups,modelQuery]);
			const currentChoice = choices[state.current === null ? -1 : choices.findIndex((c) => c.selection.provider === state.current?.provider && c.selection.model === state.current.model)];
			const reasoning = currentChoice?.model.reasoning;
			const ultra = currentChoice !== void 0 && state.current?.executionMode === "ultra";
            const effectiveEffort = ultra ? "ultra" : state.current?.reasoningEffort ?? reasoning?.defaultEffort;
			const effortLabel = ultra ? t("effort.ultra") : reasoning === void 0 ? void 0 : effectiveEffort === void 0 ? t("effort.providerDefault") : reasoningEffortLabel(reasoning.efforts.find((level) => level.id === effectiveEffort) ?? effectiveEffort, t);
			const effortChoices = (0, react.useMemo)(() => reasoning === void 0 ? [] : [...reasoning.defaultEffort === void 0 ? [{
				key: "provider-default",
				effort: void 0,
				label: t("effort.providerDefault")
			}] : [], ...reasoning.efforts.map((effort) => ({
				key: `effort:${effort.id}`,
				effort: effort.id,
				label: reasoningEffortLabel(effort, t),
				...effort.description === void 0 ? {} : { description: effort.description }
			})), ...(currentChoice?.model.executionModes?.includes("ultra") ? [{key:"mode:ultra", effort:"ultra", label:t("effort.ultra"), description:t("effort.ultraDescription")}] : [])], [reasoning, currentChoice, t]);
			const busy = state.status === "selecting";
			const reload = () => {
				lastActionRef.current = "load";
				load();
			};
			(0, react.useEffect)(() => {
				if (available) {
					lastActionRef.current = "load";
					load();
				}
			}, [available, load]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const closeOutside = (event) => {
					if (!rootRef.current?.contains(event.target)) setOpen(false);
				};
				document.addEventListener("mousedown", closeOutside);
				return () => {
					document.removeEventListener("mousedown", closeOutside);
				};
			}, [open]);
			if (!available) return null;
			const show = () => {
				setPane(currentChoice === void 0 ? "model" : "root");
				setModelQuery("");
				setOpen(true);
				reload();
			};
			const close = (restoreFocus = false) => {
				setOpen(false);
				setPane("root");
				if (restoreFocus) queueMicrotask(() => {
					triggerRef.current?.focus();
				});
			};
			const moveFocus = (offset) => {
				const items = itemRefs.current.filter((item) => item !== null);
				if (items.length === 0) return;
				const active = items.findIndex((item) => item === document.activeElement);
				items[(Math.max(active, 0) + offset + items.length) % items.length]?.focus();
			};
			const onRootKeyDown = (event) => {
				if (event.key === "Escape" && open) {
					event.preventDefault();
					if (pane !== "root" && currentChoice !== void 0) setPane("root");
					else close(true);
					return;
				}
				if (!open) return;
				if (event.key === "ArrowDown" || event.key === "ArrowUp") {
					event.preventDefault();
					moveFocus(event.key === "ArrowDown" ? 1 : -1);
				}
			};
			const onBlur = (event) => {
				if (event.relatedTarget instanceof Node && rootRef.current?.contains(event.relatedTarget)) return;
				close();
			};
			const settleSelection = (accepted) => {
				if (accepted) {
					if (rootRef.current !== null) close(true);
					return;
				}
				const message = directory.getSnapshot().error;
				if (message !== null) {
					toastSeq.current += 1;
					setToast({
						seq: toastSeq.current,
						text: t("error.action", { message })
					});
				}
			};
			const choose = (selection) => {
				if (state.current?.provider === selection.provider && state.current.model === selection.model) {
					close(true);
					return;
				}
				lastActionRef.current = "select";
				select(selection).then(settleSelection);
			};
			const chooseEffort = (effort) => {
				if (state.current === null) return;
				if (effectiveEffort === effort) {
					close(true);
					return;
				}
				const selection = {
					provider: state.current.provider,
					model: state.current.model,
					executionMode: effort === "ultra" ? "ultra" : "standard",
                    ...effort === void 0 || effort === "ultra" ? {} : { reasoningEffort: effort }
				};
				lastActionRef.current = "select";
				select(selection).then(settleSelection);
			};
			const commitEffort = (effort) => {
				if (state.current === null) return;
				const selection = {
					provider: state.current.provider,
					model: state.current.model,
					executionMode: effort === "ultra" ? "ultra" : "standard",
					...effort === void 0 || effort === "ultra" ? {} : { reasoningEffort: effort }
				};
				lastActionRef.current = "select";
				select(selection).then((accepted) => {
					if (accepted) return;
					const message = directory.getSnapshot().error;
					if (message !== null) {
						toastSeq.current += 1;
						setToast({ seq: toastSeq.current, text: t("error.action", { message }) });
					}
				});
			};
			const waiting = currentChoice === void 0 && state.status === "loading";
			const modelLabel = waiting ? t("trigger.loading") : currentChoice?.model.name ?? t("trigger.fallback");
			const triggerLabel = effortLabel === void 0 ? modelLabel : `${modelLabel} · ${effortLabel}`;
			let triggerAria;
			if (waiting) triggerAria = modelLabel;
			else if (currentChoice === void 0) triggerAria = t("trigger.selectAria");
			else if (effortLabel === void 0) triggerAria = t("trigger.aria", { model: modelLabel });
			else triggerAria = t("trigger.ariaEffort", { model: modelLabel, effort: effortLabel });
			itemRefs.current = [];
			let itemIndex = 0;
			const itemRef = () => {
				const at = itemIndex++;
				return (node) => {
					itemRefs.current[at] = node;
				};
			};
			return (0, react_jsx_runtime.jsxs)("div", {
				ref: rootRef,
				className: ModelSelect_module_css_default.root,
				onKeyDown: onRootKeyDown,
				onBlur,
				children: [
					(0, react_jsx_runtime.jsxs)("button", {
						ref: triggerRef,
						type: "button",
						className: ModelSelect_module_css_default.trigger,
						"aria-label": triggerAria,
						"aria-haspopup": "menu",
						"aria-expanded": open,
						"aria-controls": open ? `${id}-menu` : void 0,
						title: triggerLabel,
						disabled: locked,
						onClick: () => {
							if (open) close();
							else show();
						},
						children: [
							(0, react_jsx_runtime.jsx)("span", {
								className: ModelSelect_module_css_default.triggerLabel,
								children: modelLabel
							}),
							effortLabel !== void 0 && (0, react_jsx_runtime.jsx)("span", {
								className: ModelSelect_module_css_default.triggerEffort,
								children: effortLabel
							}),
							(0, react_jsx_runtime.jsx)(DshModelChevron, { className: clsx(ModelSelect_module_css_default.chevron, open && ModelSelect_module_css_default.chevronOpen) })
						]
					}),
					open && (0, react_jsx_runtime.jsxs)("div", {
						id: `${id}-menu`,
						className: ModelSelect_module_css_default.menu,
						role: "menu",
						"aria-label": t("menu.aria"),
						"aria-busy": state.status === "loading" || busy,
						children: [
							pane === "root" && (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [(0, react_jsx_runtime.jsxs)("button", {
								ref: itemRef(),
								type: "button",
								role: "menuitem",
								className: ModelSelect_module_css_default.cell,
								onClick: () => {
									setPane("model");
								},
								children: [
									(0, react_jsx_runtime.jsx)("span", {
										className: ModelSelect_module_css_default.cellLabel,
										children: t("menu.model")
									}),
									(0, react_jsx_runtime.jsx)("span", {
										className: ModelSelect_module_css_default.cellValue,
										children: modelLabel
									}),
									(0, react_jsx_runtime.jsx)(DshModelChevron, { dir: "right", className: ModelSelect_module_css_default.cellChevron })
								]
							}), teamPluginEnabled && (0, react_jsx_runtime.jsxs)("button", {
								ref: itemRef(),
								type: "button",
								role: "menuitem",
								className: ModelSelect_module_css_default.cell,
								"data-model-menu-pane": "agent-team",
								disabled: locked,
								onClick: () => { setPane("team"); setTeamError(null); },
								children: [
									(0, react_jsx_runtime.jsx)("span", { className: ModelSelect_module_css_default.cellLabel, children: t("team.title") }),
									(0, react_jsx_runtime.jsx)("span", { className: ModelSelect_module_css_default.cellValue, children: t(teamEnabled ? "team.on" : "team.off") }),
									(0, react_jsx_runtime.jsx)(DshModelChevron, { dir: "right", className: ModelSelect_module_css_default.cellChevron })
								]
							}), reasoning !== void 0 && effortChoices.length > 0 && (0, react_jsx_runtime.jsx)(EffortSlider, { choices: effortChoices, current: ultra ? "ultra" : effectiveEffort, disabled: busy, onCommit: commitEffort, t }), currentChoice !== void 0 && (0, react_jsx_runtime.jsx)(ContextSection, { useProjection, current: state.current, compact, t })] }),
							pane === "model" && (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								(0,react_jsx_runtime.jsx)("input",{type:"search",className:ModelSelect_module_css_default.search,value:modelQuery,"aria-label":t("search"),placeholder:t("search"),autoFocus:true,onChange:event=>setModelQuery(event.target.value),onKeyDown:event=>{if(event.key==="Escape"){event.preventDefault();event.stopPropagation();if(currentChoice===void 0)close(true);else setPane("root")}}}),
								state.status === "loading" && (0, react_jsx_runtime.jsx)("div", {
									className: ModelSelect_module_css_default.status,
									children: t("status.loading")
								}),
								state.error !== null && lastActionRef.current === "load" && (0, react_jsx_runtime.jsxs)("div", {
									className: ModelSelect_module_css_default.error,
									children: [(0, react_jsx_runtime.jsx)("span", { children: t("error.action", { message: state.error }) }), (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: ModelSelect_module_css_default.retry,
										onClick: reload,
										children: t("retry")
									})]
								}),
								state.failures.map((failure) => (0, react_jsx_runtime.jsxs)("div", {
									className: ModelSelect_module_css_default.warning,
									children: [(0, react_jsx_runtime.jsx)("span", { children: t("warning.groupLoad", {
										name: failure.name,
										message: failure.message
									}) }), (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: ModelSelect_module_css_default.retry,
										onClick: reload,
										children: t("retry")
									})]
								}, failure.id)),
								(0, react_jsx_runtime.jsx)("div", {
									className: clsx(ModelSelect_module_css_default.groups, "scrollable"),
									hidden: filteredGroups.length === 0,
									children: filteredGroups.map((group) => {
										const headingId = `${id}-${group.id}`;
										return (0, react_jsx_runtime.jsxs)("section", {
											role: "group",
											"aria-labelledby": headingId,
											className: ModelSelect_module_css_default.group,
											children: [(0, react_jsx_runtime.jsx)("div", {
												className: ModelSelect_module_css_default.groupTitle,
												id: headingId,
												children: group.name
											}), group.models.map((model) => {
												const selected = state.current?.provider === group.id && state.current.model === model.id;
												return (0, react_jsx_runtime.jsxs)("button", {
													ref: itemRef(),
													type: "button",
													role: "menuitemradio",
													"aria-checked": selected,
													className: clsx(ModelSelect_module_css_default.option, selected && ModelSelect_module_css_default.selected),
													title: model.name,
													disabled: busy,
													onClick: () => {
														choose({
															provider: group.id,
															model: model.id
														});
													},
													children: [(0, react_jsx_runtime.jsxs)("span", {
														className: ModelSelect_module_css_default.optionCopy,
														children: [(0, react_jsx_runtime.jsx)("span", {
															className: ModelSelect_module_css_default.modelName,
															children: model.name
														}), model.description !== void 0 && (0, react_jsx_runtime.jsx)("span", {
															className: ModelSelect_module_css_default.description,
															children: model.description
														})]
													}), (0, react_jsx_runtime.jsx)("span", {
														className: ModelSelect_module_css_default.check,
														children: selected ? (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutline16, {}) : null
													})]
												}, model.id);
											})]
										}, group.id);
									})
								}),
								state.status === "ready" && filteredGroups.length === 0 && (0, react_jsx_runtime.jsx)("div", {
									className: ModelSelect_module_css_default.empty,
									role: "status",
									children: t(choices.length === 0 ? "empty.models" : "search.empty")
								})
							] }),
							pane === "team" && teamPluginEnabled && (0, react_jsx_runtime.jsxs)("div", { className: "dshTeamMenuPane", "data-model-menu-team": true, children: [
								(0, react_jsx_runtime.jsxs)("label", { className: "dshTeamMenuRow", children: [
									(0, react_jsx_runtime.jsx)("span", { className: "dshTeamMenuLabel", children: t("team.label") }),
									(0, react_jsx_runtime.jsx)("input", { type: "checkbox", role: "switch", checked: teamEnabled, disabled: locked || teamPending, "aria-label": t("team.label"), onChange: (event) => toggleTeam(event.target.checked) })
								] }),
								(0, react_jsx_runtime.jsx)("p", { className: "dshTeamMenuDescription", children: t("team.description") }),
								teamError && (0, react_jsx_runtime.jsx)("div", { className: "dshTeamMenuDescription", role: "alert", children: teamError }),
								(0, react_jsx_runtime.jsx)("style", { children: ".dshTeamMenuPane{padding:10px 12px 12px;display:flex;flex-direction:column;gap:8px}.dshTeamMenuRow{display:flex;align-items:center;justify-content:space-between;gap:12px}.dshTeamMenuLabel{font-size:14px;line-height:22px;color:var(--dsw-alias-label-primary)}.dshTeamMenuDescription{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}" })
							] }),
							pane === "effort" && (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [state.error !== null && lastActionRef.current === "load" && (0, react_jsx_runtime.jsxs)("div", {
								className: ModelSelect_module_css_default.error,
								children: [(0, react_jsx_runtime.jsx)("span", { children: t("error.action", { message: state.error }) }), (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: ModelSelect_module_css_default.retry,
									onClick: reload,
									children: t("action.reload")
								})]
							}), effortChoices.length === 0 ? (0, react_jsx_runtime.jsx)("div", {
								className: ModelSelect_module_css_default.empty,
								children: t("empty.efforts")
							}) : effortChoices.map((level) => (0, react_jsx_runtime.jsxs)("button", {
								ref: itemRef(),
								type: "button",
								role: "menuitemradio",
								"aria-checked": effectiveEffort === level.effort,
								className: clsx(ModelSelect_module_css_default.option, effectiveEffort === level.effort && ModelSelect_module_css_default.selected),
								disabled: busy,
								onClick: () => {
									chooseEffort(level.effort);
								},
								children: [(0, react_jsx_runtime.jsxs)("span", {
									className: ModelSelect_module_css_default.optionCopy,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: ModelSelect_module_css_default.modelName,
										children: level.label
									}), level.description !== void 0 && (0, react_jsx_runtime.jsx)("span", {
										className: ModelSelect_module_css_default.description,
										children: level.description
									})]
								}), (0, react_jsx_runtime.jsx)("span", {
									className: ModelSelect_module_css_default.check,
									children: effectiveEffort === level.effort ? (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutline16, {}) : null
								})]
							}, level.key))] })
						]
					}),
					toast !== null && (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
						text: toast.text,
						icon: (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconWarningOutline16, {}),
						anchor: rootRef.current?.closest("[data-composer-card]") ?? null,
						onDone: () => {
							setToast(null);
						}
					}, toast.seq)
				]
			});
		}
		//#endregion
		//#region lib/types/client/locales.js
		/**
		* `model` namespace dictionaries.
		*
		* `trigger.selectAria` reads identically to `trigger.fallback` today and is
		* still a separate key: the visible fallback label and the accessible name of
		* an unset trigger are free to diverge per locale, and folding it into
		* `trigger.aria` would announce the degenerate "Select model, current Select
		* model".
		*/
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			"effort.level.none": "不推理",
			"effort.level.off": "关闭",
			"effort.level.minimal": "极低",
			"effort.level.low": "低",
			"effort.level.medium": "中",
			"effort.level.high": "高",
			"effort.level.xhigh": "极高",
			"effort.level.max": "最高",
			"effort.ultra": "Ultra · 自动分工",
			"effort.ultraDescription": "最高支持推理与有界子任务并行",
			"command.description": "选择本会话使用的模型",
			"option.loadError": "目录加载失败：{message}",
			"trigger.fallback": "请选择模型",
			"trigger.loading": "正在加载模型…",
			"trigger.selectAria": "请选择模型",
			"trigger.aria": "选择模型，当前 {model}",
			"trigger.ariaEffort": "选择模型，当前 {model}，推理等级 {effort}",
			"menu.aria": "模型与推理等级",
			"menu.model": "模型",
			"team.title": "智能体团队协作",
			"team.on": "开启",
			"team.off": "关闭",
			"team.label": "开启智能体团队协作",
			"team.description": "通过共享任务板协调多个智能体的分工与进度，复杂任务表现更佳，token 开销也相应更高。",
			"team.failed": "无法确认智能体团队协作设置已保存，请重试：{message}",
			"menu.effort": "推理等级",
			"search": "搜索模型名称、ID 或连接",
			"effort.providerDefault": "提供方默认",
			"context.title": "上下文",
			"context.unknown": "尚无用量",
			"context.threshold": "自动压缩阈值",
			"context.defaultHint": "使用默认阈值",
			"context.customHint": "当前模型使用自定义阈值",
			"context.reset": "恢复默认",
			"context.compact": "立即压缩",
			"context.compacting": "压缩中…",
			"context.compactStarted": "已开始压缩",
			"status.loading": "正在刷新模型列表…",
			"error.action": "模型操作失败：{message}",
			"action.reload": "重新加载",
			"warning.groupLoad": "{name} 加载失败：{message}",
			"empty.models": "暂无可用模型",
			"search.empty": "没有匹配的模型。",
			"empty.efforts": "当前模型未提供推理等级。"
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"effort.level.none": "None",
			"effort.level.off": "Off",
			"effort.level.minimal": "Minimal",
			"effort.level.low": "Low",
			"effort.level.medium": "Medium",
			"effort.level.high": "High",
			"effort.level.xhigh": "Extra high",
			"effort.level.max": "Max",
			"effort.ultra": "Ultra · Auto delegation",
			"effort.ultraDescription": "Highest supported reasoning with bounded parallel subtasks",
			"command.description": "Select the model for this conversation",
			"option.loadError": "Catalog failed to load: {message}",
			"trigger.fallback": "Select model",
			"trigger.loading": "Loading models…",
			"trigger.selectAria": "Select model",
			"trigger.aria": "Select model, current {model}",
			"trigger.ariaEffort": "Select model, current {model}, reasoning effort {effort}",
			"menu.aria": "Model and reasoning effort",
			"menu.model": "Model",
			"team.title": "Agent teamwork",
			"team.on": "On",
			"team.off": "Off",
			"team.label": "Enable agent teamwork",
			"team.description": "Coordinate multiple agents through a shared task board. Complex tasks benefit, with higher token usage.",
			"team.failed": "Could not confirm the agent teamwork setting was saved; try again: {message}",
			"menu.effort": "Effort",
			"search": "Search model name, ID, or connection",
			"effort.providerDefault": "Default",
			"context.title": "Context",
			"context.unknown": "No usage yet",
			"context.threshold": "Auto-compact at",
			"context.defaultHint": "Default threshold",
			"context.customHint": "Custom for this model",
			"context.reset": "Reset",
			"context.compact": "Compact now",
			"context.compacting": "Compacting…",
			"context.compactStarted": "Compaction started",
			"status.loading": "Refreshing model list…",
			"error.action": "Model operation failed: {message}",
			"action.reload": "Reload",
			"warning.groupLoad": "{name} failed to load: {message}",
			"empty.models": "No models available.",
			"search.empty": "No matching models.",
			"empty.efforts": "This model provides no reasoning effort levels."
		};
		//#endregion
		//#region lib/types/client/index.js
		/** One selectable row's id: an opaque row key (resolved by lookup, never parsed). */
		function rowId(providerId, modelId) {
			return `${providerId}/${modelId}`;
		}
		/** Flatten the directory into popup rows; failure rows are listed for visibility but never selectable. */
		function optionsOf(directory, t) {
			const rows = [];
			for (const group of directory.groups) for (const model of group.models) rows.push({
				id: rowId(group.id, model.id),
				label: model.name,
				detail: model.description !== void 0 ? `${group.name} · ${model.description}` : group.name,
				...directory.current !== null && directory.current.provider === group.id && directory.current.model === model.id ? { active: true } : {}
			});
			for (const failure of directory.failures) rows.push({
				id: `failure/${failure.id}`,
				label: failure.name,
				detail: t("option.loadError", { message: failure.message })
			});
			return rows;
		}
		/**
		* Resolve a picked row back to its model selection by matching against the loaded
		* groups (the same data the rows were built from — ids stay opaque).
		* @param state - the session's directory snapshot.
		* @param id - the picked row id.
		* @returns the row's model selection, or undefined for failure rows / stale ids.
		*/
		function selectionOf(state, id) {
			for (const group of state.groups) for (const model of group.models) {
				if (rowId(group.id, model.id) !== id) continue;
				const reasoningEffort = state.current?.provider === group.id && state.current.model === model.id ? state.current?.reasoningEffort ?? model.reasoning?.defaultEffort : model.reasoning?.defaultEffort;
				return {
					provider: group.id,
					model: model.id,
					executionMode: state.current?.provider === group.id && state.current?.model === model.id ? state.current.executionMode ?? "standard" : "standard",
                    ...reasoningEffort === void 0 ? {} : { reasoningEffort }
				};
			}
		}
		/**
		* Whether a Session offers model selection: ordinary Sessions and
		* continuable subagent children do; other addressed children do not.
		* Shared by the /model command and the composer seat.
		* @param sessions - sessions service exposing subagentAddress(sessionId).
		* @param sessionId - the session to check.
		* @returns whether model selection is available for this session.
		*/
		function modelSelectable(sessions, sessionId) {
			const address = sessions.subagentAddress(sessionId);
			return address === void 0 || address.mode === "continuable";
		}
		/** Dictionary namespace owned by this plugin. */
		const NS = "model";
		/** Required services: the contribution registry, the seat's slot registry, locale, and the service's own faces. */
		const inject = [
			"commandUi",
			"connection",
			"locale",
			"sessions",
			"slots",
			"remote"
		];
		/**
		* Client plugin body: mount ModelDirectoryResolver, register the `model` dictionaries,
		* then register the /model popup contribution and the composer model seat
		* over the service.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "ui-model-selection: dictionaries");
			const t = ctx.locale.bind(NS);
			ctx.plugin(ModelDirectoryResolver);
			ctx.inject(["commandUi", "modelDirectories"], (scope) => {
				const command = scope.get("commandUi");
				const models = scope.modelDirectories;
				const sessions = scope.sessions;
				scope.effect(() => command.register({
					name: "model",
					description: t("command.description"),
					available: (session) => modelSelectable(sessions, session.sessionId),
					ui: {
						kind: "popupSelect",
						options: async (session) => {
							if (!modelSelectable(sessions, session.sessionId)) throw new Error("model selection is unavailable for addressed subagent sessions");
							return optionsOf(await models.directoryFor(session.sessionId).load(), t);
						},
						onSelect: async (option, session) => {
							if (!modelSelectable(sessions, session.sessionId)) throw new Error("model selection is unavailable for addressed subagent sessions");
							const directory = models.directoryFor(session.sessionId);
							const selection = selectionOf(directory.store.getSnapshot(), option.id);
							if (selection === void 0) throw new Error("this provider's catalog failed to load — pick a model from a loaded group");
							await directory.select(selection);
						}
					}
				}), "ui-model-selection: /model contribution");
			});
			ctx.inject(["settingsScope"], (scope) => {
				contextSettingsHolder.current = scope.settingsScope.bind({ namespace: "context-compaction", decode: (value) => ({ thresholds: value?.thresholds !== null && typeof value?.thresholds === "object" ? value.thresholds : {} }) });
				teamSettingsHolder.current = scope.settingsScope.bind({ namespace: "agent-teams" });
				for (const listener of [...contextSettingsHolder.listeners]) listener();
				for (const listener of [...teamSettingsHolder.listeners]) listener();
				scope.effect(() => () => {
					contextSettingsHolder.current = null;
					teamSettingsHolder.current = null;
					for (const listener of [...contextSettingsHolder.listeners]) listener();
					for (const listener of [...teamSettingsHolder.listeners]) listener();
				}, "ui-model-selection: context settings");
			});
			ctx.inject(["slots", "modelDirectories"], (scope) => {
				const models = scope.modelDirectories;
				const sessions = scope.sessions;
				scope.slots.inject("conversation.input.model", () => scope.slots.register({
					name: "conversation.input.model",
					locale: NS,
					inject: (sessionId) => {
						const directory = models.directoryFor(sessionId);
						const available = modelSelectable(sessions, sessionId);
						const connection = scope.get("connection");
						return {
							available,
							setTeamEnabled: async (enabled) => {
								const response = await connection.api.agentTeams.setEnabled({ sessionId, enabled });
								return response?.result?.ok === false ? response.result.error?.message ?? "Request failed" : null;
							},
							directory: directory.store,
							load: () => {
								if (available) directory.load().catch(() => {});
							},
							select: (selection) => available ? directory.select(selection,{saveDefault:false}).then(() => true, () => false) : Promise.resolve(false),
							compact: available ? async () => {
								const response = await fetch("/api/commands.execute", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "client-request", rpcId: `compact-${Date.now()}-${Math.random().toString(36).slice(2)}`, method: "commands.execute", payload: { args: { agentId: sessionId, line: "/compact" } } }) });
								const value = await response.json();
								const outcome = value?.result?.value?.result;
								if (value?.result?.ok !== true) throw new Error(value?.result?.error?.message ?? `HTTP ${response.status}`);
								if (outcome !== void 0 && outcome.kind !== "success") throw new Error(outcome.text ?? outcome.kind);
							} : void 0
						};
					}
				}, ModelSelect));
			});
		}
		//#endregion
		exports.ModelDirectory = ModelDirectory;
		exports.ModelDirectoryResolver = ModelDirectoryResolver;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map
