window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-client-ui-settings-models-rc",
	factory: (platformRequire) => {
		const React = platformRequire("react");
		const runtime = platformRequire("@deepseek-ai/dsh-client-runtime/client");
		const basePrimitives = platformRequire("@deepseek-ai/dsh-client-ui-primitives");
		const ICONS = {"plus-outline":{"size":16,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" stroke-width=\"1\"><path vector-effect=\"non-scaling-stroke\" d=\"M8 2V14\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M2 8H14\" stroke=\"currentColor\"></path></svg>"},"check-outline":{"size":16,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" stroke-width=\"1\"><path vector-effect=\"non-scaling-stroke\" d=\"M2.25 8.5L5.49732 11.7473C5.90519 12.1552 6.57263 12.1344 6.95426 11.7018L13.75 4\" stroke=\"currentColor\"></path></svg>"},"chevron-down-outline":{"size":14,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"1 1 14 14\" fill=\"none\" stroke-width=\"1\"><path vector-effect=\"non-scaling-stroke\" d=\"M4 6L7.29289 9.29289C7.68342 9.68342 8.31658 9.68342 8.70711 9.29289L12 6\" stroke=\"currentColor\"></path></svg>"},"chevron-right-outline":{"size":14,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"1 1 14 14\" fill=\"none\" stroke-width=\"1\"><path vector-effect=\"non-scaling-stroke\" d=\"M6 12L9.29289 8.70711C9.68342 8.31658 9.68342 7.68342 9.29289 7.29289L6 4\" stroke=\"currentColor\"></path></svg>"},"edit-outline":{"size":16,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" stroke-width=\"1\"><path vector-effect=\"non-scaling-stroke\" d=\"M8.85596 2.19971H4.19971C3.09514 2.19971 2.19971 3.09514 2.19971 4.19971V11.8003C2.19971 12.9049 3.09514 13.8003 4.19971 13.8003H11.8003C12.9049 13.8003 13.8003 12.9049 13.8003 11.8003V7.89893\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M7.7849 8.23878L13.888 2.13574\" stroke=\"currentColor\"></path></svg>"},"trash-outline":{"size":16,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 16\" fill=\"none\" stroke-width=\"1\"><path vector-effect=\"non-scaling-stroke\" d=\"M1.28149 3.88831H14.7187\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M5.41602 3.88833V2.47962C5.41602 2.29282 5.52492 2.11366 5.71876 1.98157C5.9126 1.84948 6.17551 1.77527 6.44964 1.77527H9.55053C9.82466 1.77527 10.0876 1.84948 10.2814 1.98157C10.4753 2.11366 10.5842 2.29282 10.5842 2.47962V3.88833\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M2.57349 3.88831L3.19366 13.2943C3.21937 13.5502 3.33952 13.7872 3.53065 13.9593C3.72178 14.1313 3.97016 14.2259 4.22729 14.2246H11.7728C12.0299 14.2259 12.2783 14.1313 12.4694 13.9593C12.6605 13.7872 12.7807 13.5502 12.8064 13.2943L13.4266 3.88831\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M6.44946 6.98926V11.1238\" stroke=\"currentColor\"></path><path vector-effect=\"non-scaling-stroke\" d=\"M9.55054 6.98926V11.1238\" stroke=\"currentColor\"></path></svg>"},"drag-dots-fill":{"size":14,"aspect":[8,14],"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 8 14\" fill=\"currentColor\"><circle cx=\"2\" cy=\"3\" r=\"1\"></circle><circle cx=\"6\" cy=\"3\" r=\"1\"></circle><circle cx=\"2\" cy=\"7\" r=\"1\"></circle><circle cx=\"6\" cy=\"7\" r=\"1\"></circle><circle cx=\"2\" cy=\"11\" r=\"1\"></circle><circle cx=\"6\" cy=\"11\" r=\"1\"></circle></svg>"}};
		function makeIcon(art) {
			return function Icon({ size = art.size, className } = {}) {
				const height = size;
				const width = art.aspect === undefined ? size : (size * art.aspect[0]) / art.aspect[1];
				let html = art.svg;
				html = html.replace("<svg ", `<svg width="${width}" height="${height}" class="dshRcIconSvg" `);
				return React.createElement("span", {
					className,
					style: { display: "inline-flex", width, height, flex: "0 0 auto", lineHeight: 0, verticalAlign: "middle" },
					"aria-hidden": "true",
					dangerouslySetInnerHTML: { __html: html }
				});
			};
		}
		const Icons = {
			IconPlusOutlineRegular: makeIcon(ICONS["plus-outline"]),
			IconCheckOutlineRegular: makeIcon(ICONS["check-outline"]),
			IconChevronDownOutlineRegular: makeIcon(ICONS["chevron-down-outline"]),
			IconChevronRightOutlineRegular: makeIcon(ICONS["chevron-right-outline"]),
			IconEditOutlineRegular: makeIcon(ICONS["edit-outline"]),
			IconTrashOutlineRegular: makeIcon(ICONS["trash-outline"]),
			IconDragDotsFillRegular: makeIcon(ICONS["drag-dots-fill"])
		};
		function cx(base, extra) {
			return extra === undefined || extra === null || extra === "" ? base : `${base} ${String(extra)}`;
		}
		function Switch({ checked, onChange, label, disabled = false, title, className, autoFocus, describedBy }) {
			return React.createElement("button", {
				type: "button",
				role: "switch",
				"aria-checked": checked,
				"aria-label": label,
				"aria-describedby": describedBy,
				title,
				disabled,
				autoFocus,
				className: cx("dshRcSwitch", className),
				onClick: () => { onChange(!checked); }
			}, React.createElement("span", { className: "dshRcSwitchThumb" }));
		}
		function Checkbox({ checked, onChange, label, disabled = false, title, className, modalAutofocus = false, indeterminate = false }) {
			return React.createElement("label", { className: cx("dshRcCheckbox", className), title },
				React.createElement("span", { className: "dshRcCheckboxControl" },
					React.createElement("input", {
						type: "checkbox",
						checked,
						disabled,
						ref: (element) => { if (element !== null) element.indeterminate = indeterminate; },
						"data-modal-autofocus": modalAutofocus || undefined,
						onChange: (event) => { onChange(event.target.checked); }
					}),
					React.createElement("span", { className: "dshRcCheckboxMark", "aria-hidden": "true" }, React.createElement(Icons.IconCheckOutlineRegular, { size: 12 })),
					React.createElement("span", { className: "dshRcCheckboxDash", "aria-hidden": "true" })
				),
				React.createElement("span", null, label)
			);
		}
		function isWalkKey(key) {
			return key === "ArrowLeft" || key === "ArrowRight" || key === "ArrowUp" || key === "ArrowDown" || key === "Home" || key === "End";
		}
		function walkOptions(options, from, key) {
			const enabled = options.filter((option) => option.disabled !== true);
			if (key === "Home") return enabled[0];
			if (key === "End") return enabled[enabled.length - 1];
			const step = key === "ArrowRight" || key === "ArrowDown" ? 1 : -1;
			const count = options.length;
			for (let offset = 1; offset < count; offset += 1) {
				const candidate = options[((from + step * offset) % count + count) % count];
				if (candidate !== undefined && candidate.disabled !== true) return candidate;
			}
			return undefined;
		}
		function SegmentedControl({ id, value, options, onChange, label, disabled = false, className }) {
			const list = React.useRef(null);
			const selected = options.findIndex((option) => option.value === value);
			React.useEffect(() => {
				const root = list.current;
				if (root === null) return;
				if (!root.contains(document.activeElement)) return;
				const active = root.querySelector('[role="tab"][aria-selected="true"]');
				if (active) active.focus();
			}, [value]);
			const onKeyDown = (event) => {
				if (!isWalkKey(event.key)) return;
				event.preventDefault();
				const target = walkOptions(options, selected, event.key);
				if (target !== undefined && target.value !== value) onChange(target.value);
			};
			const indicatorStyle = {
				"--dsh-segment-count": String(options.length),
				"--dsh-segment-index": String(selected)
			};
			return React.createElement("div", {
				ref: list,
				role: "tablist",
				"aria-label": label,
				className: cx("dshRcSegmented", className),
				style: indicatorStyle
			},
				React.createElement("span", { "aria-hidden": "true", className: "dshRcSegmentedIndicator" }),
				options.map((option) => {
					const active = option.value === value;
					return React.createElement("button", {
						key: option.value,
						id: `${id}-${option.value}`,
						type: "button",
						role: "tab",
						"aria-selected": active,
						"aria-controls": `${id}-${option.value}-panel`,
						tabIndex: active ? 0 : -1,
						disabled: disabled || option.disabled === true,
						title: option.title,
						className: "dshRcSegmentedTab",
						onClick: () => { if (!active) onChange(option.value); },
						onKeyDown
					}, option.label);
				})
			);
		}
		function sameRows(previous, next) {
			return previous.rowKeys.length === next.rowKeys.length && previous.rowKeys.every((key, index) => key === next.rowKeys[index]);
		}
		function visibleViewport(list) {
			const rect = list.getBoundingClientRect();
			return {
				top: Math.max(0, rect.top),
				bottom: Math.min(window.innerHeight, rect.bottom),
				left: Math.max(0, rect.left),
				right: Math.min(window.innerWidth, rect.right)
			};
		}
		function intersects(row, viewport) {
			return row.bottom > viewport.top && row.top < viewport.bottom && row.right > viewport.left && row.left < viewport.right;
		}
		class AnimatedRows extends React.Component {
			constructor(props) {
				super(props);
				this.armed = false;
				this.list = React.createRef();
				this.overlay = React.createRef();
				this.movements = new Map();
				this.exits = new Map();
			}
			getSnapshotBeforeUpdate(previous) {
				const list = this.list.current;
				if (!this.armed || sameRows(previous, this.props) || previous.resetKey !== this.props.resetKey
					|| !previous.ready || !this.props.ready || list === null
					|| typeof list.animate !== "function"
					|| window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
				const viewport = visibleViewport(list);
				const positions = this.readPositions();
				const nextKeys = new Set(this.props.rowKeys);
				const removed = new Map();
				for (const [key, row] of positions) {
					if (nextKeys.has(key) || !intersects(row.rect, viewport)) continue;
					const clone = row.element.cloneNode(true);
					clone.removeAttribute("data-row-key");
					clone.inert = true;
					clone.style.paddingInlineStart = getComputedStyle(row.element).paddingInlineStart;
					removed.set(key, { ...row, element: clone });
				}
				return { viewport, positions, removed };
			}
			componentDidUpdate(previous, _state, snapshot) {
				if (snapshot === null) {
					if (!sameRows(previous, this.props) || previous.resetKey !== this.props.resetKey || previous.ready !== this.props.ready) this.clear();
					return;
				}
				this.cancelMovements();
				const list = this.list.current;
				const overlay = this.overlay.current;
				const viewport = visibleViewport(list);
				const origin = overlay.getBoundingClientRect();
				const positions = this.readPositions();
				for (const [key, row] of positions) {
					this.removeExit(key);
					const previousRow = snapshot.positions.get(key);
					if (!intersects(row.rect, viewport)
						&& (previousRow === undefined || !intersects(previousRow.rect, snapshot.viewport))) continue;
					if (previousRow === undefined) {
						this.move(row.element, [{ opacity: 0 }, { opacity: 1 }], 100);
						continue;
					}
					const dx = previousRow.rect.left - row.rect.left;
					const dy = previousRow.rect.top - row.rect.top;
					if (dx === 0 && dy === 0 && previousRow.opacity === 1) continue;
					this.move(row.element, [
						{ transform: `translate(${String(dx)}px, ${String(dy)}px)`, opacity: previousRow.opacity },
						{ transform: "translate(0, 0)", opacity: 1 }
					], 200);
				}
				for (const [key, row] of snapshot.removed) {
					const element = row.element;
					this.removeExit(key);
					Object.assign(element.style, {
						position: "absolute", margin: "0", transform: "none", boxSizing: "border-box",
						left: `${String(row.rect.left - origin.left)}px`,
						top: `${String(row.rect.top - origin.top)}px`,
						width: `${String(row.rect.width)}px`,
						height: `${String(row.rect.height)}px`
					});
					overlay.append(element);
					const animation = element.animate([{ opacity: row.opacity }, { opacity: 0 }], { duration: 100, easing: "ease-out", fill: "forwards" });
					this.exits.set(key, { element, animation });
					animation.onfinish = () => { this.removeExit(key); };
				}
			}
			componentWillUnmount() { this.clear(); }
			readPositions() {
				const list = this.list.current;
				const rows = list.querySelectorAll("[data-row-key]");
				return new Map(Array.from(rows, (element) => [element.dataset.rowKey, {
					element,
					rect: element.getBoundingClientRect(),
					opacity: this.movements.has(element) ? Number(getComputedStyle(element).opacity) : 1
				}]));
			}
			move(element, keyframes, duration) {
				const animation = element.animate(keyframes, { duration, easing: "ease-out" });
				this.movements.set(element, animation);
				animation.onfinish = () => { this.movements.delete(element); animation.cancel(); };
			}
			cancelMovements() {
				for (const animation of this.movements.values()) {
					animation.onfinish = null;
					animation.cancel();
				}
				this.movements.clear();
			}
			removeExit(key) {
				const exit = this.exits.get(key);
				if (exit === undefined) return;
				exit.animation.onfinish = null;
				exit.animation.cancel();
				exit.element.remove();
				this.exits.delete(key);
			}
			clear() {
				this.cancelMovements();
				for (const key of [...this.exits.keys()]) this.removeExit(key);
			}
			render() {
				return React.createElement(React.Fragment, null,
					React.createElement("div", {
						ref: this.list,
						className: this.props.className,
						role: this.props.role,
						"aria-label": this.props.label,
						onPointerDownCapture: () => { this.armed = true; },
						onKeyDownCapture: () => { this.armed = true; }
					}, this.props.children),
					React.createElement("div", { ref: this.overlay, className: "dshRcAnimatedExits", "aria-hidden": "true" })
				);
			}
		}
		function useRowDragPreview(className, inheritedProperties) {
			const current = React.useRef(null);
			const dragging = React.useRef(false);
			const preview = React.useMemo(() => {
				const clear = () => {
					const wasDragging = dragging.current;
					dragging.current = false;
					if (current.current !== null) current.current.remove();
					current.current = null;
					return wasDragging;
				};
				return {
					clear,
					start: (event, row = event.currentTarget) => {
						clear();
						dragging.current = true;
						const rect = row.getBoundingClientRect();
						const style = getComputedStyle(row);
						const copy = row.cloneNode(true);
						copy.removeAttribute("data-row-key");
						copy.tabIndex = -1;
						for (const control of copy.querySelectorAll("button, a[href], input, select, textarea, [tabindex], [contenteditable]")) control.tabIndex = -1;
						copy.style.color = style.color;
						copy.style.paddingInlineStart = style.paddingInlineStart;
						const image = row.ownerDocument.createElement("div");
						image.className = cx("dshRcRowDragPreview", className);
						image.inert = true;
						image.setAttribute("aria-hidden", "true");
						if (inheritedProperties !== undefined) {
							for (const property of inheritedProperties) image.style.setProperty(property, style.getPropertyValue(property));
						}
						Object.assign(image.style, {
							left: `${String(-rect.width)}px`,
							width: `${String(rect.width)}px`,
							height: `${String(rect.height)}px`,
							font: style.font
						});
						image.append(copy);
						row.ownerDocument.body.append(image);
						current.current = image;
						try {
							event.dataTransfer.setDragImage(image, event.clientX - rect.left, event.clientY - rect.top);
						} catch (_error) {
							image.remove();
							current.current = null;
						}
					}
				};
			}, [className, inheritedProperties]);
			React.useEffect(() => () => { preview.clear(); }, [preview]);
			return preview;
		}
		const overrides = {
			...Icons,
			Switch,
			Checkbox,
			SegmentedControl,
			AnimatedRows,
			useRowDragPreview
		};
		const rcPrimitives = new Proxy(basePrimitives, {
			get(target, property, receiver) {
				if (Object.prototype.hasOwnProperty.call(overrides, property)) return overrides[property];
				return Reflect.get(target, property, receiver);
			}
		});
		const rcStore = { createSnapshotStore: runtime.createSnapshotStore };
		const innerFactory = (require) => {
			var module={exports:{}};var exports=module.exports;Object.defineProperty(exports,Symbol.toStringTag,{value:`Module`});let react_jsx_runtime=require("react/jsx-runtime");let react=require("react");let _deepseek_ai_dsh_client_ui_primitives_client=require("@deepseek-ai/dsh-client-ui-primitives/client");let _deepseek_ai_dsh_client_store=require("@deepseek-ai/dsh-client-store");const LEGAL_API_KEY=/^[\x21-\x7E]+$/;const ENV_LINE=/^[A-Z][A-Z0-9_]*=[^=]/;function isQuoted(value){const first=value[0];if(first!==`"`&&first!==`'`&&first!=="`")return false;return value.length>1&&value.endsWith(first)}function apiKeyFailure(draft){if(draft.length===0)return void 0;const value=draft.trim();if(value.length===0)return`keyBlank`;if(ENV_LINE.test(value)||isQuoted(value))return`keyIllegalCharacters`;if(!LEGAL_API_KEY.test(value))return`keyIllegalCharacters`}var ModelsSection_module_css_default={"accountStatus":`tUAPGa_accountStatus`,"addActions":`tUAPGa_addActions`,"addBlock":`tUAPGa_addBlock`,"addButton":`tUAPGa_addButton`,"addCard":`tUAPGa_addCard`,"addModelButton":`tUAPGa_addModelButton`,"addModes":`tUAPGa_addModes`,"addPanel":`tUAPGa_addPanel`,"advancedHint":`tUAPGa_advancedHint`,"candidate":`tUAPGa_candidate`,"candidateEmpty":`tUAPGa_candidateEmpty`,"candidateId":`tUAPGa_candidateId`,"candidateLabel":`tUAPGa_candidateLabel`,"candidateList":`tUAPGa_candidateList`,"candidateSearch":`tUAPGa_candidateSearch`,"candidateToolbar":`tUAPGa_candidateToolbar`,"credentialDot":`tUAPGa_credentialDot`,"credentialDotConfigured":`tUAPGa_credentialDotConfigured`,"credentialDotMissing":`tUAPGa_credentialDotMissing`,"credentialMissing":`tUAPGa_credentialMissing`,"customizedSummary":`tUAPGa_customizedSummary`,"dangerButton":`tUAPGa_dangerButton`,"deleteConfirm":`tUAPGa_deleteConfirm`,"deleteDialog":`tUAPGa_deleteDialog`,"editor":`tUAPGa_editor`,"editorActions":`tUAPGa_editorActions`,"editorFooter":`tUAPGa_editorFooter`,"editorFooterSticky":`tUAPGa_editorFooterSticky`,"editorHeader":`tUAPGa_editorHeader`,"editorNotes":`tUAPGa_editorNotes`,"editorRoute":`tUAPGa_editorRoute`,"editorTitle":`tUAPGa_editorTitle`,"error":`tUAPGa_error`,"failure":`tUAPGa_failure`,"fetchDialog":`tUAPGa_fetchDialog`,"field":`tUAPGa_field`,"fieldLabel":`tUAPGa_fieldLabel`,"fieldPair":`tUAPGa_fieldPair`,"fold":`tUAPGa_fold`,"foldActions":`tUAPGa_foldActions`,"foldBody":`tUAPGa_foldBody`,"foldHead":`tUAPGa_foldHead`,"foldMeta":`tUAPGa_foldMeta`,"foldTitle":`tUAPGa_foldTitle`,"foldToggle":`tUAPGa_foldToggle`,"guideLink":`tUAPGa_guideLink`,"guideNote":`tUAPGa_guideNote`,"helpButton":`tUAPGa_helpButton`,"hiddenLabel":`tUAPGa_hiddenLabel`,"iconButton":`tUAPGa_iconButton`,"iconButtonDanger":`tUAPGa_iconButtonDanger`,"input":`tUAPGa_input`,"intro":`tUAPGa_intro`,"keyDisplay":`tUAPGa_keyDisplay`,"keyDisplayValue":`tUAPGa_keyDisplayValue`,"keyInput":`tUAPGa_keyInput`,"keyInputFilled":`tUAPGa_keyInputFilled`,"keyToggle":`tUAPGa_keyToggle`,"model-row":`tUAPGa_model-row`,"modelAdvanced":`tUAPGa_modelAdvanced`,"modelDragPreview":`tUAPGa_modelDragPreview`,"modelEmpty":`tUAPGa_modelEmpty`,"modelEntry":`tUAPGa_modelEntry`,"modelField":`tUAPGa_modelField`,"modelFieldLabel":`tUAPGa_modelFieldLabel`,"modelGrip":`tUAPGa_modelGrip`,"modelInputChoices":`tUAPGa_modelInputChoices`,"modelInputTypes":`tUAPGa_modelInputTypes`,"modelList":`tUAPGa_modelList`,"modelName":`tUAPGa_modelName`,"modelNameLabel":`tUAPGa_modelNameLabel`,"modelReasoning":`tUAPGa_modelReasoning`,"modelReasoningHead":`tUAPGa_modelReasoningHead`,"modelReasoningLabel":`tUAPGa_modelReasoningLabel`,"modelReasoningRow":`tUAPGa_modelReasoningRow`,"modelReasoningValueInput":`tUAPGa_modelReasoningValueInput`,"modelRow":`tUAPGa_modelRow`,"modelSummary":`tUAPGa_modelSummary`,"modelSummaryId":`tUAPGa_modelSummaryId`,"modelSummaryName":`tUAPGa_modelSummaryName`,"notice":`tUAPGa_notice`,"primaryButton":`tUAPGa_primaryButton`,"retryBackoff":`tUAPGa_retryBackoff`,"retryBody":`tUAPGa_retryBody`,"retryCodeAdd":`tUAPGa_retryCodeAdd`,"retryCodeChoices":`tUAPGa_retryCodeChoices`,"retryCount":`tUAPGa_retryCount`,"retryFold":`tUAPGa_retryFold`,"rowActions":`tUAPGa_rowActions`,"rowCard":`tUAPGa_rowCard`,"rowCardOpen":`tUAPGa_rowCardOpen`,"rowHead":`tUAPGa_rowHead`,"rowIdentity":`tUAPGa_rowIdentity`,"rowName":`tUAPGa_rowName`,"rowTag":`tUAPGa_rowTag`,"rows":`tUAPGa_rows`,"savedNotice":`tUAPGa_savedNotice`,"secondaryButton":`tUAPGa_secondaryButton`,"section":`tUAPGa_section`,"sectionHeader":`tUAPGa_sectionHeader`,"selectInput":`tUAPGa_selectInput`,"setupCard":`tUAPGa_setupCard`,"switchThumb":`tUAPGa_switchThumb`,"textAction":`tUAPGa_textAction`,"title":`tUAPGa_title`};const EYE_CONTOUR=`M1.5 8C2.9 5.25 5.25 3.5 8 3.5C10.75 3.5 13.1 5.25 14.5 8C13.1 10.75 10.75 12.5 8 12.5C5.25 12.5 2.9 10.75 1.5 8Z`;const EYE_PATH=`${EYE_CONTOUR}M10 8C10 9.1 9.1 10 8 10C6.9 10 6 9.1 6 8C6 6.9 6.9 6 8 6C9.1 6 10 6.9 10 8Z`;const EYE_OFF_PATH=`${EYE_CONTOUR}M2.5 2.5L13.5 13.5`;const MASK=`•`;const SAVED_KEY_MASK=MASK.repeat(8);function ApiKeyInput({value,saved,invalid=false,t,...props}){const[mode,setMode]=(0,react.useState)(`readOnly`);const[revealedValue,setRevealedValue]=(0,react.useState)();if(saved!==void 0&&mode!==`editing`){const{clear}=saved;return(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`keyDisplay`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`keyDisplayValue`],children:value===``?saved.masked??SAVED_KEY_MASK:MASK.repeat(Array.from(value.trim()).length)}),(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label:t(`keyReplace`),side:`top`,portal:true,children:(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`iconButton`],"aria-label":t(`keyReplace`),autoFocus:mode===`returned`,disabled:props.disabled,onClick:()=>{setMode(`editing`)},children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconEditOutlineRegular,{size:14})})}),clear===void 0?null:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label:t(`keyClear`),side:`top`,portal:true,children:(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:`${ModelsSection_module_css_default[`iconButton`]} ${ModelsSection_module_css_default[`iconButtonDanger`]}`,"aria-label":t(`keyClear`),disabled:props.disabled,onClick:()=>{setMode(`editing`);clear()},children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconTrashOutlineRegular,{size:14})})})]})}const canReveal=value.length>0&&props.disabled!==true;const revealed=canReveal&&revealedValue===value;const settles=saved!==void 0&&!invalid;const leave=next=>{setRevealedValue(void 0);setMode(next)};return(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`keyInput`],onBlur:event=>{if(!settles||event.currentTarget.contains(event.relatedTarget)||!document.hasFocus())return;leave(`readOnly`)},children:[(0,react_jsx_runtime.jsx)(`input`,{...props,className:`${ModelsSection_module_css_default[`input`]} ${canReveal?ModelsSection_module_css_default[`keyInputFilled`]:``}`,type:revealed?`text`:`password`,autoComplete:`new-password`,value,placeholder:saved===void 0?props.placeholder:t(`keyReplacementPlaceholder`),"aria-invalid":invalid,autoFocus:mode===`editing`||props.autoFocus===true,onKeyDown:event=>{if(event.key!==`Enter`||event.nativeEvent.isComposing||!settles)return;event.preventDefault();leave(`returned`)},onChange:event=>{setRevealedValue(void 0);props.onChange?.(event)}}),!canReveal?null:(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`keyToggle`],"aria-label":t(revealed?`keyHide`:`keyReveal`),"aria-pressed":revealed,onMouseDown:event=>{event.preventDefault()},onClick:()=>{setRevealedValue(revealed?void 0:value)},children:(0,react_jsx_runtime.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 16 16`,fill:`none`,stroke:`currentColor`,strokeWidth:1.3,strokeLinecap:`round`,"aria-hidden":`true`,children:(0,react_jsx_runtime.jsx)(`path`,{d:revealed?EYE_OFF_PATH:EYE_PATH})})})]})}function EditorFooter(props){const{t}=props;return(0,react_jsx_runtime.jsxs)(`div`,{className:`${ModelsSection_module_css_default[`editorFooter`]} ${props.sticky===true?ModelsSection_module_css_default[`editorFooterSticky`]:``}`,children:[(0,react_jsx_runtime.jsx)(`div`,{className:ModelsSection_module_css_default[`editorNotes`],children:props.children}),(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`editorActions`],children:[(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`secondaryButton`],disabled:props.busy,onClick:props.onCancel,children:t(props.cancelLabelKey??`cancel`)}),(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`primaryButton`],disabled:props.submitDisabled,onClick:props.onSubmit,children:props.busy?t(props.submitBusyLabelKey):t(props.submitLabelKey)})]})]})}function FoldSection(props){const body=(0,react.useId)();const shown=props.collapsible===false||props.open;return(0,react_jsx_runtime.jsxs)(`section`,{className:ModelsSection_module_css_default[`fold`],"aria-label":props.title,children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`foldHead`],children:[props.collapsible===false?(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`foldTitle`],children:props.title}):(0,react_jsx_runtime.jsxs)(`button`,{type:`button`,className:ModelsSection_module_css_default[`foldToggle`],"aria-expanded":props.open,"aria-controls":body,onClick:()=>{props.onToggle(!props.open)},children:[props.title,props.open?(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconChevronDownOutlineRegular,{}):(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconChevronRightOutlineRegular,{})]}),props.status,props.actions===void 0?null:(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`foldActions`],children:props.actions})]}),props.notice,(0,react_jsx_runtime.jsx)(`div`,{id:body,className:ModelsSection_module_css_default[`foldBody`],hidden:!shown,children:props.children})]})}function InputTypeCheckbox({modality,selected,disabled,model,field,t,onChange}){const isChecked=selected.includes(modality);const toggle=(0,react.useCallback)(checked=>{const nextSelected=[`text`,`image`].filter(value=>value===modality?checked:selected.includes(value));const next={...model,[field]:nextSelected};if(field===`inputModalities`&&!nextSelected.includes(`image`)){Reflect.deleteProperty(next,`imagePixelBudget`);Reflect.deleteProperty(next,`imageTargetBytes`)}onChange(next)},[field,modality,model,onChange,selected]);return(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Checkbox,{label:t(modality===`text`?`modelInputText`:`modelInputImage`),checked:isChecked,disabled:disabled||selected.length===1&&isChecked,onChange:toggle})}function ModelInputTypes({model,field,position,disabled,fallback,t,onChange}){const modalities=model[field];const selected=Array.isArray(modalities)&&modalities.length>0?modalities:fallback??[`text`];return(0,react_jsx_runtime.jsxs)(`fieldset`,{className:ModelsSection_module_css_default[`modelInputTypes`],"aria-label":`${t(`modelInputTypes`)} ${String(position)}`,children:[(0,react_jsx_runtime.jsx)(`legend`,{className:ModelsSection_module_css_default[`modelFieldLabel`],children:t(`modelInputTypes`)}),(0,react_jsx_runtime.jsx)(`div`,{className:ModelsSection_module_css_default[`modelInputChoices`],children:[`text`,`image`].map(modality=>(0,react_jsx_runtime.jsx)(InputTypeCheckbox,{modality,selected,disabled,model,field,t,onChange},modality))})]})}const INITIAL_LEVELS=[`low`,`medium`,`high`];function defaultValue(level){return level===`off`?null:level}function acceptedValue(level,wire){return typeof wire===`string`?wire.length>0:wire===null&&level===`off`}function readEfforts(model){const value=model[`reasoningEfforts`];if(value===null)return[];if(typeof value!==`object`||Array.isArray(value))return void 0;return Object.entries(value)}function withEfforts(model,entries){const next={...model};if(entries===void 0){Reflect.deleteProperty(next,`reasoningEfforts`);return next}next[`reasoningEfforts`]=Object.fromEntries(entries);return next}function outsideLevels(only,level,wire){return!only.includes(level)||wire!==level}function validateReasoningEfforts(value,only){for(const[index,model]of modelDrafts(value).entries()){const entries=readEfforts(model);if(entries===void 0)continue;if(only!==void 0&&entries.some(([level,wire])=>outsideLevels(only,level,wire)))return{index,key:`modelReasoningLevelsOnly`};if(entries.some(([level,wire])=>!acceptedValue(level,wire)))return{index,key:`modelReasoningValueRequired`};if(!entries.some(([level])=>level!==`off`))return{index,key:`modelReasoningNeedsLevel`}}}function ModelReasoningEfforts(props){const{model,levels,levelsOnly,position,disabled,t,onChange}=props;const entries=readEfforts(model);const[typing,setTyping]=(0,react.useState)(void 0);const label=`${t(`modelReasoning`)} ${String(position)}`;const used=entries?.map(([level])=>level)??[];const write=(0,react.useCallback)(next=>{onChange(withEfforts(model,next))},[model,onChange]);const replaceAt=(current,index,entry)=>current.map((existing,at)=>at===index?entry:existing);const changeLevel=(current,index,from,wire,to)=>{write(replaceAt(current,index,[to,!levelsOnly&&typeof wire===`string`&&wire.length>0&&wire!==from&&from!==`off`&&to!==`off`?wire:defaultValue(to)]))};const addLevel=current=>{const highest=Math.max(-1,...used.map(level=>levels.indexOf(level)));const level=levels.find((candidate,index)=>index>highest&&!used.includes(candidate))??levels.find(candidate=>!used.includes(candidate));if(level===void 0)return;write([...current,[level,defaultValue(level)]])};const editValue=(current,index,level,text)=>{setTyping({level,text});const trimmed=text.trim();write(replaceAt(current,index,[level,trimmed.length===0?defaultValue(level):trimmed]))};const leaveValue=(current,index,level,wire)=>{setTyping(void 0);if(!acceptedValue(level,wire))write(replaceAt(current,index,[level,defaultValue(level)]))};const choicesFor=level=>[...levels.includes(level)?[]:[level],...levels.filter(choice=>choice===level||!used.includes(choice))];const initialEntries=INITIAL_LEVELS.filter(level=>levels.includes(level)).map(level=>[level,defaultValue(level)]);const onReasoningChange=(0,react.useCallback)(on=>{write(on?initialEntries:void 0)},[initialEntries,write]);const refused=entries?.some(([level,wire])=>!acceptedValue(level,wire))===true;const missingLevel=entries!==void 0&&!used.some(level=>level!==`off`);const outside=levelsOnly&&entries?.some(([level,wire])=>outsideLevels(levels,level,wire))===true;return(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`modelReasoning`],role:`group`,"aria-label":label,children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`modelReasoningHead`],children:[(0,react_jsx_runtime.jsxs)(`span`,{className:`${ModelsSection_module_css_default[`modelFieldLabel`]} ${ModelsSection_module_css_default[`modelReasoningLabel`]}`,children:[t(`modelReasoning`),(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label:t(`modelReasoningHelpText`),side:`right`,delayMs:0,focusDelayMs:0,portal:true,openOnClick:true,children:(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`helpButton`],"aria-label":t(`modelReasoningHelp`),children:`?`})})]}),(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Switch,{checked:entries!==void 0,label,disabled,onChange:onReasoningChange})]}),entries===void 0?null:(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[entries.length>0?(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`modelReasoningRow`],"aria-hidden":`true`,children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`modelFieldLabel`],children:t(`modelReasoningLevel`)}),(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`modelFieldLabel`],children:t(`modelReasoningValue`)})]}):null,entries.map(([level,wire],index)=>(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`modelReasoningRow`],children:[(0,react_jsx_runtime.jsx)(`select`,{className:`${ModelsSection_module_css_default[`input`]} ${ModelsSection_module_css_default[`selectInput`]}`,value:level,"aria-label":`${t(`modelReasoningLevel`)} ${String(index+1)}`,disabled,onChange:event=>{changeLevel(entries,index,level,wire,event.target.value)},children:choicesFor(level).map(choice=>(0,react_jsx_runtime.jsx)(`option`,{value:choice,children:choice},choice))}),(0,react_jsx_runtime.jsx)(`input`,{className:`${ModelsSection_module_css_default[`input`]} ${ModelsSection_module_css_default[`modelReasoningValueInput`]}`,type:`text`,value:typing?.level===level?typing.text:typeof wire===`string`?wire:``,placeholder:level===`off`?t(`modelReasoningOffValuePlaceholder`):level,"aria-label":`${level} ${t(`modelReasoningValue`)}`,"aria-invalid":!acceptedValue(level,wire),disabled:disabled||level===`off`||levelsOnly,onChange:event=>{editValue(entries,index,level,event.target.value)},onBlur:()=>{leaveValue(entries,index,level,wire)}}),(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:`${ModelsSection_module_css_default[`iconButton`]} ${ModelsSection_module_css_default[`iconButtonDanger`]}`,"aria-label":`${t(`modelReasoningRemove`)} ${level}`,title:t(`modelReasoningRemove`),disabled,onClick:()=>{write(entries.filter((_entry,at)=>at!==index))},children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconTrashOutlineRegular,{size:14})})]},index)),outside?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:t(`modelReasoningLevelsOnly`)}):refused?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:t(`modelReasoningValueRequired`)}):missingLevel?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:t(`modelReasoningNeedsLevel`)}):null,(0,react_jsx_runtime.jsxs)(`button`,{type:`button`,className:ModelsSection_module_css_default[`addModelButton`],disabled:disabled||levels.every(level=>used.includes(level)),onClick:()=>{addLevel(entries)},children:[(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconPlusOutlineRegular,{size:14}),t(`modelReasoningAdd`)]})]})]})}function rowHalf(event){const rect=event.currentTarget.getBoundingClientRect();return event.clientY<rect.top+rect.height/2?`before`:`after`}function textOf$2(model,field){const value=model[field];return typeof value===`string`?value:``}function ModelRow(props){const{model,position,t,disabled,failures}=props;const preview=(0,_deepseek_ai_dsh_client_ui_primitives_client.useRowDragPreview)(ModelsSection_module_css_default[`modelDragPreview`]);const rowId=(0,react.useId)();const refusal=field=>{const key=failures.get(field);if(key===void 0)return{input:{},reason:null};const id=`${rowId}-${field}`;return{input:{"aria-invalid":true,"aria-describedby":id},reason:(0,react_jsx_runtime.jsx)(`span`,{id,className:ModelsSection_module_css_default[`error`],children:t(key)})}};const draggable=!props.expanded&&!disabled;const modelField=field=>(0,react_jsx_runtime.jsxs)(`label`,{className:`${ModelsSection_module_css_default[`modelField`]} ${field===`name`?ModelsSection_module_css_default[`modelName`]:``}`,children:[field===`name`?(0,react_jsx_runtime.jsx)(`span`,{className:`${ModelsSection_module_css_default[`modelFieldLabel`]} ${ModelsSection_module_css_default[`modelNameLabel`]}`,children:t(`modelName`)}):null,(0,react_jsx_runtime.jsx)(`input`,{className:ModelsSection_module_css_default[`input`],type:`text`,value:textOf$2(model,field),placeholder:t(field===`id`?`modelId`:`modelName`),"aria-label":`${t(field===`id`?`modelId`:`modelName`)} ${String(position)}`,disabled,...refusal(field).input,onChange:event=>{const value=event.target.value;props.onFieldChange(field,field===`name`&&value===``?void 0:value)},onBlur:field===`id`?event=>props.onIdBlur?.(event.target.value):void 0}),refusal(field).reason]});const id=textOf$2(model,`id`);const name=textOf$2(model,`name`);return(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`modelEntry`],"data-row-key":props.rowKey,"data-invalid":failures.size>0||void 0,"data-dragging":props.order.dragging||void 0,"data-drop-target":props.order.dragging?void 0:props.order.target,draggable:draggable||void 0,onDragStart:draggable?event=>{event.dataTransfer.effectAllowed=`move`;event.dataTransfer.setData(`application/x-dsh-model-order`,String(position));props.order.onStart();preview.start(event)}:void 0,onDragEnd:()=>{if(preview.clear())props.order.onEnd()},onDragOver:event=>{if(!props.order.canDrop)return;event.preventDefault();event.dataTransfer.dropEffect=`move`;props.order.onOver(rowHalf(event))},onDragLeave:event=>{if(event.currentTarget.contains(event.relatedTarget))return;props.order.onLeave()},onDrop:event=>{if(!props.order.canDrop)return;event.preventDefault();props.order.onDrop(rowHalf(event))},children:[draggable?(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`modelGrip`],"aria-hidden":`true`,children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconDragDotsFillRegular,{})}):null,(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`modelRow`],"data-expanded":props.expanded||void 0,children:[props.expanded?(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[modelField(`id`),modelField(`name`)]}):(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`modelSummary`],onClick:props.onToggle,children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`modelSummaryId`],"data-unnamed":id.length===0||void 0,children:id.length===0?t(`modelId`):id}),name.length===0?null:(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[` `,(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`modelSummaryName`],children:name})]})]}),(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`iconButton`],"aria-label":`${t(`modelAdvanced`)} ${String(position)}`,"aria-expanded":props.expanded,title:t(`modelAdvanced`),onClick:event=>{event.currentTarget.focus();props.onToggle()},children:props.expanded?(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconChevronDownOutlineRegular,{}):(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconChevronRightOutlineRegular,{})}),(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:`${ModelsSection_module_css_default[`iconButton`]} ${ModelsSection_module_css_default[`iconButtonDanger`]}`,"aria-label":`${t(`removeModel`)} ${String(position)}`,title:t(`removeModel`),disabled,onClick:props.onRemove,children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconTrashOutlineRegular,{size:14})}),props.expanded?(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`modelAdvanced`],children:[[`contextWindow`,`maxTokens`].map(field=>(0,react_jsx_runtime.jsxs)(`label`,{className:ModelsSection_module_css_default[`modelField`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`modelFieldLabel`],children:t(field)}),(0,react_jsx_runtime.jsx)(`input`,{className:ModelsSection_module_css_default[`input`],type:`text`,inputMode:`numeric`,value:props[field].value,placeholder:props[field].placeholder,"aria-label":`${t(field)} ${String(position)}`,disabled,...refusal(field).input,onChange:event=>{props[field].onChange(event.target.value)},onBlur:props[field].onBlur}),refusal(field).reason]},field)),(0,react_jsx_runtime.jsx)(ModelInputTypes,{model,field:props.inputField,position,fallback:props.inputFallback,disabled:disabled||props.inputLoading===true,t,onChange:props.onChange}),props.reasoningLevels!==void 0&&props.reasoningLevels.length>0?(0,react_jsx_runtime.jsx)(ModelReasoningEfforts,{model,levels:props.reasoningLevels,levelsOnly:props.reasoningLevelsOnly===true,position,disabled,t,onChange:props.onChange}):null]}):null]})]})}const UNMARKED=new Set;function shownFailures(marked,failing){return new Map([...failing].filter(([field])=>marked.has(field)))}function createRow(key,expanded=false){return{key,expanded,editing:new Map,marked:UNMARKED}}function unnamed(model){const id=model[`id`];return typeof id!==`string`||id.length===0}function useModelRows(models,onChange,disabled,check){const nextKey=(0,react.useRef)(0);const[stored,setRows]=(0,react.useState)(()=>models.map(()=>createRow(nextKey.current++)));const[dragged,setDragged]=(0,react.useState)();const[target,setTarget]=(0,react.useState)();const entries=models.map((model,index)=>({model,state:stored[index]??createRow(nextKey.current++,unnamed(model))}));const rows=entries.map(entry=>entry.state);const[listOpen,setListOpen]=(0,react.useState)(true);const[attempt,setAttempt]=(0,react.useState)(check.attempt);if(attempt!==check.attempt){setAttempt(check.attempt);setRows(rows.map((row,index)=>{const marked=check.failing[index];return marked.size===0?{...row,marked:UNMARKED}:{...row,marked,expanded:true}}));if(check.failing.some(marked=>marked.size>0))setListOpen(true)}else if(stored.length!==models.length)setRows(rows);const endDrag=()=>{setDragged(void 0);setTarget(void 0)};const move=(from,to)=>{if(disabled||from===to||from<0)return;const order=[...entries];const moved=order.splice(from,1);order.splice(to,0,...moved);setRows(order.map(entry=>entry.state));onChange(order.map(entry=>entry.model))};return{rows:entries.map(({model,state},index)=>({...state,model,order:{dragging:dragged===state.key,target:target?.key===state.key?target.half:void 0,canDrop:!disabled&&dragged!==void 0,onStart:()=>{setDragged(state.key)},onEnd:endDrag,onOver:half=>{setTarget(current=>current?.key===state.key&&current.half===half?current:{key:state.key,half})},onLeave:()=>{setTarget(current=>current?.key===state.key?void 0:current)},onDrop:half=>{const from=rows.findIndex(row=>row.key===dragged);const insertion=index+(half===`after`?1:0);move(from,insertion>from?insertion-1:insertion);endDrag()}}})),listOpen,setListOpen,toggle:index=>{setRows(rows.map((row,at)=>at===index?{...row,expanded:!row.expanded}:row))},edit:(index,field,text)=>{setRows(rows.map((row,at)=>{if(at!==index)return row;const editing=new Map(row.editing);if(text===void 0)editing.delete(field);else editing.set(field,text);return{...row,editing}}))},forget:removed=>{setRows(rows.filter((_row,index)=>!removed.has(index)));endDrag()},reset:()=>{setRows(models.map(()=>createRow(nextKey.current++)));endDrag()}}}const CAPACITY_PATTERN=/^(\d+(?:\.\d+)?)([km])?$/i;const CAPACITY_SCALE={k:1e3,m:1e6};function parseCapacity(text){const trimmed=text.trim();if(trimmed.length===0)return void 0;const match=CAPACITY_PATTERN.exec(trimmed);if(match===null)return NaN;const suffix=match[2]?.toLowerCase();const scale=suffix===`k`||suffix===`m`?CAPACITY_SCALE[suffix]:1;const scaled=Number(match[1])*scale;const rounded=Math.round(scaled);return Math.abs(scaled-rounded)<1e-6?rounded:scaled}function formatCapacity(value){if(!Number.isInteger(value)||value<=0)return String(value);if(value%CAPACITY_SCALE.m===0)return`${String(value/CAPACITY_SCALE.m)}M`;if(value%CAPACITY_SCALE.k===0)return`${String(value/CAPACITY_SCALE.k)}K`;return String(value)}function capacityPlaceholder(field,fallback,t){if(fallback!==void 0)return formatCapacity(fallback);if(field===`contextWindow`)return t(`contextWindowPlaceholder`);return t(`maxTokensPlaceholder`)}function modelDrafts(value){if(!Array.isArray(value))return[];return value.map(entry=>typeof entry===`object`&&entry!==null&&!Array.isArray(entry)?entry:{})}function modelRowFailures(value){const seen=new Set;return modelDrafts(value).map(model=>{const failures=new Map;const id=model[`id`];const trimmed=typeof id===`string`?id.trim():``;if(trimmed.length===0)failures.set(`id`,`modelIdRequired`);else if(seen.has(trimmed))failures.set(`id`,`modelIdDuplicate`);else seen.add(trimmed);const name=model[`name`];if(name!==void 0&&(typeof name!==`string`||name.length===0))failures.set(`name`,`modelNameInvalid`);const contextWindow=model[`contextWindow`];if(contextWindow!==void 0&&(typeof contextWindow!==`number`||!Number.isInteger(contextWindow)||contextWindow<=0))failures.set(`contextWindow`,`modelContextInvalid`);const maxTokens=model[`maxTokens`];if(maxTokens!==void 0&&(typeof maxTokens!==`number`||!Number.isInteger(maxTokens)||maxTokens<=0))failures.set(`maxTokens`,`modelMaxTokensInvalid`);return failures})}function validateDeepSeekModels(value){if(value===void 0)return void 0;for(const[index,failures]of modelRowFailures(value).entries())for(const key of failures.values())return{index,key}}function CatalogRow({index,model,rowKey,order,expanded,failures,disabled,t,defaultContextWindow,defaultMaxTokens,models,update,onChange,rowState}){const capacityText=field=>{const typed=rowState.rows[index]?.editing.get(field);if(typed!==void 0)return typed;const value=model[field];return typeof value===`number`?formatCapacity(value):``};const settleCapacity=field=>{const typed=rowState.rows[index]?.editing.get(field);if(typed===void 0)return;const parsed=parseCapacity(typed);if(parsed!==void 0&&Number.isNaN(parsed))return;rowState.edit(index,field,void 0)};const capacity=(field,fallback)=>({value:capacityText(field),placeholder:capacityPlaceholder(field,fallback,t),onChange:text=>{rowState.edit(index,field,text);update(index,field,parseCapacity(text))},onBlur:()=>{settleCapacity(field)}});const changeField=(0,react.useCallback)((field,value)=>{update(index,field,value)},[index,update]);const idBlur=(0,react.useCallback)(value=>{const trimmed=value.trim();if(trimmed!==value)update(index,`id`,trimmed)},[index,update]);const changeModel=(0,react.useCallback)(next=>{onChange(models.map((row,at)=>at===index?next:row))},[index,models,onChange]);const toggleRow=(0,react.useCallback)(()=>{rowState.toggle(index)},[index,rowState]);const removeRow=(0,react.useCallback)(()=>{rowState.forget(new Set([index]));onChange(models.filter((_model,at)=>at!==index).map(entry=>({...entry})))},[index,models,onChange,rowState]);return(0,react_jsx_runtime.jsx)(ModelRow,{rowKey,order,model,position:index+1,inputField:`inputModalities`,expanded,failures,disabled,t,contextWindow:capacity(`contextWindow`,defaultContextWindow),maxTokens:capacity(`maxTokens`,defaultMaxTokens),onFieldChange:changeField,onIdBlur:idBlur,onChange:changeModel,onToggle:toggleRow,onRemove:removeRow})}function DeepSeekModelsEditor(props){const failures=modelRowFailures(props.models);const rowState=useModelRows(props.models,props.onChange,props.disabled,{attempt:props.attempt,failing:failures.map(row=>new Set(row.keys()))});const update=(0,react.useCallback)((index,key,value)=>{const next=props.models.map((model,at)=>{const copy={...model};if(at!==index)return copy;if(value===void 0)Reflect.deleteProperty(copy,key);else copy[key]=value;return copy});props.onChange(next)},[props.models,props.onChange]);const reset=()=>{rowState.reset();props.onReset()};return(0,react_jsx_runtime.jsxs)(FoldSection,{title:props.t(`models`),open:rowState.listOpen,onToggle:rowState.setListOpen,status:props.overridden?(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`foldMeta`],children:props.t(`modelsCustomized`)}),(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`textAction`],disabled:props.disabled,onClick:reset,children:props.t(`resetModels`)})]}):void 0,children:[(0,react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives_client.AnimatedRows,{className:ModelsSection_module_css_default[`modelList`],rowKeys:rowState.rows.map(row=>String(row.key)),ready:true,resetKey:``,children:[props.models.length===0?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`modelEmpty`],children:props.t(`modelsEmpty`)}):null,rowState.rows.map(({model,key,expanded,order,marked},index)=>(0,react_jsx_runtime.jsx)(CatalogRow,{index,model,rowKey:key,order,expanded,failures:shownFailures(marked,failures[index]),disabled:props.disabled,t:props.t,defaultContextWindow:props.defaultContextWindow,defaultMaxTokens:props.defaultMaxTokens,models:props.models,update,onChange:props.onChange,rowState},key))]}),(0,react_jsx_runtime.jsxs)(`button`,{type:`button`,className:ModelsSection_module_css_default[`addModelButton`],disabled:props.disabled,onClick:()=>{props.onChange([...props.models.map(model=>({...model})),{id:``}])},children:[(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconPlusOutlineRegular,{size:14}),props.t(`addModel`)]})]})}function single(search,target){if(!search||!target)return null;let query=getQuery(search);if(!isPrepared(target))target=getPrepared(target);if((query.bitflags&target._bitflags)!==query.bitflags)return null;let result=!query.hasSpace&&query.lowerCodes.length===2?algorithm2(query,target):algorithm(query,target);return result&&materialize(result)}function go(search,targets,options){if(targets instanceof SnapshotTargets)return goSnapshot(search,targets,options);let key=options?.key;let keys=!key&&options?.keys;let firstTarget=targets[0];if(!key&&!keys&&typeof firstTarget===`object`&&firstTarget!==null&&!isPrepared(firstTarget))throw new Error(`fuzzysort: key or keys is required when searching object targets`);if(!search)return all(targets,options);let query=getQuery(search);if(keys)return goKeys(query,targets,options);let searchBitflags=query.bitflags;let twoChar=!query.hasSpace&&query.lowerCodes.length===2;let threshold=denormalizeScore(options?.threshold??.5);let limit=getLimit(options);let scoreFn=options?.scoreFn;let resultCount=0;let limited=0;let getter=key&&makeGetter(key);for(let i=0;i<targets.length;i++){let obj=targets[i];let target=key?getter===null?obj[key]:getter(obj):obj;if(!target)continue;if(!isPrepared(target))target=getPrepared(target);if((searchBitflags&target._bitflags)!==searchBitflags)continue;let result=twoChar?algorithm2(query,target):algorithm(query,target);if(result===null)continue;let resultScore=result._score;if(scoreFn){result=materialize(result,key?obj:void 0);resultScore=scoreFn(result);if(!resultScore)continue;result._score=resultScore=denormalizeScore(resultScore)}if(resultScore<threshold)continue;let room=resultCount<limit;if(room)resultCount++;else{limited++;if(resultScore<=heap.peek()._score)continue}if(!scoreFn)result=materialize(result,key?obj:void 0);room?heap.add(result):heap.replaceTop(result)}return finishResults(resultCount,limited)}function highlight(result,open=`<b>`,close=`</b>`,threshold=.5){let callback=typeof open===`function`?open:null;let target=result.target;if(result._bestKeyScore!==void 0&&normalizeScore(result._score)<normalizeScore(result._bestKeyScore)*threshold)return callback?[target]:target;let raw=result._indexes;let indexes=raw===void 0?result.indexes:raw.slice(0,raw.len??raw.length).sort((a,b)=>a-b);if(!indexes.length)return callback?[target]:target;let output=callback?[]:``;let lastIndex=0;let matchI=0;for(let i=0;i<indexes.length;){let start=indexes[i++];let end=start+1;while(indexes[i]===end){i++;end++}let before=target.slice(lastIndex,start);let match=target.slice(start,end);if(callback)output.push(before,callback(match,matchI++));else output+=before+open+match+close;lastIndex=end}if(callback)output.push(target.slice(lastIndex));else output+=target.slice(lastIndex);return output}function score(result){let value=result.score;return value===void 0?normalizeScore(result._score):value}function remap(mappings){for(let char in mappings){remappings[char]=mappings[char];if(char.charCodeAt(0)<128)customAsciiRemappings=true}cleanup()}function prepare(target){return prepTarget(target)}function snapshot(targets,options){return new SnapshotTargets(targets,options)}function cleanup(){targetCache.clear();searchCache.clear();heap.clear();simpleMatch=[];strictMatch=[];seen=[];seenAt=[];changes=[];partials=[];spaceScores=[];partIndexes=[];winnerIndexes=[];winnerScores=[];winnerKeys=[];keyTargets=[];keyResults=[];candidateBitOffsets=[];seenGeneration=0}function goSnapshotValues(search,snapshot,options,singleChar){let targets=snapshot._targets;let objects=snapshot._objects;let threshold=denormalizeScore(options?.threshold??.5);let limit=getLimit(options);let scoreFn=options?.scoreFn;let searchLen=search.lowerCodes.length;let shortSearch=!search.hasSpace&&searchLen<=3;let twoChar=!search.hasSpace&&searchLen===2;let rows=snapshot._candidateRows;let rowsLength=snapshot._candidateLength;let matchedRows=snapshot._rows;let matchedCount=0;let resultCount=0;let limited=0;for(let n=0;n<rowsLength;n++){let i=rows===null?n:rows[n];let target=targets[i];if(target===noTarget||(search.bitflags&target._bitflags)!==search.bitflags)continue;let targetShort=shortSearch&&target.target.length<65535;let cutoff=!scoreFn&&threshold===-INF&&resultCount>=limit?heap.peek()._score:-INF;let result;if(singleChar&&targetShort)result=algorithm1(search,target,snapshot._first,i);else if(twoChar&&targetShort){let start=snapshot._offsets[i];let end=snapshot._offsets[i+1];result=algorithm2(search,target,snapshot._beginnings,start,end,cutoff)}else if(twoChar)result=algorithm2(search,target,null,0,0,cutoff);else if(targetShort){let start=snapshot._offsets[i];let end=snapshot._offsets[i+1];result=algorithm(search,target,false,false,false,true,snapshot._beginnings,start,end,cutoff)}else result=algorithm(search,target,false,false,false,true,null,0,0,cutoff);if(result===null)continue;matchedRows[matchedCount++]=i;if(result===prunedMatch){limited++;continue}let resultScore=result._score;if(scoreFn){result=materialize(result,objects?.[i]);resultScore=scoreFn(result);if(!resultScore)continue;result._score=resultScore=denormalizeScore(resultScore)}if(resultScore<threshold)continue;let room=resultCount<limit;if(room)resultCount++;else{limited++;if(resultScore<=heap.peek()._score)continue}if(objects&&!scoreFn)result=materialize(result,objects[i]);room?heap.add(result):heap.replaceTop(result)}snapshot._matchedRowsLen=matchedCount;return finishResults(resultCount,limited,!objects&&!scoreFn&&materialize)}function goSnapshot(search,snapshot,options){if(options?.key||options?.keys)throw new Error(`fuzzysort: key/keys must be provided to snapshot(), not go()`);snapshot._finish();if(!search)return allSnapshot(snapshot,options);let query=getQuery(search);let backtrack=snapshot._backtrack(query,options);if(backtrack)return backtrack;snapshot._beginSearch(query);try{let results;if(snapshot._mode<2){let searchLen=query.lowerCodes.length;let code=query.lowerCodes[0];results=goSnapshotValues(query,snapshot,options,searchLen===1&&code>=97&&code<=122)}else results=goKeys(query,snapshot._objects,options,snapshot);snapshot._endSearch(query);snapshot._remember(query,results,options);return results}catch(error){snapshot._resetSearch();throw error}}function goKeys(query,objects,options,snapshot){let indexed=snapshot!==void 0;let keys=indexed?null:options.keys;let getters=indexed?null:keys.map(makeGetter);let targets=indexed?snapshot._targets:null;let keysLength=indexed?snapshot._keysLength:keys.length;let searchBitflags=query.bitflags;let hasSpace=query.hasSpace;let spaceCount=query.parts.length;let threshold=denormalizeScore(options?.threshold??.5);let limit=getLimit(options);let searchLen=query.lowerCodes.length;let short=indexed&&!hasSpace&&searchLen<=3;let twoChar=!hasSpace&&searchLen===2;let code=query.lowerCodes[0];let singleChar=short&&searchLen===1&&code>=97&&code<=122;let scoreFn=options?.scoreFn;let deferMaterialization=indexed&&!scoreFn&&(limit!==INF||threshold>-INF);let rows=indexed?snapshot._candidateRows:null;let rowsLength=indexed?snapshot._candidateLength:objects.length;let matchedRows=indexed?snapshot._rows:null;let matchedCount=0;let resultCount=0;let limited=0;outer:for(let n=0;n<rowsLength;n++){let i=rows===null?n:rows[n];let row=i*keysLength;if(indexed){if((searchBitflags&snapshot._bitflags[i])!==searchBitflags)continue}else{let obj=objects[i];let keysBitflags=0;for(let k=0;k<keysLength;k++){let target=getters[k]===null?obj[keys[k]]:getters[k](obj);if(!target)target=noTarget;else if(!isPrepared(target))target=getPrepared(target);keyTargets[k]=target;keysBitflags|=target._bitflags}if((searchBitflags&keysBitflags)!==searchBitflags)continue}if(hasSpace)for(let s=0;s<spaceCount;s++){spaceScores[s]=winnerScores[s]=-INF;winnerKeys[s]=-1}for(let k=0;k<keysLength;k++){let target=indexed?targets[row+k]:keyTargets[k];if(target===noTarget){keyResults[k]=noTarget;continue}if(hasSpace&&indexed){let possible=false;for(let s=0;s<spaceCount;s++){let partBitflags=query.parts[s].bitflags;if((partBitflags&target._bitflags)===partBitflags){possible=true;break}}if(!possible){keyResults[k]=noTarget;continue}}else if(!hasSpace&&(searchBitflags&target._bitflags)!==searchBitflags){keyResults[k]=noTarget;continue}let match;if(indexed){let valueRow=row+k;let targetShort=short&&target.target.length<65535;if(singleChar&&targetShort)match=algorithm1(query,target,snapshot._first,valueRow);else if(twoChar&&targetShort){let start=snapshot._offsets[valueRow];let end=snapshot._offsets[valueRow+1];match=algorithm2(query,target,snapshot._beginnings,start,end)}else if(twoChar)match=algorithm2(query,target);else if(targetShort){let start=snapshot._offsets[valueRow];let end=snapshot._offsets[valueRow+1];match=algorithm(query,target,false,false,false,true,snapshot._beginnings,start,end)}else match=algorithm(query,target,false,hasSpace)}else match=twoChar?algorithm2(query,target):algorithm(query,target,false,hasSpace);if(match===null){keyResults[k]=noTarget;continue}keyResults[k]=deferMaterialization?match:materialize(match);if(hasSpace){mergePartScores(spaceCount);for(let s=0;s<spaceCount;s++){let partScore=partials[s];if(partScore<=winnerScores[s])continue;winnerScores[s]=partScore;winnerKeys[s]=k;let source=partIndexes[s];let winner=winnerIndexes[s]||=[];winner.length=source.length;for(let j=0;j<source.length;j++)winner[j]=source[j]}}}if(hasSpace){for(let s=0;s<spaceCount;s++)if(winnerKeys[s]!==-1)appendIndexes(keyResults[winnerKeys[s]]._indexes,winnerIndexes[s])}let resultScore;if(hasSpace){resultScore=0;for(let s=0;s<spaceCount;s++){let partScore=spaceScores[s];if(partScore===-INF)continue outer;resultScore+=partScore}}else{resultScore=mergeScores(keyResults,keysLength);if(resultScore===-INF)continue}if(indexed)matchedRows[matchedCount++]=i;let result=deferMaterialization?null:captureKeysResult(keyResults,keysLength,objects[i],resultScore,hasSpace);if(scoreFn){resultScore=scoreFn(result);if(!resultScore)continue;result._score=resultScore=denormalizeScore(resultScore)}if(resultScore<threshold)continue;let room=resultCount<limit;if(room)resultCount++;else{limited++;if(resultScore<=heap.peek()._score)continue}if(result===null)result=captureKeysResult(keyResults,keysLength,objects[i],resultScore,hasSpace);room?heap.add(result):heap.replaceTop(result)}if(indexed)snapshot._matchedRowsLen=matchedCount;return finishResults(resultCount,limited,deferMaterialization&&materializeKeys)}function allSnapshot(snapshot,options){let results=[];let targets=snapshot._targets;let objects=snapshot._objects;let keysLength=snapshot._keysLength;let total=keysLength===void 0?targets.length:objects.length;results.total=total;let limit=getLimit(options);for(let i=0,length=Math.min(total,limit);i<length;i++){if(keysLength===void 0){results.push(newResult(targets[i].target,-INF,objects?.[i]));continue}let row=i*keysLength;for(let k=0;k<keysLength;k++){let target=targets[row+k];keyResults[k]=target===noTarget?noTarget:newResult(target.target,-INF)}results.push(captureKeysResult(keyResults,keysLength,objects[i],-INF))}return results}function all(targets,options){let results=[];results.total=targets.length;let limit=getLimit(options);let key=options?.key;let keys=!key&&options?.keys;if(keys){let getters=keys.map(makeGetter);for(let obj of targets){for(let k=keys.length-1;k>=0;k--){let target=getters[k]===null?obj[keys[k]]:getters[k](obj);if(!target)keyResults[k]=noTarget;else{if(!isPrepared(target))target=getPrepared(target);target._score=-INF;target._indexes.len=0;keyResults[k]=target}}results.push(captureKeysResult(keyResults,keys.length,obj,-INF));if(results.length>=limit)break}return results}let getter=key&&makeGetter(key);for(let obj of targets){let target=key?getter===null?obj[key]:getter(obj):obj;if(target==null)continue;if(!isPrepared(target))target=getPrepared(target);if(key)target=newResult(target.target,-INF,obj);else{target._score=-INF;target._indexes.len=0}results.push(target);if(results.length>=limit)break}return results}function finishResults(length,limited,transform){if(!length)return noResults;let results=new Array(length);for(let i=length-1;i>=0;i--){let result=heap.poll();if(transform)result=transform(result);if(result instanceof KeysResult&&!result._partWinners)markBestKeyScore(result);results[i]=result}results.total=length+limited;return results}function materializeKeys(result){for(let k=0;k<result.length;k++)if(result[k]!==noTarget)result[k]=materialize(result[k]);return result}function algorithm1(search,target,firstTable,row){let matchI=target._targetLower.indexOf(search._lower);if(matchI===-1)return null;let beginning=firstTable[row*26+search.lowerCodes[0]-97];let strict=beginning!==0;if(strict)matchI=beginning-1;let score=matchI===0?0:-matchI*matchI*.2;if(!strict)score*=1e3;else if(target._beginningsLen>24)score*=(target._beginningsLen-24)*10;target._score=score-target._targetLowerCodes.length+1;target._indexes[0]=matchI;target._indexes.len=1;return target}function algorithm2(search,target,beginnings=null,start=0,end=0,cutoff=-INF){let targetCodes=target._targetLowerCodes;let targetLen=targetCodes.length;let firstCode=search.lowerCodes[0];let secondCode=search.lowerCodes[1];let first=0;while(targetCodes[first]!==firstCode)if(++first>=targetLen)return null;let second=first+1;while(targetCodes[second]!==secondCode)if(++second>=targetLen)return null;if(cutoff!==-INF&&scoreCeiling(2,targetLen)<=cutoff)return prunedMatch;if(beginnings===null){beginnings=target._beginnings;if(beginnings===null)target._beginnings=beginnings=makeBeginnings(target);end=beginnings.length}let substringI=target._targetLower.indexOf(search._lower,first);let substring=substringI!==-1;let low=lowerBound(beginnings,start,end,substringI);let substringStart=substring&&low<end&&beginnings[low]===substringI;let strict=substringStart&&substringI===first;if(!strict){let firstBeginning=start;while(firstBeginning<end&&beginnings[firstBeginning]<first)firstBeginning++;for(let backtracks=0;firstBeginning<end;){let strictFirst=beginnings[firstBeginning];if(targetCodes[strictFirst]!==firstCode){firstBeginning++;continue}let consecutive=strictFirst+1;if(targetCodes[consecutive]===secondCode){first=strictFirst;second=consecutive;strict=true;break}let secondBeginning=firstBeginning+1;while(secondBeginning<end&&beginnings[secondBeginning]<=consecutive)secondBeginning++;while(secondBeginning<end&&targetCodes[beginnings[secondBeginning]]!==secondCode)secondBeginning++;if(secondBeginning<end){first=strictFirst;second=beginnings[secondBeginning];strict=true;break}if(++backtracks>200)break;firstBeginning++}}if(substring&&!substringStart){while(low<end&&beginnings[low]<=substringI)low++;for(;low<end;low++){let index=beginnings[low];if(targetCodes[index]===firstCode&&targetCodes[index+1]===secondCode){substringI=index;substringStart=true;break}}}if(substring&&(!strict||substringStart)){first=substringI;second=substringI+1}let resultScore=second-first===1?0:first-second*2-11;if(first)resultScore-=first*first*.2;if(!strict)resultScore*=1e3;else if(end-start>24)resultScore*=(end-start-24)*10;let lengthPenalty=(targetLen-2)/2;resultScore-=lengthPenalty;if(substring)resultScore/=5;if(substringStart)resultScore/=5;resultScore-=lengthPenalty;target._score=substring&&second===first+1&&(second+1===targetLen||isBeginning(beginnings,start,end,second+1))?resultScore+Math.min(4,-resultScore/2):resultScore;target._indexes[0]=first;target._indexes[1]=second;target._indexes.len=2;return target}function algorithm(search,target,spaces=false,partial=false,changed=false,singleMatch=true,beginnings=null,start=0,end=0,cutoff=-INF){if(!spaces&&search.hasSpace)return algorithmSpaces(search,target,partial);let searchCodes=search.lowerCodes;let targetCodes=target._targetLowerCodes;let searchLen=searchCodes.length;let targetLen=targetCodes.length;let searchCode=searchCodes[0];let searchI=0;let targetI=0;for(;;){if(searchCode===targetCodes[targetI]){simpleMatch[searchI]=targetI;if(++searchI===searchLen)break;searchCode=searchCodes[searchI]}if(++targetI>=targetLen)return null}if(cutoff!==-INF&&searchLen>1&&scoreCeiling(searchLen,targetLen)<=cutoff)return prunedMatch;if(searchLen===1&&!changed&&singleMatch){let matchI;let strict;if(target._singleMatchCode===searchCode){matchI=target._singleMatchIndex;strict=target._singleMatchStrict}else if(target._nextBeginningIndexes!==null){let next=target._nextBeginningIndexes;targetI=simpleMatch[0]===0?0:next[simpleMatch[0]-1];while(targetI<targetLen&&searchCode!==targetCodes[targetI])targetI=next[targetI];strict=targetI<targetLen;matchI=strict?targetI:simpleMatch[0]}else{prepareSingleMatch(target,searchCode,simpleMatch[0]);matchI=target._singleMatchIndex;strict=target._singleMatchStrict}let resultScore=matchI===0?0:-matchI*matchI*.2;if(!strict)resultScore*=1e3;else if(target._beginningsLen>24)resultScore*=(target._beginningsLen-24)*10;target._score=resultScore-(targetLen-1);target._indexes[0]=matchI;target._indexes.len=1;return target}searchI=0;let strict=false;let strictLen=0;let next=target._nextBeginningIndexes;if(beginnings===null&&next===null)next=target._nextBeginningIndexes=makeNextBeginnings(target);let beginningLen=beginnings===null?changed?0:target._beginningsLen:end-start;if(!beginningLen){beginningLen=1;for(let i=next[0];i<targetLen;i=next[i])beginningLen++;if(!changed)target._beginningsLen=beginningLen}let substringI=searchLen<=1?-1:target._targetLower.indexOf(search._lower,simpleMatch[0]);let isSubstring=substringI!==-1;let substringStart=isSubstring&&(substringI===0||(beginnings?isBeginning(beginnings,start,end,substringI):next[substringI-1]===substringI));if(substringStart&&substringI===simpleMatch[0])strict=true;else{targetI=simpleMatch[0]===0?0:beginnings?nextBeginning(beginnings,start,end,simpleMatch[0]-1,targetLen):next[simpleMatch[0]-1];let backtracks=0;if(targetI!==targetLen)for(;;)if(targetI>=targetLen){if(searchI<=0||++backtracks>200)break;searchI--;let previous=strictMatch[--strictLen];targetI=beginnings?nextBeginning(beginnings,start,end,previous,targetLen):next[previous]}else if(searchCodes[searchI]===targetCodes[targetI]){strictMatch[strictLen++]=targetI;if(++searchI===searchLen){strict=true;break}targetI++}else targetI=beginnings?nextBeginning(beginnings,start,end,targetI,targetLen):next[targetI]}if(isSubstring&&!substringStart)if(beginnings)for(let b=start;b<end;b++){let i=beginnings[b];if(i<=substringI)continue;let s=0;for(;s<searchLen&&searchCodes[s]===targetCodes[i+s];s++);if(s===searchLen){substringI=i;substringStart=true;break}}else for(let i=0;i<next.length;i=next[i]){if(i<=substringI)continue;let s=0;for(;s<searchLen&&searchCodes[s]===targetCodes[i+s];s++);if(s===searchLen){substringI=i;substringStart=true;break}}let matches;if(!strict){if(isSubstring)for(let i=0;i<searchLen;i++)simpleMatch[i]=substringI+i;matches=simpleMatch}else if(substringStart){for(let i=0;i<searchLen;i++)simpleMatch[i]=substringI+i;matches=simpleMatch}else matches=strictMatch;let matchEnd=matches[searchLen-1]+1;let substringEnd=isSubstring&&matchEnd-matches[0]===searchLen&&(matchEnd===targetLen||(beginnings?isBeginning(beginnings,start,end,matchEnd):next[matchEnd-1]===matchEnd));target._score=calculateScore(matches,searchLen,targetLen,strict,beginningLen,isSubstring,substringStart,substringEnd);for(let i=0;i<searchLen;i++)target._indexes[i]=matches[i];target._indexes.len=searchLen;return target}function mergePartScores(length){for(let i=0;i<length;i++){let partial=partials[i];let best=spaceScores[i];if(partial>-1e3&&best>-INF)best=Math.max(best,(best+partial)/4);spaceScores[i]=Math.max(best,partial)}}function appendIndexes(indexes,additions){let length=indexes.len;outer:for(let i=0;i<additions.length;i++){let index=additions[i];for(let j=0;j<length;j++)if(indexes[j]===index)continue outer;indexes[length++]=index}indexes.len=length}function mergeScores(results,length){let total=-INF;for(let i=0;i<length;i++){let score=results[i]._score;if(score>-1e3&&total>-INF)total=Math.max(total,(total+score)/4);if(score>total)total=score}return total}function calculateScore(matches,searchLen,targetLen,strict,beginningLen,substring,substringStart,substringEnd){let score=0;let groups=0;for(let i=1;i<searchLen;i++)if(matches[i]-matches[i-1]!==1){score-=matches[i];groups++}let unmatchedDistance=matches[searchLen-1]-matches[0]-(searchLen-1);score-=(12+unmatchedDistance)*groups;if(matches[0]!==0)score-=matches[0]*matches[0]*.2;if(!strict)score*=1e3;else if(beginningLen>24)score*=(beginningLen-24)*10;let lengthPenalty=(targetLen-searchLen)/2;score-=lengthPenalty;let substringBonus=1+searchLen*searchLen;if(substring)score/=substringBonus;if(substringStart)score/=substringBonus;score-=lengthPenalty;return substringEnd?score+Math.min(4,-score/2):score}function algorithmSpaces(search,target,partial){let seenLen=0;let generation=++seenGeneration;let score=0;let result=null;let previousFirst=0;let searches=search.parts;let changesLen=0;let matched=false;for(let i=0;i<searches.length;i++){partials[i]=-INF;if(partial)(partIndexes[i]||=[]).length=0;result=algorithm(searches[i],target,false,false,changesLen!==0,false);if(result===null){if(partial)continue;resetBeginnings(target,changesLen);return null}matched=true;if(i<searches.length-1){let indexes=result._indexes;let consecutive=true;for(let j=0;j<indexes.len-1;j++)if(indexes[j+1]-indexes[j]!==1){consecutive=false;break}if(consecutive){let beginning=indexes[indexes.len-1]+1;let previous=target._nextBeginningIndexes[beginning-1];for(let j=beginning-1;j>=0&&target._nextBeginningIndexes[j]===previous;j--){target._nextBeginningIndexes[j]=beginning;changes[changesLen*2]=j;changes[changesLen*2+1]=previous;changesLen++}}}if(partial){let indexes=partIndexes[i];indexes.length=result._indexes.len;for(let j=0;j<indexes.length;j++)indexes[j]=result._indexes[j]}let partScore=result._score/searches.length;score+=partScore;partials[i]=partScore;if(result._indexes[0]<previousFirst)score-=(previousFirst-result._indexes[0])*2;previousFirst=result._indexes[0];if(!partial)for(let j=0;j<result._indexes.len;j++){let index=result._indexes[j];if(seenAt[index]===generation)continue;seenAt[index]=generation;seen[seenLen++]=index}}if(partial&&!matched)return null;resetBeginnings(target,changesLen);if(target._bitflags&SPACE_BIT){let spacedResult=algorithm(search,target,true);if(spacedResult!==null&&spacedResult._score>score){if(partial){let searchFrom=0;for(let i=0;i<searches.length;i++){partials[i]=spacedResult._score/searches.length;let part=searches[i]._lower;let searchI=search._lower.indexOf(part,searchFrom);let indexes=partIndexes[i];indexes.length=part.length;for(let j=0;j<part.length;j++)indexes[j]=spacedResult._indexes[searchI+j];searchFrom=searchI+part.length}if(spacedResult._score<GOOD_PART_SCORE)spacedResult._indexes.len=0}return spacedResult}}if(partial){result=target;let targetLower=target._targetLower;for(let i=1;i<searches.length;i++){let previous=partIndexes[i-1];if(!previous.length||!partIndexes[i].length)continue;let previousEnd=previous[previous.length-1]+1;let at=previousEnd;let code;while((code=targetLower.charCodeAt(at))===32||code>=9&&code<=13)at++;let part=searches[i]._lower;if(!targetLower.startsWith(part,at))continue;for(let j=previousEnd;j<at;j++)previous.push(j);let indexes=partIndexes[i];indexes.length=part.length;for(let j=0;j<part.length;j++)indexes[j]=at+j}result._indexes.len=0;for(let i=0;i<searches.length;i++)if(partials[i]*searches.length>=GOOD_PART_SCORE)appendIndexes(result._indexes,partIndexes[i])}else{for(let i=0;i<seenLen;i++)result._indexes[i]=seen[i];result._indexes.len=seenLen}result._score=score;return result}function resetBeginnings(target,changesLen){for(let i=changesLen-1;i>=0;i--)target._nextBeginningIndexes[changes[i*2]]=changes[i*2+1]}var SnapshotTargets=class{constructor(targets,options){this._mode=options?.keys?2:options?.key?1:0;this._keys=this._mode===2?options.keys.slice():[options?.key];this._input=targets.slice();this._index=0;this._done=false;this._error=null;this._scheduled=null;if(targets.length===0)this._finish();else this._schedule()}_schedule(){if(this._scheduled!==null)return;this._scheduled=scheduleTask(deadline=>{this._scheduled=null;this._run(deadline)})}_cancel(){if(this._scheduled!==null)this._scheduled();this._scheduled=null}_initialize(){if(this._targets)return;let keysLength=this._mode===2?this._keys.length:1;let valueCount=this._input.length*keysLength;let rowCount=this._input.length;this._targets=new Array(valueCount);this._first=new Uint16Array(valueCount*26);this._offsets=new Uint32Array(valueCount+1);this._buildingBeginnings=[];this._rowCount=rowCount;this._rowWords=rowCount+31>>5;this._rowBits=new Uint32Array(this._rowWords*32);this._rows=new Uint32Array(rowCount);this._lastRowsLen=0;this._matchedRowsLen=0;this._lastQuery=null;this._candidateRows=null;this._candidateLength=rowCount;this._history=[];if(this._mode){this._objects=this._input;this._getters=this._keys.map(makeGetter)}if(this._mode===2){this._keysLength=keysLength;this._bitflags=new Int32Array(rowCount)}}_run(deadline){if(this._done||this._error)return;let end=Date.now()+4;let hasTime=()=>deadline&&!deadline.didTimeout?deadline.timeRemaining()>1:Date.now()<end;try{this._initialize();do this._prepareOne();while(this._index<this._input.length&&hasTime());if(this._index===this._input.length)this._complete();else this._schedule()}catch(error){this._error=error;this._done=true}}_indexRow(row,bitflags){let flags=bitflags>>>0;let word=row>>5;let mask=1<<(row&31);let words=this._rowWords;let bits=this._rowBits;while(flags){let lowest=flags&-flags;let bit=31-Math.clz32(lowest);bits[bit*words+word]|=mask;flags=(flags&flags-1)>>>0}}_prepareOne(){let i=this._index++;let mode=this._mode;let obj=this._input[i];let keysLength=mode===2?this._keysLength:1;let bitflags=0;for(let k=0;k<keysLength;k++){let value=mode===0?obj:this._getters[k]===null?obj[this._keys[k]]:this._getters[k](obj);let row=mode===2?i*keysLength+k:i;let prepared=this._targets[row]=value?prepTarget(value):noTarget;if(prepared!==noTarget)indexBeginnings(prepared,this._first,row,this._buildingBeginnings);this._offsets[row+1]=this._buildingBeginnings.length;bitflags|=prepared._bitflags}if(mode===2)this._bitflags[i]=bitflags;this._indexRow(i,bitflags)}_complete(){this._beginnings=Uint16Array.from(this._buildingBeginnings);this._buildingBeginnings=this._input=this._getters=this._keys=null;this._done=true}_bitOffsets(bitflags){let offsetsLen=0;let words=this._rowWords;for(let bit=0;bit<32;bit++)if(bitflags&1<<bit)candidateBitOffsets[offsetsLen++]=bit*words;return offsetsLen}_matchRows(bitflags,fill=false,stop=INF){let offsetsLen=this._bitOffsets(bitflags);if(!offsetsLen){if(fill){this._candidateRows=null;this._candidateLength=this._rowCount}return this._rowCount}let bits=this._rowBits;let words=this._rowWords;let rowsLen=0;for(let word=0;word<words;word++){let matches=bits[candidateBitOffsets[0]+word];for(let i=1;i<offsetsLen&&matches;i++)matches&=bits[candidateBitOffsets[i]+word];if(!fill){rowsLen+=bitCount(matches);if(rowsLen>=stop)return rowsLen;continue}while(matches){let lowest=matches&-matches;this._rows[rowsLen++]=(word<<5)+31-Math.clz32(lowest);matches=(matches&matches-1)>>>0}}if(fill){this._candidateRows=this._rows;this._candidateLength=rowsLen}return rowsLen}_beginSearch(query){this._matchedRowsLen=0;let previousQuery=this._lastQuery;let previousLength=this._lastRowsLen;this._lastQuery=null;let bitflags=query.bitflags>>>0;if(previousQuery!==null&&query._lower.startsWith(previousQuery)){if(previousLength<=this._matchRows(bitflags,false,previousLength)){this._candidateRows=this._rows;this._candidateLength=previousLength;return}}this._matchRows(bitflags,true)}_endSearch(query){this._lastRowsLen=this._matchedRowsLen;this._matchedRowsLen=0;this._lastQuery=query._lower||null;this._candidateRows=null;this._candidateLength=0}_backtrack(query,options){let history=this._history;if(history.length<2||options?.scoreFn||options?.threshold!==void 0)return null;let limit=getLimit(options);if(limit===INF)return null;let current=history[history.length-1];let value=query._lower;if(current.query===value&&current.limit===limit&&current.results)return copyResults(current.results);if(value.length>=current.query.length||!current.query.startsWith(value))return null;let i=history.length-2;while(i>=0&&history[i].query.length>value.length)i--;let entry=history[i];if(!entry||entry.query!==value||entry.limit!==limit)return null;history.length=i+1;if(!entry.results)return null;this._resetSearch();return copyResults(entry.results)}_remember(query,results,options){let history=this._history;let limit=getLimit(options);if(options?.scoreFn||options?.threshold!==void 0||limit===INF||results.length>256){history.length=0;return}let value=query._lower;let last=history[history.length-1];if(last&&!value.startsWith(last.query))history.length=0;else if(last?.query===value&&last.limit===limit)history.pop();history.push({query:value,limit,results:value.length<=32?copyResults(results):null})}_resetSearch(){this._lastQuery=null;this._lastRowsLen=this._matchedRowsLen=this._candidateLength=0;this._candidateRows=null}_finish(){if(this._error)throw this._error;if(this._done)return;this._cancel();try{this._initialize();while(this._index<this._input.length)this._prepareOne();this._complete()}catch(error){this._error=error;this._done=true;throw error}}};function copyResult(result){if(result===noTarget)return noTarget;if(result instanceof KeysResult){let copy=result.map(copyResult);copy.obj=result.obj;copy._score=result._score;if(result._partWinners)copy._partWinners=true;return copy}let copy=materialize(result,result.obj);if(result._bestKeyScore!==void 0)copy._bestKeyScore=result._bestKeyScore;let indexes=result._indexes;copy._indexes=indexes.slice(0,indexes.len??indexes.length);copy._indexes.len=copy._indexes.length;return copy}function copyResults(results){let copies=results.map(copyResult);copies.total=results.total;return copies}function prepTarget(target){if(isPrepared(target))target=target.target;else if(typeof target===`number`)target=``+target;else if(typeof target!==`string`)target=``;let info=lowerInfo(target);return newResult(target,-INF,null,info._lower,info.lowerCodes,info.bitflags)}function prepQuery(search){if(typeof search===`number`)search=``+search;else if(typeof search!==`string`)search=``;search=remapChars(search).trim();let info=lowerInfoRemapped(search);info.bitflags&=~SPACE_BIT;info.parts=info.hasSpace?[...new Set(info._lower.split(/\s+/))].map(prepQuery):[];return info}function getPrepared(target){if(target.length>999)return prepTarget(target);let prepared=targetCache.get(target);if(prepared===void 0)targetCache.set(target,prepared=prepTarget(target));return prepared}function getQuery(search){if(search.length>999)return prepQuery(search);let prepared=searchCache.get(search);if(prepared===void 0){if(searchCache.size>=512)searchCache.clear();searchCache.set(search,prepared=prepQuery(search))}return prepared}function scanBeginnings(prepared,visit){let target=remapChars(prepared.target);let wasUpper=false;let wasAlnum=false;let count=0;for(let i=0;i<target.length;i++){let code=target.charCodeAt(i);let upper=code>=65&&code<=90;let alnum=upper||code>=97&&code<=122||code>=48&&code<=57;let beginning=upper&&!wasUpper||!wasAlnum||!alnum;wasUpper=upper;wasAlnum=alnum;if(beginning){count++;visit(i)}}prepared._beginningsLen=count}function indexBeginnings(prepared,firstTable,row,packed){if(prepared.target.length>=65535)return;let target=remapChars(prepared.target);let lowerCodes=prepared._targetLowerCodes;let offset=row*26;let wasUpper=false;let wasAlnum=false;let count=0;for(let i=0;i<target.length;i++){let code=target.charCodeAt(i);let upper=code>=65&&code<=90;let alnum=upper||code>=97&&code<=122||code>=48&&code<=57;let beginning=upper&&!wasUpper||!wasAlnum||!alnum;wasUpper=upper;wasAlnum=alnum;if(!beginning)continue;count++;packed.push(i);code=lowerCodes[i];if(code>=97&&code<=122){let slot=offset+code-97;if(firstTable[slot]===0)firstTable[slot]=i+1}}prepared._beginningsLen=count}function prepareSingleMatch(prepared,searchCode,fallbackIndex){let matchI=fallbackIndex;let strict=false;scanBeginnings(prepared,i=>{if(!strict&&searchCode===prepared._targetLowerCodes[i]){matchI=i;strict=true}});prepared._singleMatchCode=searchCode;prepared._singleMatchIndex=matchI;prepared._singleMatchStrict=strict}function makeBeginnings(prepared){let beginnings=[];scanBeginnings(prepared,i=>beginnings.push(i));return beginnings}function makeNextBeginnings(prepared){let next=[];let fill=0;scanBeginnings(prepared,i=>{for(;fill<i;fill++)next[fill]=i});for(;fill<prepared.target.length;fill++)next[fill]=prepared.target.length;return next}function remapCharacter(char){let remapped=remappings[char];if(remapped!==void 0)return remapped;if(char.charCodeAt(0)<128)return char;remapped=char.normalize(`NFKD`).replace(/[\u0300-\u036f]/g,``);return remapped.length===1?remapped:char}function remapChars(value){if(customAsciiRemappings)return value.replace(/[\s\S]/g,remapCharacter);return/[^\x00-\x7F]|[\\"`]/.test(value)?value.replace(/[^\x00-\x7F]|[\\"`]/g,remapCharacter):value}function lowerInfo(value){return lowerInfoRemapped(remapChars(value))}function lowerInfoRemapped(value){let lower=value.toLowerCase();let lowerCodes=[];let bitflags=0;let hasSpace=false;for(let i=0;i<lower.length;i++){let code=lowerCodes[i]=lower.charCodeAt(i);if(code===32){hasSpace=true;bitflags|=SPACE_BIT;continue}let bit=code>=97&&code<=122?code-97:code>=48&&code<=57?26:code<=127?30:31;bitflags|=1<<bit}return{lowerCodes,bitflags,hasSpace,_lower:lower}}var Result=class{get["indexes"](){return this._indexes.slice(0,this._indexes.len).sort((a,b)=>a-b)}set["indexes"](value){this._indexes=value}["highlight"](open,close,threshold){return highlight(this,open,close,threshold)}get["score"](){return normalizeScore(this._score)}};var KeysResult=class extends Array{get["score"](){return normalizeScore(this._score)}};function newResult(target,score=-INF,obj=null,lower=``,lowerCodes=null,bitflags=0){let result=new Result;result.target=target;result.obj=obj;result._score=score;result._indexes=[];result._targetLower=lower;result._targetLowerCodes=lowerCodes;result._nextBeginningIndexes=null;result._beginnings=null;result._beginningsLen=0;result._singleMatchCode=result._singleMatchIndex=-1;result._singleMatchStrict=false;result._bitflags=bitflags;return result}function materialize(prepared,obj=null){let result=new Result;result.target=prepared.target;result.obj=obj;result._score=prepared._score;result._indexes=prepared._indexes;return result}function markBestKeyScore(result){let best=-INF;for(let i=0;i<result.length;i++)if(result[i]!==noTarget&&result[i]._score>best)best=result[i]._score;for(let i=0;i<result.length;i++)if(result[i]!==noTarget)result[i]._bestKeyScore=best;return result}function captureKeysResult(matches,keysLength,obj,score,partWinners=false){let result=new KeysResult(keysLength);for(let k=0;k<keysLength;k++)result[k]=matches[k];result.obj=obj;result._score=score;if(partWinners)result._partWinners=true;return result}let normalizeScore=value=>value===-INF?0:value>1?value:Math.E**(((-value+1)**.04307-1)*-2);let denormalizeScore=value=>value===0?-INF:value>1?value:1-Math.pow(Math.log(value)/-2+1,1/.04307);let GOOD_PART_SCORE=denormalizeScore(.5);let isPrepared=value=>typeof value===`object`&&typeof value?._bitflags===`number`;function makeGetter(key){if(typeof key===`function`)return key;let path=Array.isArray(key)?key:typeof key===`string`&&key.includes(`.`)?key.split(`.`):null;if(path===null)return null;return obj=>{if(path!==key){let direct=obj[key];if(direct!==void 0)return direct}for(let i=0;obj&&i<path.length;i++)obj=obj[path[i]];return obj}}function scoreCeiling(searchLen,targetLen){let lengthPenalty=(targetLen-searchLen)/2;let bonus=1+searchLen*searchLen;let score=-lengthPenalty-lengthPenalty/(bonus*bonus);return score+Math.min(4,-score/2)}function bitCount(value){value-=value>>>1&1431655765;value=(value&858993459)+(value>>>2&858993459);return(value+(value>>>4)&252645135)*16843009>>>24}function lowerBound(values,start,end,value){while(start<end){let middle=start+end>>1;if(values[middle]<value)start=middle+1;else end=middle}return start}function nextBeginning(indexes,start,end,index,targetLen){let next=lowerBound(indexes,start,end,index+1);return next<end?indexes[next]:targetLen}function isBeginning(indexes,start,end,index){let found=lowerBound(indexes,start,end,index);return found<end&&indexes[found]===index}function getLimit(options){return(options?.limit??10)||INF}function scheduleTask(run){let id;if(typeof requestIdleCallback===`function`){id=requestIdleCallback(run,{timeout:100});return()=>typeof cancelIdleCallback===`function`&&cancelIdleCallback(id)}if(typeof setImmediate===`function`){id=setImmediate(run);return()=>typeof clearImmediate===`function`&&clearImmediate(id)}id=setTimeout(run);return()=>clearTimeout(id)}function createHeap(){let items=[];let length=0;function down(){let index=0;let item=items[0];for(let child=1;child<length;child=1+index*2){let right=child+1;index=right<length&&items[right]._score<items[child]._score?right:child;items[index-1>>1]=items[index]}for(let parent=index-1>>1;index>0&&item._score<items[parent]._score;parent=(index=parent)-1>>1)items[index]=items[parent];items[index]=item}return{add(item){let index=length++;for(let parent=index-1>>1;index>0&&item._score<items[parent]._score;parent=(index=parent)-1>>1)items[index]=items[parent];items[index]=item},poll(){if(!length)return;let root=items[0];let last=items[--length];items[length]=void 0;if(length){items[0]=last;down()}return root},peek(){return length?items[0]:void 0},replaceTop(item){items[0]=item;down()},clear(){items.length=length=0}}}let INF=Infinity;let SPACE_BIT=1<<27;let noResults=[];noResults.total=0;let targetCache=new Map,searchCache=new Map;let simpleMatch=[],strictMatch=[];let seen=[],seenAt=[];let changes=[],partials=[],spaceScores=[];let partIndexes=[],winnerIndexes=[],winnerScores=[],winnerKeys=[];let keyTargets=[],keyResults=[];let candidateBitOffsets=[];let seenGeneration=0;let remappings={};let remapFrom='\\"`‘’‚‛“”„‟«»‹›‐–—−⁄∕…øØłŁđĐðÐıħĦŧŦ';let remapTo=`/''''''''''''''----//.oOlLdDdDihHtT`;for(let i=0;i<35;i++)remappings[remapFrom[i]]=remapTo[i];let customAsciiRemappings=false;let heap=createHeap();let noTarget=prepTarget(``);let prunedMatch={};var fuzzysort_default={single,go,highlight,score,remap,prepare,snapshot,cleanup};const FUZZY_PREFIX=4;const FUZZY_SUBSTRING=3;const FUZZY_SUBSEQUENCE=2;const SUBSTRING=1;const WORD_CHAR=/[\p{L}\p{N}]/u;const UPPER=/\p{Lu}/u;const LOWER=/\p{Ll}/u;const UNSPACED=/[\p{scx=Han}\p{scx=Hira}\p{scx=Kana}\p{scx=Hang}]/u;function codePointAt(text,index){return String.fromCodePoint(text.codePointAt(index))}function codePointBefore(text,index){const low=text.charCodeAt(index-1);return codePointAt(text,low>=56320&&low<=57343&&index>=2?index-2:index-1)}function wordStart(text,index){if(index===0)return true;const char=codePointAt(text,index);const previous=codePointBefore(text,index);return!WORD_CHAR.test(previous)||UNSPACED.test(char)||UPPER.test(char)&&LOWER.test(previous)}const PRINTABLE_ASCII=/^[\x20-\x7e]*$/;const DIACRITIC=/[\u0300-\u036f]/gu;const STROKED={"ø":`o`,"Ø":`O`,"ł":`l`,"Ł":`L`,"đ":`d`,"Đ":`D`,"ð":`d`,"Ð":`D`,"ı":`i`,"ħ":`h`,"Ħ":`H`,"ŧ":`t`,"Ŧ":`T`};const STROKED_CHAR=/[øØłŁđĐðÐıħĦŧŦ]/gu;function strip(value){if(PRINTABLE_ASCII.test(value))return value;return value.normalize(`NFKD`).replace(DIACRITIC,``).normalize(`NFKC`).replace(STROKED_CHAR,char=>STROKED[char])}function fold(value){return strip(value).toLowerCase()}function prepareKeys(keys,reuse,into){return{fuzzy:(keys.fuzzy??[]).flatMap(value=>{if(value===void 0||value===``)return[];let name=into.fuzzy.get(value)??reuse?.fuzzy.get(value);if(name===void 0){const stripped=strip(value);name={stripped,folded:stripped.toLowerCase(),starts:void 0,tails:new Map}}into.fuzzy.set(value,name);return[name]}),substring:(keys.substring??[]).flatMap(value=>{if(value===void 0||value===``)return[];const folded=into.substring.get(value)??reuse?.substring.get(value)??fold(value);into.substring.set(value,folded);return[folded]})}}function build(items,keys,reuse){const preparations={fuzzy:new Map,substring:new Map};return{keys:items.map(item=>prepareKeys(keys(item),reuse,preparations)),preparations}}function inOrder(term,text){let at=0;for(const char of term){at=text.indexOf(char,at);if(at===-1)return false;at+=char.length}return true}function fuzzyNameScore(term,name){if(!inOrder(term.folded,name.folded))return void 0;if(name.starts===void 0){const starts=[];let index=0;for(const char of name.stripped){if(wordStart(name.stripped,index))starts.push(index);index+=char.length}name.starts=starts}const first=codePointAt(term.stripped,0).toLowerCase();let best;for(const start of name.starts){if(codePointAt(name.stripped,start).toLowerCase()!==first)continue;let tail=name.tails.get(start);if(tail===void 0){tail=fuzzysort_default.prepare(name.stripped.slice(start));name.tails.set(start,tail)}const result=fuzzysort_default.single(term.stripped,tail);if(result!==null&&wordStart(name.stripped,start+result.indexes[0]))best=best===void 0?result.score:Math.max(best,result.score)}return best}function termScore(term,keys){let best;const take=score=>{best=best===void 0?score:Math.max(best,score)};for(const name of keys.fuzzy){const at=name.folded.indexOf(term.folded);if(at===0)take(FUZZY_PREFIX);else if(at>0)take(FUZZY_SUBSTRING);else{const score=fuzzyNameScore(term,name);if(score!==void 0)take(FUZZY_SUBSEQUENCE+Math.min(score,.99))}}for(const text of keys.substring)if(text.includes(term.folded))take(SUBSTRING);return best}var TextSearchIndex=class TextSearchIndex{#items;#keys;#preparations;constructor(items,keys){const built=build(items,keys,void 0);this.#items=items;this.#keys=built.keys;this.#preparations=built.preparations}update(items,keys){const next=new TextSearchIndex([],keys);const built=build(items,keys,this.#preparations);next.#items=items;next.#keys=built.keys;next.#preparations=built.preparations;return next}search(query){const terms=query.trim().split(/\s+/u).map(term=>({stripped:strip(term),folded:fold(term)})).filter(term=>term.folded!==``);if(terms.length===0)return this.#items;const ranked=[];this.#keys.forEach((itemKeys,index)=>{let score=0;for(const term of terms){const hit=termScore(term,itemKeys);if(hit===void 0)return;score+=hit}ranked.push({index,score})});ranked.sort((left,right)=>right.score-left.score||left.index-right.index);return ranked.map(entry=>this.#items[entry.index])}};function textOf$1(model,key){const value=model[key];return typeof value===`string`?value:``}function numberOf(model,key){const value=model[key];return typeof value===`number`?value:void 0}const CAPACITY_HINT={contextWindow:`1M`,maxTokens:`128K`};function capacitySpelling(value){return value===void 0?``:formatCapacity(value)}function adopt(candidate){return{id:candidate.id,...candidate.name===void 0?{}:{name:candidate.name},...candidate.contextWindow===void 0?{}:{contextWindow:candidate.contextWindow},...candidate.maxTokens===void 0?{}:{maxTokens:candidate.maxTokens},...candidate.inputModalities===void 0?{}:{input:[...candidate.inputModalities]}}}function ModelRowItem({index,model,rowKey,order,expanded,failures,inputFallback,inputLoading,reasoningLevels,reasoningLevelsOnly,disabled,t,models,onChange,patch,rowState}){const capacity=field=>({value:rowState.rows[index]?.editing.get(field)??capacitySpelling(numberOf(model,field)),placeholder:CAPACITY_HINT[field],onChange:text=>{rowState.edit(index,field,text);patch(index,{[field]:parseCapacity(text)})}});const changeField=(0,react.useCallback)((field,value)=>{patch(index,{[field]:value})},[index,patch]);const changeModel=(0,react.useCallback)(next=>{onChange(models.map((row,at)=>at===index?next:row))},[index,models,onChange]);const toggleRow=(0,react.useCallback)(()=>{rowState.toggle(index)},[index,rowState]);const removeRow=(0,react.useCallback)(()=>{onChange(models.filter((_model,at)=>at!==index));rowState.forget(new Set([index]))},[index,models,onChange,rowState]);return(0,react_jsx_runtime.jsx)(ModelRow,{rowKey,order,model,position:index+1,inputField:`input`,inputFallback,inputLoading,reasoningLevels,reasoningLevelsOnly,expanded,failures,disabled,t,contextWindow:capacity(`contextWindow`),maxTokens:capacity(`maxTokens`),onFieldChange:changeField,onChange:changeModel,onToggle:toggleRow,onRemove:removeRow})}function ModelListEditor(props){const{models,onChange,probe,operations,t,disabled,onBusyChange}=props;const{catalogProvider}=props;const[busy,setBusy]=(0,react.useState)(false);(0,react.useEffect)(()=>{onBusyChange(busy)},[busy,onBusyChange]);const[failure,setFailure]=(0,react.useState)(void 0);const[inheritedCatalog,setInheritedCatalog]=(0,react.useState)(void 0);(0,react.useEffect)(()=>{if(catalogProvider===void 0)return;let current=true;operations.discoverModels(probe.settingsNs,{provider:catalogProvider}).then(answer=>{if(!current)return;setInheritedCatalog({provider:catalogProvider,models:answer.kind===`found`?answer.models:[]});setFailure(answer.kind===`refused`?answer.message:void 0)});return()=>{current=false}},[catalogProvider,operations,probe.settingsNs]);const catalog=inheritedCatalog?.provider===catalogProvider?inheritedCatalog?.models:void 0;const inputDefaults=(0,react.useMemo)(()=>new Map(catalog?.map(model=>[model.id,model.inputModalities])),[catalog]);const[candidates,setCandidates]=(0,react.useState)(void 0);const[flipped,setFlipped]=(0,react.useState)(new Set);const[candidateQuery,setCandidateQuery]=(0,react.useState)(``);const failures=modelRowFailures(models);const reasoningOnly=props.reasoningLevelsOnly===true?props.reasoningLevels:void 0;const failing=failures.map((row,index)=>{const reasoningFails=props.reasoningLevels!==void 0&&props.reasoningLevels.length>0&&validateReasoningEfforts([models[index]],reasoningOnly)!==void 0;return new Set([...row.keys(),...reasoningFails?[`reasoning`]:[]])});const rowState=useModelRows(models,onChange,disabled,{attempt:props.attempt,failing});const patch=(0,react.useCallback)((index,next)=>{onChange(models.map((model,at)=>{if(at!==index)return model;const cleared=new Set(Object.entries(next).filter(([,value])=>value===void 0||value===``).map(([key])=>key));return Object.fromEntries(Object.entries({...model,...next}).filter(([key])=>!cleared.has(key)))}))},[models,onChange]);const fetchModels=(0,react.useCallback)(async()=>{setBusy(true);setFailure(void 0);try{const answer=await operations.discoverModels(probe.settingsNs,{...probe.provider===void 0?{}:{provider:probe.provider},...probe.baseURL===void 0||probe.baseURL.length===0?{}:{baseURL:probe.baseURL},...probe.api===void 0?{}:{api:probe.api},...probe.apiKey===void 0?{}:{apiKey:probe.apiKey}});if(answer.kind===`refused`){setFailure(answer.message);return}const found=answer.models;if(catalogProvider!==void 0)setInheritedCatalog({provider:catalogProvider,models:found});if(found.length===0){setFailure(t(`fetchEmpty`));return}setCandidateQuery(``);setFlipped(new Set);setCandidates([...new Map(found.map(model=>[model.id,model])).values()])}finally{setBusy(false)}},[catalogProvider,operations,probe,t]);const onFetch=(0,react.useCallback)(()=>{fetchModels()},[fetchModels]);const closePicker=(0,react.useCallback)(()=>{setCandidates(void 0);setFlipped(new Set);setCandidateQuery(``)},[]);const configuredIds=new Set(models.map(model=>textOf$1(model,`id`)).filter(id=>id.length>0));const pickedByDefault=id=>configuredIds.size===0||configuredIds.has(id);const isPicked=id=>pickedByDefault(id)!==flipped.has(id);const activeCandidates=candidates??[];const candidateIndex=(0,react.useMemo)(()=>new TextSearchIndex(candidates??[],candidate=>({fuzzy:[candidate.id,candidate.name]})),[candidates]);const listed=new Set(activeCandidates.map(candidate=>candidate.id));const removedRows=new Set;models.forEach((model,at)=>{const id=textOf$1(model,`id`);if(listed.has(id)&&!isPicked(id))removedRows.add(at)});const keptRows=models.filter((_model,at)=>!removedRows.has(at));const keptIds=new Set(keptRows.map(model=>textOf$1(model,`id`)));const addedRows=activeCandidates.filter(candidate=>isPicked(candidate.id)&&!keptIds.has(candidate.id)).map(adopt);const emptiesList=models.length>0&&keptRows.length===0&&addedRows.length===0;const adoptPicked=(0,react.useCallback)(()=>{onChange([...keptRows,...addedRows]);rowState.forget(removedRows);closePicker()},[addedRows,closePicker,keptRows,onChange,removedRows,rowState]);const toggle=id=>{setFlipped(current=>{const next=new Set(current);if(!next.delete(id))next.add(id);return next})};const visibleCandidates=candidateIndex.search(candidateQuery);const allVisibleCandidatesPicked=visibleCandidates.length>0&&visibleCandidates.every(candidate=>isPicked(candidate.id));const toggleVisibleCandidates=(0,react.useCallback)(()=>{const target=!allVisibleCandidatesPicked;setFlipped(current=>{const next=new Set(current);for(const candidate of visibleCandidates)if(pickedByDefault(candidate.id)===target)next.delete(candidate.id);else next.add(candidate.id);return next})},[allVisibleCandidatesPicked,pickedByDefault,visibleCandidates]);const askable=probe.provider!==void 0||probe.baseURL!==void 0&&probe.baseURL.length>0;return(0,react_jsx_runtime.jsxs)(FoldSection,{title:t(`models`),open:rowState.listOpen,onToggle:rowState.setListOpen,...props.collapsible===false?{collapsible:false}:{},status:props.overridden===true&&props.onReset!==void 0?(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`foldMeta`],children:t(`modelsCustomized`)}),(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`textAction`],disabled,onClick:()=>{rowState.reset();props.onReset?.()},children:t(`resetModels`)})]}):void 0,actions:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button,{variant:`outline`,size:`sm`,disabled:disabled||busy||!askable||props.probeBlocked!==void 0,title:props.probeBlocked!==void 0?t(props.probeBlocked):askable?void 0:t(`fetchNeedsBaseUrl`),onClick:onFetch,children:busy?t(`fetching`):t(`fetchModels`)}),notice:(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[props.listFailure===void 0?null:(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:props.listFailure}),failure===void 0?null:(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:failure})]}),children:[models.length===0&&catalogProvider!==void 0?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`modelEmpty`],children:t(`modelsInherited`)}):null,(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.AnimatedRows,{className:ModelsSection_module_css_default[`modelList`],rowKeys:rowState.rows.map(row=>String(row.key)),ready:true,resetKey:``,children:rowState.rows.map(({model,key,expanded,order,marked},index)=>(0,react_jsx_runtime.jsx)(ModelRowItem,{index,model,rowKey:key,order,expanded,failures:shownFailures(marked,failures[index]),inputFallback:inputDefaults.get(textOf$1(model,`id`))??props.defaultInput,inputLoading:catalogProvider!==void 0&&catalog===void 0,reasoningLevels:props.reasoningLevels,reasoningLevelsOnly:props.reasoningLevelsOnly,disabled,t,models,onChange,patch,rowState},key))}),(0,react_jsx_runtime.jsxs)(`button`,{type:`button`,className:ModelsSection_module_css_default[`addModelButton`],disabled,onClick:()=>{onChange([...models,{id:``}])},children:[(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconPlusOutlineRegular,{size:14}),t(`addModel`)]}),(0,react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives_client.Modal,{open:candidates!==void 0,onClose:closePicker,title:t(`fetchTitle`),closeLabel:t(`close`),description:t(`fetchDescription`),className:ModelsSection_module_css_default[`fetchDialog`],footer:(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button,{variant:`outline`,onClick:closePicker,children:t(`cancel`)}),(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button,{variant:`outline`,disabled:emptiesList,title:emptiesList?t(`fetchKeepOne`):void 0,onClick:adoptPicked,children:t(`fetchAdopt`)})]}),children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`candidateToolbar`],children:[(0,react_jsx_runtime.jsx)(`input`,{className:`${ModelsSection_module_css_default[`input`]} ${ModelsSection_module_css_default[`candidateSearch`]}`,type:`search`,value:candidateQuery,placeholder:t(`fetchSearch`),"aria-label":t(`fetchSearch`),onChange:event=>{setCandidateQuery(event.target.value)}}),(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button,{variant:`ghost`,size:`sm`,disabled:visibleCandidates.length===0,onClick:toggleVisibleCandidates,children:t(allVisibleCandidatesPicked?`fetchDeselectAll`:`fetchSelectAll`)})]}),visibleCandidates.length===0?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`candidateEmpty`],role:`status`,children:t(`fetchNoMatches`)}):(0,react_jsx_runtime.jsx)(`ul`,{className:ModelsSection_module_css_default[`candidateList`],children:visibleCandidates.map(candidate=>(0,react_jsx_runtime.jsx)(`li`,{className:ModelsSection_module_css_default[`candidate`],children:(0,react_jsx_runtime.jsxs)(`label`,{className:ModelsSection_module_css_default[`candidateLabel`],children:[(0,react_jsx_runtime.jsx)(`input`,{type:`checkbox`,checked:isPicked(candidate.id),onChange:()=>{toggle(candidate.id)}}),(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`candidateId`],title:candidate.name??candidate.id,children:candidate.id})]})},candidate.id))})]})]})}const PI_AI_ADAPTER_NS=`llm-pi-ai`;const PI_AI_PROFILE_PATH=[`providers`,`\0probe`];function fieldsOf$1(node){return Object.keys(node?.dict??{}).toSorted().join(`
`)}function adapterNsOf(namespace,piAi,schema){if(piAi===void 0||namespace.ns===piAi.ns)return namespace.ns;const profile=fieldsOf$1(schema.nodeAtPath(schema.rehydrate(piAi.schema),PI_AI_PROFILE_PATH));return profile.length>0&&fieldsOf$1(schema.rehydrate(namespace.schema))===profile?piAi.ns:namespace.ns}function joinProviderDirectory(registered,directory){const active=new Set(registered.map(provider=>provider.id));const declared=new Set(directory.map(entry=>entry.provider));const rows=directory.map(entry=>({provider:entry.provider,displayName:entry.displayName,settingsNs:entry.settingsNs,settingsPath:[...entry.settingsPath],active:active.has(entry.provider),...entry.declared===void 0?{}:{declared:entry.declared},...entry.defaultBaseURL===void 0?{}:{defaultBaseURL:entry.defaultBaseURL},...entry.baseURLEnv===void 0?{}:{baseURLEnv:entry.baseURLEnv},...entry.nativeAuth===void 0?{}:{nativeAuth:entry.nativeAuth},...entry.error===void 0?{}:{error:entry.error}}));for(const provider of registered){if(declared.has(provider.id))continue;rows.push({provider:provider.id,displayName:provider.name,settingsNs:``,settingsPath:[],active:true})}return rows.toSorted((left,right)=>(left.provider===`deepseek-account`?0:left.provider===`deepseek-official`?1:2)-(right.provider===`deepseek-account`?0:right.provider===`deepseek-official`?1:2))}function deriveKeyRef(provider){return`${provider.toUpperCase().replace(/[^A-Z0-9]+/g,`_`)}_API_KEY`}function protocolChoices(namespace,path,schema){if(namespace===void 0)return[];const list=schema.nodeAtPath(schema.rehydrate(namespace.schema),[...path,`api`]);if(list?.type!==`union`||list.list===void 0)return[];return list.list.map(entry=>entry.value).filter(value=>typeof value===`string`)}function reasoningLevelChoices(namespace,path,schema){if(namespace===void 0)return[];return(((schema.nodeAtPath(schema.rehydrate(namespace.schema),[...path,`models`,`0`,`reasoningEfforts`])?.list??[]).find(branch=>branch.type===`dict`)?.sKey)?.list??[]).map(entry=>entry.value).filter(value=>typeof value===`string`)}function apiKeyEnvOf(namespace,path,schema){if(namespace===void 0)return void 0;const profile=schema.getPath(namespace.value,path);if(typeof profile!==`object`||profile===null)return void 0;const ref=profile.apiKeyEnv;return typeof ref===`string`&&ref.length>0?ref:void 0}var ModelsSettingsStore=class{ctx;schema;describeFace;store=(0,_deepseek_ai_dsh_client_store.createSnapshotStore)({status:`idle`,error:null,credentialError:null,writable:false,rows:[],namespaces:new Map});generation=0;pendingLoads=new Set;constructor(ctx,schema,describeFace){this.ctx=ctx;this.schema=schema;this.describeFace=describeFace}load(){const pending=Promise.withResolvers();this.pendingLoads.add(pending);const generation=++this.generation;this.read(generation).then(()=>{this.settleLoads(generation,load=>{load.resolve()})},error=>{this.settleLoads(generation,load=>{load.reject(error)})});return pending.promise}async read(generation){this.store.update(s=>{s.status=`loading`;s.error=null});const[registered,declared]=await Promise.all([this.ctx.remote.llm.listProviders(),this.ctx.remote.llm.listConfigurableProviders(),this.describeFace.ensure()]);if(generation!==this.generation)return;if(!registered.ok){this.failLoad(registered.error.message);return}if(!declared.ok){this.failLoad(declared.error.message);return}const mirrored=this.describeFace.getSnapshot();if(mirrored.view===void 0){if(mirrored.error===null)throw new Error(`settings describe settled with neither a view nor an error`);this.failLoad(mirrored.error);return}const providers=joinProviderDirectory(registered.value,declared.value);const writable=mirrored.view.writable;const views=mirrored.view.namespaces;const namespaces=new Map(views.map(view=>[view.ns,view]));const rows=providers.map(entry=>{const namespace=namespaces.get(entry.settingsNs);return{entry,configured:namespace!==void 0&&(entry.settingsPath.length===0||this.schema.getPath(namespace.value,entry.settingsPath)!==void 0),removable:namespace!==void 0&&entry.settingsPath.length>0&&this.schema.hasPath(namespace.user,entry.settingsPath)&&!this.schema.hasPath(namespace.base,entry.settingsPath),adapterNs:namespace===void 0?entry.settingsNs:adapterNsOf(namespace,namespaces.get(PI_AI_ADAPTER_NS),this.schema),apiKeyEnv:entry.provider===`deepseek-account`?void 0:apiKeyEnvOf(namespace,entry.settingsPath,this.schema),credential:void 0}});if(rows.some(row=>row.entry.provider===`deepseek-account`)){const catalog=await this.ctx.remote.models.catalog();for(const row of rows)if(row.entry.provider===`deepseek-account`)row.accountAvailable=catalog.ok&&catalog.value.groups.some(group=>group.id===`deepseek-account`&&group.models.length>0)}const refs=[...new Set(rows.filter(row=>row.entry.provider!==`deepseek-account`).flatMap(row=>row.apiKeyEnv===void 0?[deriveKeyRef(row.entry.provider),...row.entry.nativeAuth?.env??[]]:[row.apiKeyEnv]))];const credentials={};let credentialError=null;for(let index=0;index<refs.length;index+=64){const response=await this.ctx.remote.credentials.describe(refs.slice(index,index+64));if(response.ok)Object.assign(credentials,response.value);else{credentialError=response.error.message;break}}if(generation!==this.generation)return;this.store.update(s=>{s.status=`ready`;s.error=null;s.credentialError=credentialError;s.writable=writable;s.rows=rows.filter(row=>row.entry.provider!==`deepseek-account`||row.accountAvailable===true).map(row=>{if(row.entry.provider===`deepseek-account`)return row;const named=row.apiKeyEnv===void 0?void 0:credentials[row.apiKeyEnv];const derived=row.apiKeyEnv!==void 0?void 0:credentials[deriveKeyRef(row.entry.provider)];return{...row,...named===void 0?{}:{credential:named},...derived===void 0?{}:{derivedCredential:derived},...credentialError===null?{credentialChecks:Object.fromEntries((row.apiKeyEnv===void 0?row.entry.nativeAuth?.env??[]:[row.apiKeyEnv]).flatMap(ref=>{const info=credentials[ref];return info===void 0?[]:[[ref,info]]}))}:{}}});s.namespaces=namespaces})}settleLoads(generation,settle){if(generation!==this.generation)return;const pending=[...this.pendingLoads];this.pendingLoads.clear();for(const load of pending)settle(load)}failLoad(message){this.store.update(s=>{s.status=`error`;s.error=message})}};function providerUsable(row){if(!row.entry.active)return false;if(row.entry.provider===`deepseek-account`)return row.accountAvailable===true;if(row.apiKeyEnv===void 0)return true;return row.credential?.configured===true}function onboardingReadiness(state){if((state.status===`idle`||state.status===`loading`)&&state.rows.length===0)return{kind:`loading`};if(state.status===`error`)return{kind:`unavailable`,reason:`load-failed`};if(state.rows.some(providerUsable))return{kind:`provider-ready`};const row=state.rows.find(candidate=>candidate.entry.provider===`deepseek-official`&&candidate.entry.settingsNs===`llm-deepseek`&&candidate.entry.settingsPath.length===0);if(row===void 0)return{kind:`adapter-absent`};if(!row.entry.active)return{kind:`unavailable`,reason:`provider-inactive`};if(state.credentialError!==null||row.credential===void 0)return{kind:`unavailable`,reason:`credentials-unavailable`};if(!state.writable)return{kind:`unavailable`,reason:`settings-read-only`};if(!row.credential.writable)return{kind:`unavailable`,reason:`credential-read-only`};return{kind:`credential-missing`}}function useInvalidFocus(attempt){const card=(0,react.useRef)(null);(0,react.useEffect)(()=>{if(attempt>0)card.current?.querySelector(`[aria-invalid="true"]`)?.focus()},[attempt]);return card}const PROTOCOL_LABEL_KEYS={"openai-completions":`protocolOpenAiCompletions`,"openai-responses":`protocolOpenAiResponses`,"anthropic-messages":`protocolAnthropicMessages`,"google-generative-ai":`protocolGemini`};function protocolLabel(t,protocol){const key=PROTOCOL_LABEL_KEYS[protocol];return key===void 0?protocol:t(key)}const GEMINI=`google-generative-ai`;const GEMINI_LEVELS=[`minimal`,`low`,`medium`,`high`,`xhigh`];function protocolNeedsKey(protocol){return protocol===GEMINI}function protocolReasoningLevels(protocol,levels){if(protocol!==GEMINI)return{levels,levelsOnly:false};return{levels:levels.filter(level=>GEMINI_LEVELS.includes(level)),levelsOnly:true}}const NS$1=`llm-pi-ai`;const ROUTE_PATTERN=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;const BASE_URL_PLACEHOLDERS={"anthropic-messages":`customAnthropicBaseUrlPlaceholder`,"google-generative-ai":`customGeminiBaseUrlPlaceholder`};function isHttpUrl(value){try{const protocol=new URL(value).protocol;return protocol===`http:`||protocol===`https:`}catch{return false}}function CustomProviderCard(props){const{taken,protocols,reasoningLevels,operations,t,onBusyChange,onClose}=props;const[openedAt]=(0,react.useState)(()=>props.revision);const[route,setRoute]=(0,react.useState)(``);const[displayName,setDisplayName]=(0,react.useState)(``);const[baseURL,setBaseURL]=(0,react.useState)(``);const[protocol,setProtocol]=(0,react.useState)(protocols[0]??``);const[keyDraft,setKeyDraft]=(0,react.useState)(``);const[models,setModels]=(0,react.useState)([]);const[busy,setBusy]=(0,react.useState)(false);const[listBusy,setListBusy]=(0,react.useState)(false);(0,react.useEffect)(()=>{onBusyChange?.(busy||listBusy)},[busy,listBusy,onBusyChange]);const[failure,setFailure]=(0,react.useState)(void 0);const[committed,setCommitted]=(0,react.useState)(false);const[refused,setRefused]=(0,react.useState)({attempt:0,unmet:new Set});const card=useInvalidFocus(refused.attempt);const disabled=props.readOnly||busy;const profileDisabled=disabled||committed;const routeInvalid=route.length>0&&!ROUTE_PATTERN.test(route);const routeTaken=taken.includes(route);const normalizedBaseURL=baseURL.trim();const baseUrlInvalid=baseURL.length>0&&!isHttpUrl(normalizedBaseURL);const reasoning=protocolReasoningLevels(protocol,reasoningLevels);const modelFailure=validateDeepSeekModels(models)??validateReasoningEfforts(models,reasoning.levelsOnly?reasoning.levels:void 0);const keyMissing=protocolNeedsKey(protocol)&&keyDraft.trim().length===0;const keyFailure=keyMissing?`keyRequired`:apiKeyFailure(keyDraft);const keyValue=keyDraft.trim();const unmet=new Set([...route.length===0?[`route`]:[],...normalizedBaseURL.length===0?[`baseURL`]:[],...models.length===0?[`models`]:[],...keyMissing?[`key`]:[]]);const ready=unmet.size===0&&!routeInvalid&&!routeTaken&&!baseUrlInvalid&&modelFailure===void 0&&keyFailure===void 0;const reported=requirement=>refused.unmet.has(requirement)&&unmet.has(requirement);const createOnce=async()=>{const keyRef=deriveKeyRef(route);const storesKey=keyValue.length>0;if(!committed){const profile={...displayName.length===0?{}:{displayName},...storesKey?{apiKeyEnv:keyRef}:{},api:protocol,baseURL:normalizedBaseURL,models:models.map(model=>({...model}))};const written=await operations.writeSettings(NS$1,[{op:`set`,path:[`providers`,route],value:profile}],openedAt);if(written.kind!==`written`)return written.kind===`conflict`?t(`conflict`):written.message;setCommitted(true)}if(storesKey){const stored=await operations.storeCredential(keyRef,keyValue);if(stored!==void 0)return stored}};const create=async()=>{setBusy(true);setFailure(void 0);try{const outcome=await createOnce();if(outcome!==void 0){setFailure(outcome);return}onClose(true)}finally{setBusy(false)}};const onKeyChange=(0,react.useCallback)(event=>{setKeyDraft(event.target.value)},[]);const cancel=(0,react.useCallback)(()=>{onClose(committed)},[committed,onClose]);const submit=(0,react.useCallback)(()=>{if(ready)create();else setRefused({attempt:refused.attempt+1,unmet})},[create,ready,refused.attempt,unmet]);return(0,react_jsx_runtime.jsxs)(`div`,{ref:card,className:ModelsSection_module_css_default[`editor`],"data-footer-note":failure!==void 0||void 0,children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`fieldPair`],children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:t(`customRoute`)}),(0,react_jsx_runtime.jsx)(`input`,{className:ModelsSection_module_css_default[`input`],type:`text`,value:route,placeholder:`acme-gateway`,"aria-label":t(`customRoute`),"aria-invalid":routeInvalid||routeTaken||reported(`route`),disabled:profileDisabled,onChange:event=>{setRoute(event.target.value)}}),routeInvalid||routeTaken||reported(`route`)?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:t(routeTaken?`customRouteTaken`:`customRouteInvalid`)}):(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`advancedHint`],children:t(`customRouteHint`)})]}),(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:t(`customDisplayName`)}),(0,react_jsx_runtime.jsx)(`input`,{className:ModelsSection_module_css_default[`input`],type:`text`,value:displayName,placeholder:route.length===0?t(`customDisplayName`):route,"aria-label":t(`customDisplayName`),disabled:profileDisabled,onChange:event=>{setDisplayName(event.target.value)}})]})]}),(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`fieldPair`],children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:t(`customApi`)}),(0,react_jsx_runtime.jsx)(`select`,{className:`${ModelsSection_module_css_default[`input`]} ${ModelsSection_module_css_default[`selectInput`]}`,value:protocol,"aria-label":t(`customApi`),disabled:profileDisabled,onChange:event=>{setProtocol(event.target.value)},children:protocols.map(choice=>(0,react_jsx_runtime.jsx)(`option`,{value:choice,children:protocolLabel(t,choice)},choice))})]}),(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:t(`baseUrl`)}),(0,react_jsx_runtime.jsx)(`input`,{className:ModelsSection_module_css_default[`input`],type:`text`,value:baseURL,placeholder:t(BASE_URL_PLACEHOLDERS[protocol]??`customBaseUrlPlaceholder`),"aria-label":t(`baseUrl`),"aria-invalid":baseUrlInvalid||reported(`baseURL`),disabled:profileDisabled,onChange:event=>{setBaseURL(event.target.value)}}),baseUrlInvalid?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:t(`customBaseUrlInvalid`)}):null,reported(`baseURL`)&&!baseUrlInvalid?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:t(`customNeedsBaseUrl`)}):null]})]}),(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:t(`keyInput`)}),(0,react_jsx_runtime.jsx)(ApiKeyInput,{t,value:keyDraft,placeholder:t(`keyPlaceholder`),"aria-label":t(`keyInput`),invalid:keyFailure!==void 0&&(!keyMissing||reported(`key`)),required:protocolNeedsKey(protocol),disabled,onChange:onKeyChange}),keyFailure===void 0?null:(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[keyMissing&&!reported(`key`)?`advancedHint`:`error`],children:t(keyFailure===`keyBlank`?`keyBlankNew`:keyFailure)})]}),(0,react_jsx_runtime.jsx)(ModelListEditor,{models,onChange:setModels,collapsible:false,attempt:refused.attempt,listFailure:reported(`models`)?t(`customNeedsModels`):void 0,reasoningLevels:reasoning.levels,reasoningLevelsOnly:reasoning.levelsOnly,probe:{settingsNs:NS$1,baseURL:normalizedBaseURL,api:protocol,...keyValue.length===0?{}:{apiKey:keyValue}},probeBlocked:baseUrlInvalid?`customBaseUrlInvalid`:keyFailure===`keyBlank`?`keyBlankNew`:keyFailure,operations,t,disabled:profileDisabled,onBusyChange:setListBusy}),(0,react_jsx_runtime.jsx)(EditorFooter,{t,busy,sticky:true,submitDisabled:disabled,submitLabelKey:`create`,submitBusyLabelKey:`creating`,onCancel:cancel,onSubmit:submit,children:failure!==void 0?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:failure}):null})]})}function ModelsGuideLink(props){const{t}=props;return(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`guideNote`],children:(0,react_jsx_runtime.jsx)(`a`,{className:ModelsSection_module_css_default[`guideLink`],href:t(`modelsGuideUrl`),target:`_blank`,rel:`noopener noreferrer`,children:t(`modelsGuide`)})})}const LABELS=new Map([[`normal`,`retryModeNormal`],[`always`,`retryModeAlways`],[`maxRetries`,`retryMaxRetries`],[`retryableCodes`,`retryCodes`],[`backoff`,`retryBackoff`],[`initialDelayMs`,`retryInitialDelay`],[`maxDelayMs`,`retryMaxDelay`],[`jitterRatio`,`retryJitter`]]);const MODE_HINTS=new Map([[`always`,`retryAlwaysHint`]]);const CODE_LABELS=new Map([[`EMPTY_RESPONSE`,`retryCodeEmptyResponse`],[`INVALID_TOOL_ARGUMENTS`,`retryCodeInvalidToolArguments`],[`RATE_LIMIT`,`retryCodeRateLimit`],[`SERVER`,`retryCodeServer`],[`TIMEOUT`,`retryCodeTimeout`],[`TRANSPORT`,`retryCodeTransport`],[`STREAM_CLOSED`,`retryCodeStreamClosed`],[`MALFORMED_RESPONSE`,`retryCodeMalformedResponse`],[`QUOTA`,`retryCodeQuota`]]);const DECIMAL=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/iu;const DELAY_ORDER=[[`backoff`,`initialDelayMs`],[`backoff`,`maxDelayMs`]];function isRecord$1(value){return typeof value===`object`&&value!==null&&!Array.isArray(value)}function fieldAt(value,path){return path.reduce((node,key)=>isRecord$1(node)?node[key]:void 0,value)}function modeOf(branch){const mode=branch.dict?.[`mode`]?.value;return typeof mode===`string`?mode:void 0}function choicesOf(node){return(node.inner?.list??[]).flatMap(branch=>{const value=branch.type===`const`?branch.value:void 0;return typeof value===`string`?[value]:[]})}function fieldsOf(node){return Object.entries(node.dict??{}).filter(([key])=>key!==`mode`)}function retryPolicyDefaults(schema,node,inherited){const branches=new Map((node.list??[]).flatMap(branch=>{const mode=modeOf(branch);return mode===void 0?[]:[[mode,branch]]}));const modes=[...branches.keys()];const stored=schema.getPath(inherited,[`mode`]);return{modes,mode:typeof stored===`string`&&branches.has(stored)?stored:modes[0]??``,branch:mode=>typeof mode===`string`?branches.get(mode):void 0,value:(branch,path)=>{const value=schema.getPath(inherited,path);if(value!==void 0)return value;return schema.nodeAtPath(branch,path)?.meta.default}}}function numberFailure(node,value,t){if(typeof value!==`number`||!Number.isFinite(value))return t(`retryValueNumber`);const{min,max,step}=node.meta;if(step===1&&!Number.isInteger(value))return t(`retryValueInteger`);if(min===Number.MIN_VALUE&&value<=0)return t(`retryValuePositive`);if(typeof min===`number`&&value<min)return t(`retryValueMin`).replace(`{min}`,()=>String(min));if(typeof max===`number`&&value>max)return t(`retryValueMax`).replace(`{max}`,()=>String(max))}function retryPolicyFailure(schema,node,policy,defaults,t){if(policy===void 0)return void 0;const whole=()=>{const message=schema.validate(node,policy);return message===void 0?void 0:{message}};if(!isRecord$1(policy))return whole();const branch=defaults.branch(policy[`mode`]);if(branch===void 0)return whole();const read=path=>schema.getPath(policy,path)??defaults.value(branch,path);const check=(owner,base)=>{for(const[key,field]of fieldsOf(owner)){const path=[...base,key];if(field.type===`object`){const nested=check(field,path);if(nested!==void 0)return nested}else if(field.type===`number`){const value=read(path);const message=value===void 0?void 0:numberFailure(field,value,t);if(message!==void 0)return{message,path}}else if(field.type===`array`){const stored=schema.getPath(policy,path);if(stored===void 0)continue;if(schema.validate(field,stored)!==void 0)return{message:t(`retryCodesInvalid`),path};if(Array.isArray(stored)&&new Set(stored).size!==stored.length)return{message:t(`retryCodesDuplicate`),path}}}};const failure=check(branch,[]);if(failure!==void 0)return failure;const[lowerPath,upperPath]=DELAY_ORDER;const lower=read(lowerPath);const upper=read(upperPath);if(typeof lower===`number`&&typeof upper===`number`&&lower>upper)return{message:t(`retryDelayOrder`),path:lowerPath};return whole()}function textOf(value){return typeof value===`number`||typeof value===`string`?String(value):``}function withField(policy,path,value){const[key,...rest]=path;if(key===void 0)return policy;const result={...policy};const prior=result[key];const next=rest.length===0?value:withField(isRecord$1(prior)?prior:{},rest,value);if(next===void 0||isRecord$1(next)&&Object.keys(next).length===0)Reflect.deleteProperty(result,key);else result[key]=next;return result}function writeCodes(policy,path,next,inherited,onChange){onChange(withField(policy,path,next.length===inherited.length&&next.every(value=>inherited.includes(value))?void 0:[...next]))}function RetryCodeCheckbox({code,labelText,checked,disabled,choices,selected,policy,path,inherited,onChange}){return(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Checkbox,{label:labelText,checked,disabled,onChange:(0,react.useCallback)(next=>{writeCodes(policy,path,choices.filter(value=>value===code?next:selected.includes(value)),inherited,onChange)},[choices,code,inherited,onChange,path,policy,selected])})}function RetryPolicyEditor(props){const{t,disabled,defaults,failure}=props;const current=isRecord$1(props.policy)?props.policy:{};const branch=defaults.branch(current[`mode`]);const mode=branch===void 0?void 0:String(current[`mode`]);const[texts,setTexts]=(0,react.useState)({});const[added,setAdded]=(0,react.useState)({});const[openFolds]=(0,react.useState)(()=>new Set(Object.keys(current).filter(key=>isRecord$1(current[key]))));const label=key=>{const labelKey=LABELS.get(key);return labelKey===void 0?key:t(labelKey)};const invalidAt=path=>failure?.path?.join(`.`)===path.join(`.`);const numberField=(root,path,node,className)=>{const id=path.join(`.`);const invalid=invalidAt(path);const storedValue=fieldAt(current,path);return(0,react_jsx_runtime.jsxs)(`label`,{className,children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`modelFieldLabel`],children:label(path[path.length-1])}),(0,react_jsx_runtime.jsx)(`input`,{className:ModelsSection_module_css_default[`input`],type:`text`,inputMode:node.meta.step===1?`numeric`:`decimal`,value:texts[id]??textOf(storedValue),placeholder:textOf(defaults.value(root,path)),"aria-invalid":invalid,"aria-describedby":invalid?props.failureId:void 0,disabled,onChange:event=>{const trimmed=event.target.value.trim();setTexts(previous=>({...previous,[id]:trimmed.length===0?``:event.target.value}));const value=DECIMAL.test(trimmed)?Number(trimmed):trimmed;props.onChange(withField(current,path,value===``?void 0:value))}})]},id)};const codesField=(root,path,node)=>{const id=path.join(`.`);const strings=value=>Array.isArray(value)?value.filter(code=>typeof code===`string`):[];const inherited=strings(defaults.value(root,path));const storedCodes=fieldAt(current,path);const selected=Array.isArray(storedCodes)?strings(storedCodes):inherited;const choices=[...new Set([...choicesOf(node),...inherited,...selected,...added[id]??[]])];const invalid=invalidAt(path);const draftCode=(texts[id]??``).trim();const add=()=>{if(draftCode.length===0)return;setAdded(previous=>({...previous,[id]:[...new Set([...previous[id]??[],draftCode])]}));setTexts(previous=>({...previous,[id]:``}));if(!selected.includes(draftCode))writeCodes(current,path,[...selected,draftCode],inherited,props.onChange)};return(0,react_jsx_runtime.jsxs)(`fieldset`,{className:ModelsSection_module_css_default[`modelInputTypes`],"aria-invalid":invalid,"aria-describedby":invalid?props.failureId:void 0,children:[(0,react_jsx_runtime.jsx)(`legend`,{className:ModelsSection_module_css_default[`modelFieldLabel`],children:label(path[path.length-1])}),(0,react_jsx_runtime.jsx)(`div`,{className:ModelsSection_module_css_default[`retryCodeChoices`],children:choices.map(code=>{const labelKey=CODE_LABELS.get(code);return(0,react_jsx_runtime.jsx)(RetryCodeCheckbox,{code,labelText:labelKey===void 0?code:t(labelKey),checked:selected.includes(code),disabled:disabled||selected.length===1&&selected.includes(code),choices,selected,policy:current,path,inherited,onChange:props.onChange},code)})}),(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`retryCodeAdd`],children:[(0,react_jsx_runtime.jsx)(`input`,{className:ModelsSection_module_css_default[`input`],type:`text`,value:texts[id]??``,placeholder:t(`retryCodeCustom`),"aria-label":t(`retryCodeCustom`),disabled,onChange:event=>{const value=event.target.value;setTexts(previous=>({...previous,[id]:value}))},onKeyDown:event=>{if(event.key!==`Enter`||event.nativeEvent.isComposing)return;event.preventDefault();add()}}),(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`secondaryButton`],disabled:disabled||draftCode.length===0,onClick:add,children:t(`retryCodeAdd`)})]})]},path.join(`.`))};const fields=(root,owner,base)=>fieldsOf(owner).map(([key,node])=>{const path=[...base,key];if(node.type===`number`)return numberField(root,path,node,base.length===0?`${ModelsSection_module_css_default[`modelField`]} ${ModelsSection_module_css_default[`retryCount`]}`:ModelsSection_module_css_default[`modelField`]);if(node.type===`array`)return codesField(root,path,node);if(node.type===`object`)return(0,react_jsx_runtime.jsxs)(`details`,{className:ModelsSection_module_css_default[`retryFold`],open:openFolds.has(key),children:[(0,react_jsx_runtime.jsx)(`summary`,{className:ModelsSection_module_css_default[`customizedSummary`],children:label(key)}),(0,react_jsx_runtime.jsx)(`div`,{className:ModelsSection_module_css_default[`retryBackoff`],children:fields(root,node,path)})]},key);return null});const labelId=`${props.failureId}-label`;const hint=mode===void 0?void 0:MODE_HINTS.get(mode);return(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],role:`group`,"aria-labelledby":labelId,children:[(0,react_jsx_runtime.jsx)(`span`,{id:labelId,className:ModelsSection_module_css_default[`fieldLabel`],children:t(`retryPolicy`)}),(0,react_jsx_runtime.jsxs)(`select`,{className:`${ModelsSection_module_css_default[`input`]} ${ModelsSection_module_css_default[`selectInput`]}`,value:mode??``,"aria-labelledby":labelId,"aria-describedby":failure!==void 0&&failure.path===void 0?props.failureId:void 0,disabled,onChange:event=>{const next=defaults.branch(event.target.value);setTexts({});if(next===void 0){props.onChange(void 0);return}const declared=new Set(fieldsOf(next).map(([key])=>key));const kept=Object.fromEntries(Object.entries(current).filter(([key])=>declared.has(key)));props.onChange({...kept,mode:event.target.value})},children:[(0,react_jsx_runtime.jsx)(`option`,{value:``,children:t(`retryModeDefault`).replace(`{mode}`,()=>label(defaults.mode))}),defaults.modes.map(value=>(0,react_jsx_runtime.jsx)(`option`,{value,children:label(value)},value))]}),hint===void 0?null:(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`advancedHint`],children:t(hint)}),branch===void 0?null:(0,react_jsx_runtime.jsx)(`div`,{className:ModelsSection_module_css_default[`retryBody`],children:fields(branch,branch,[])}),failure===void 0?null:(0,react_jsx_runtime.jsx)(`p`,{id:props.failureId,className:ModelsSection_module_css_default[`error`],children:failure.message})]})}function draftAt(schema,namespace,path){const subtree=schema.getPath(namespace.user,path);if(typeof subtree!==`object`||subtree===null||Array.isArray(subtree))return{};return structuredClone(subtree)}function isRecord(value){return typeof value===`object`&&value!==null&&!Array.isArray(value)}function pathOps(base,before,after){const previous=isRecord(before)?before:{};const ops=[];for(const[key,value]of Object.entries(after)){const prior=previous[key];if(JSON.stringify(prior)===JSON.stringify(value))continue;if(isRecord(value)&&(prior===void 0||isRecord(prior)))ops.push(...pathOps([...base,key],prior,value));else ops.push({op:`set`,path:[...base,key],value})}for(const key of Object.keys(previous))if(!(key in after))ops.push({op:`unset`,path:[...base,key]});return ops}function layoutOf(ns){if(ns===`llm-deepseek`)return`deepseek`;if(ns===`llm-pi-ai`)return`pi-ai`;return`unknown`}function refFor(schema,namespace,path,provider){const profile=schema.getPath(namespace.value,path);const named=typeof profile===`object`&&profile!==null?profile.apiKeyEnv:void 0;return typeof named===`string`&&named.length>0?named:deriveKeyRef(provider)}function ProviderEditor(props){const{namespace,schema,settingsPath,operations,t}=props;const[draft,setDraft]=(0,react.useState)(()=>{const loaded=draftAt(schema,namespace,settingsPath);const policy=loaded[`retryPolicy`];if(!isRecord(policy)||policy[`mode`]!==void 0)return loaded;const path=[...settingsPath,`retryPolicy`];const node=schema.nodeAtPath(schema.rehydrate(namespace.schema),path);if(node===void 0)return loaded;const{mode}=retryPolicyDefaults(schema,node,schema.getPath(namespace.base,path));return{...loaded,retryPolicy:{...policy,mode}}});const[keyDraft,setKeyDraft]=(0,react.useState)();const keyText=typeof keyDraft===`string`?keyDraft:``;const keyRemoval=typeof keyDraft===`object`?keyDraft:void 0;const[busy,setBusy]=(0,react.useState)(false);const[listBusy,setListBusy]=(0,react.useState)(false);const{onBusyChange,onClose}=props;(0,react.useEffect)(()=>{onBusyChange?.(busy||listBusy)},[busy,listBusy,onBusyChange]);const[failure,setFailure]=(0,react.useState)(void 0);const[customizedOpen,setCustomizedOpen]=(0,react.useState)(false);const[refused,setRefused]=(0,react.useState)({attempt:0,keyMissing:false});const card=useInvalidFocus(refused.attempt);const[committedOriginal,setCommittedOriginal]=(0,react.useState)(()=>schema.getPath(namespace.user,settingsPath));const[expectedRevision,setExpectedRevision]=(0,react.useState)(()=>namespace.revision);const root=(0,react.useMemo)(()=>schema.rehydrate(namespace.schema),[namespace.schema,schema]);const node=(0,react.useMemo)(()=>schema.nodeAtPath(root,settingsPath),[root,schema,settingsPath]);const fallback=schema.getPath(namespace.value,settingsPath);const disabled=props.readOnly||busy;const adapterNs=props.adapterNs??namespace.ns;const layout=layoutOf(adapterNs);const keyRef=refFor(schema,namespace,settingsPath,props.provider);const protocols=(0,react.useMemo)(()=>layout===`pi-ai`?protocolChoices(namespace,settingsPath,schema):[],[layout,namespace,settingsPath,schema]);const stringAt=(source,key)=>{const value=schema.getPath(source,[key]);return typeof value===`string`&&value.trim().length>0?value:void 0};const setField=(key,next)=>{const value=next===void 0||next.trim().length===0?void 0:next;setDraft(current=>value===void 0?schema.deletePath(current,[key]):schema.setPath(current,[key],value))};const clearsDerivedRef=keyRemoval!==void 0&&layout===`pi-ai`&&props.nativeAuth!==void 0&&stringAt(draft,`apiKeyEnv`)===deriveKeyRef(props.provider);const schemaReasoningLevels=(0,react.useMemo)(()=>layout===`pi-ai`?reasoningLevelChoices(namespace,settingsPath,schema):[],[layout,namespace,settingsPath,schema]);const probeApi=stringAt(draft,`api`)??stringAt(fallback,`api`);const reasoning=protocolReasoningLevels(probeApi,schemaReasoningLevels);const editsReasoning=reasoning.levels.length>0;const validateModels=value=>validateDeepSeekModels(value)??(editsReasoning?validateReasoningEfforts(value,reasoning.levelsOnly?reasoning.levels:void 0):void 0);const modelFailure=validateModels(schema.getPath(draft,[`models`])??(reasoning.levelsOnly?schema.getPath(fallback,[`models`]):void 0));const retryNode=(0,react.useMemo)(()=>layout===`unknown`?void 0:schema.nodeAtPath(root,[...settingsPath,`retryPolicy`]),[layout,root,schema,settingsPath]);const retryDefaults=retryNode===void 0?void 0:retryPolicyDefaults(schema,retryNode,schema.getPath(namespace.base,[...settingsPath,`retryPolicy`]));const retryFailure=retryNode===void 0||retryDefaults===void 0||props.credentialOnly===true?void 0:retryPolicyFailure(schema,retryNode,schema.getPath(draft,[`retryPolicy`]),retryDefaults,t);const keyFailure=apiKeyFailure(keyText);const keyValue=keyText.trim();const protocolNeedsKeyHere=layout===`pi-ai`&&protocolNeedsKey(probeApi)&&stringAt(draft,`apiKeyEnv`)===void 0&&stringAt(fallback,`apiKeyEnv`)===void 0;const protocolKeyMissing=protocolNeedsKeyHere&&keyValue.length===0;const shownKeyFailure=(props.credentialRequired===true&&keyText.length>0&&keyValue.length===0||protocolKeyMissing?`keyRequired`:void 0)??keyFailure;const keyRequirementQuiet=protocolKeyMissing&&!refused.keyMissing;const probeBaseURL=stringAt(draft,`baseURL`)??stringAt(fallback,`baseURL`);const probe={settingsNs:adapterNs,provider:props.provider,...probeBaseURL===void 0?{}:{baseURL:probeBaseURL},...probeApi===void 0?{}:{api:probeApi},...keyValue.length===0?{}:{apiKey:keyValue}};const applyOnce=async()=>{const ns=namespace.ns;const profileDraft=clearsDerivedRef?schema.deletePath(draft,[`apiKeyEnv`]):draft;const next=layout===`pi-ai`&&stringAt(profileDraft,`apiKeyEnv`)===void 0&&stringAt(schema.getPath(namespace.base,settingsPath),`apiKeyEnv`)===void 0&&keyValue.length>0?schema.setPath(profileDraft,[`apiKeyEnv`],keyRef):profileDraft;if(props.credentialOnly!==true){const failure=validateModels(schema.getPath(next,[`models`]));if(failure!==void 0)return{message:`${t(`model`)} ${String(failure.index+1)}: ${t(failure.key)}`}}if(props.credentialOnly!==true&&node!==void 0&&settingsPath.length===0){const sectionError=schema.validate(node,next);if(sectionError!==void 0)return{message:sectionError}}const materializesNativeProfile=layout===`pi-ai`&&fallback===void 0&&committedOriginal===void 0&&Object.keys(next).length===0;const ops=props.credentialOnly===true?[]:materializesNativeProfile?[{op:`set`,path:[...settingsPath],value:{}}]:pathOps(settingsPath,committedOriginal,next);if(keyRemoval!==void 0&&keyRemoval.removed!==true){const removed=await operations.removeCredential(keyRemoval.ref);if(removed!==void 0)return{message:removed};setKeyDraft({...keyRemoval,removed:true})}if(ops.length>0){const written=await operations.writeSettings(ns,ops,expectedRevision);if(written.kind===`conflict`)return{message:t(`conflict`)};if(written.kind!==`written`)return{message:written.message,refused:true};setCommittedOriginal(schema.getPath(written.view.user,settingsPath));setExpectedRevision(written.view.revision);setDraft(next)}if(keyValue.length>0){const stored=await operations.storeCredential(keyRef,keyValue);if(stored!==void 0)return{message:stored}}setKeyDraft(``)};const apply=async()=>{setBusy(true);setFailure(void 0);try{const failure=await applyOnce();if(failure!==void 0){setFailure(failure);return}onClose(true)}finally{setBusy(false)}};const onCancel=(0,react.useCallback)(()=>{onClose(false)},[onClose]);const endpointEnv=props.baseURLEnv??[];const namedRef=clearsDerivedRef?stringAt(schema.getPath(namespace.base,settingsPath),`apiKeyEnv`):stringAt(fallback,`apiKeyEnv`);const nativeAuth=namedRef===void 0?props.nativeAuth:void 0;const authRefs=namedRef===void 0?(nativeAuth?.env??[]).filter(ref=>!endpointEnv.includes(ref)):[namedRef];const visibleRefs=authRefs.filter(ref=>!ref.toLowerCase().includes(`oauth`));const keyHint=visibleRefs[0];const checkedRefs=authRefs.map(ref=>[ref,props.credentialChecks?.[ref]??(ref===namedRef?props.credential:void 0)]);const detected=checkedRefs.find(([,info])=>info?.configured===true);const detectedRef=detected?.[0];const detectedVisibleRef=detectedRef===void 0||!visibleRefs.includes(detectedRef)?void 0:detectedRef;const missingRefs=checkedRefs.length>0&&checkedRefs.every(([,info])=>info?.configured===false);const savedCredential=detected?.[1]?.source===`file`&&detectedVisibleRef!==void 0;const credentialHint=props.credentialRequired===true||keyText.length>0?void 0:keyRemoval!==void 0?keyRemoval.removed===true?t(`keyRemoveApplied`):void 0:keyHint===void 0||savedCredential?void 0:t(detectedRef===void 0?missingRefs?`keyFallbackMissing`:`keyFallbackUnchecked`:detectedVisibleRef===void 0?`keyFallbackDetectedHidden`:`keyFallbackDetected`).replace(`{hint}`,()=>detectedVisibleRef??keyHint);const keyHelp=visibleRefs.length===0?void 0:t(`keyHelp`).replace(`{env}`,()=>visibleRefs.join(` / `));const authHelp=keyHelp===void 0?null:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Tooltip,{label:keyHelp,side:`right`,delayMs:0,focusDelayMs:0,portal:true,openOnClick:true,children:(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`helpButton`],"aria-label":t(`authHelp`),children:`?`})});const keylessNativeAuth=nativeAuth?.env.length===0&&nativeAuth.oauth;const keyPlaceholder=keyHint===void 0||props.credentialRequired===true?t(`keyPlaceholder`):t(`keyPlaceholderFallback`).replace(`{hint}`,()=>keyHint);const changeKey=(0,react.useCallback)(event=>{setKeyDraft(event.target.value===``&&savedCredential?void 0:event.target.value);setFailure(void 0)},[savedCredential]);const changeRetry=(0,react.useCallback)(next=>{setDraft(current=>next===void 0?schema.deletePath(current,[`retryPolicy`]):schema.setPath(current,[`retryPolicy`],next))},[schema]);const submit=(0,react.useCallback)(()=>{if(props.credentialOnly!==true&&modelFailure!==void 0||retryFailure!==void 0||shownKeyFailure!==void 0){if(retryFailure!==void 0)setCustomizedOpen(true);setRefused({attempt:refused.attempt+1,keyMissing:protocolKeyMissing});return}props.onSubmitCredential?.();apply()},[apply,modelFailure,protocolKeyMissing,props.credentialOnly,props.onSubmitCredential,refused.attempt,retryFailure,shownKeyFailure]);if(node===void 0)return(0,react_jsx_runtime.jsxs)(`p`,{className:ModelsSection_module_css_default[`error`],children:[props.provider,`: `,props.t(`settingsPathUnresolvable`)]});const inheritedModels=()=>{return schema.getPath(namespace.base,[...settingsPath,`models`])??schema.nodeAtPath(root,[...settingsPath,`models`])?.meta.default};const curatedFields=family=>{const ownsIdentity=family===`pi-ai`&&props.declared===true;const customModels=schema.getPath(draft,[`models`]);const modelsOverridden=schema.hasPath(draft,[`models`]);const models=modelDrafts(modelsOverridden?customModels:inheritedModels());const defaultContextWindow=schema.getPath(fallback,[`defaultContextWindow`]);const defaultMaxTokens=schema.getPath(fallback,[`maxTokens`]);const defaultInput=schema.getPath(fallback,[`defaultInput`]);const baseURL=stringAt(fallback,`baseURL`)??props.defaultBaseURL;const endpointHint=family===`deepseek`?t(`deepSeekEndpointHint`):baseURL===void 0&&endpointEnv.length>0?t(`baseUrlEnvironment`).replace(`{env}`,()=>endpointEnv.join(`, `)):void 0;const catalogProps={models,overridden:modelsOverridden,t,disabled,attempt:refused.attempt,onChange:next=>{setDraft(current=>schema.setPath(current,[`models`],next))},onReset:()=>{setDraft(current=>schema.deletePath(current,[`models`]))}};return(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[!keylessNativeAuth&&(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsxs)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:[t(`keyInput`),authHelp]}),(0,react_jsx_runtime.jsx)(ApiKeyInput,{t,value:keyText,...keyRemoval===void 0&&savedCredential?{saved:{masked:detected[1].masked,...detected[1].writable?{clear:()=>{setKeyDraft({ref:detected[0]});setFailure(void 0)}}:{}}}:{},placeholder:keyPlaceholder,"aria-label":t(`keyInput`),invalid:shownKeyFailure!==void 0&&!keyRequirementQuiet,"aria-describedby":credentialHint===void 0?void 0:`${props.provider}-credential-hint`,required:props.credentialRequired===true||protocolNeedsKeyHere,autoFocus:props.autoFocusCredential===true,disabled:disabled||keyRemoval?.removed===true,onChange:changeKey}),credentialHint!==void 0&&(0,react_jsx_runtime.jsx)(`p`,{id:`${props.provider}-credential-hint`,className:ModelsSection_module_css_default[keyRemoval!==void 0||missingRefs?`notice`:detectedRef===void 0?`advancedHint`:`savedNotice`],children:credentialHint}),shownKeyFailure!==void 0&&(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[keyRequirementQuiet?`advancedHint`:`error`],children:t(shownKeyFailure)})]}),props.credentialOnly!==true&&(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[family===`deepseek`?(0,react_jsx_runtime.jsx)(DeepSeekModelsEditor,{...catalogProps,defaultContextWindow:typeof defaultContextWindow===`number`?defaultContextWindow:void 0,defaultMaxTokens:typeof defaultMaxTokens===`number`?defaultMaxTokens:void 0}):(0,react_jsx_runtime.jsx)(ModelListEditor,{...catalogProps,catalogProvider:props.declared===true?void 0:props.provider,reasoningLevels:reasoning.levels,reasoningLevelsOnly:reasoning.levelsOnly,defaultInput:Array.isArray(defaultInput)?defaultInput:void 0,probe,probeBlocked:keyRemoval!==void 0?`keyRemovePending`:shownKeyFailure,operations,onBusyChange:setListBusy}),(0,react_jsx_runtime.jsxs)(FoldSection,{title:t(`customized`),open:customizedOpen,onToggle:setCustomizedOpen,children:[ownsIdentity?(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:t(`customDisplayName`)}),(0,react_jsx_runtime.jsx)(`input`,{className:ModelsSection_module_css_default[`input`],type:`text`,value:stringAt(draft,`displayName`)??``,placeholder:stringAt(schema.getPath(namespace.base,settingsPath),`displayName`)??props.provider,"aria-label":t(`customDisplayName`),disabled,onChange:event=>{setField(`displayName`,event.target.value)}})]}):null,(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:t(`baseUrl`)}),(0,react_jsx_runtime.jsx)(`input`,{className:ModelsSection_module_css_default[`input`],type:`text`,value:stringAt(draft,`baseURL`)??``,placeholder:family===`deepseek`?t(`deepSeekBaseUrl`):baseURL===void 0?t(endpointEnv.length>0?`baseUrlConfigured`:`baseUrlDefault`):t(`baseUrlPlaceholder`).replace(`{url}`,()=>baseURL),"aria-describedby":endpointHint===void 0?void 0:`${props.provider}-endpoint-hint`,"aria-label":t(`baseUrl`),disabled,onChange:event=>{setField(`baseURL`,event.target.value===``?void 0:event.target.value)}}),endpointHint===void 0?null:(0,react_jsx_runtime.jsx)(`span`,{id:`${props.provider}-endpoint-hint`,className:ModelsSection_module_css_default[`advancedHint`],children:endpointHint})]}),ownsIdentity?(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:t(`customApi`)}),(0,react_jsx_runtime.jsxs)(`select`,{className:`${ModelsSection_module_css_default[`input`]} ${ModelsSection_module_css_default[`selectInput`]}`,value:probeApi??``,"aria-label":t(`customApi`),disabled,onChange:event=>{setField(`api`,event.target.value)},children:[probeApi===void 0?(0,react_jsx_runtime.jsx)(`option`,{value:``,children:t(`customApiUnset`)}):null,protocols.map(choice=>(0,react_jsx_runtime.jsx)(`option`,{value:choice,children:protocolLabel(t,choice)},choice))]})]}):null,retryDefaults===void 0?null:(0,react_jsx_runtime.jsx)(RetryPolicyEditor,{policy:schema.getPath(draft,[`retryPolicy`]),defaults:retryDefaults,failure:retryFailure,failureId:`${props.provider}-retry-failure`,t,disabled,onChange:changeRetry})]})]})]})};return(0,react_jsx_runtime.jsxs)(`div`,{ref:card,className:props.credentialOnly===true?ModelsSection_module_css_default[`addBlock`]:ModelsSection_module_css_default[`editor`],"data-footer-note":failure!==void 0||void 0,children:[props.hideTitle===true?null:(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`editorHeader`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`editorTitle`],children:props.displayName}),props.provider!==props.displayName?(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`editorRoute`],children:props.provider}):null]}),layout===`unknown`?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`advancedHint`],children:`${t(`advancedHint`)} (${namespace.ns})`}):curatedFields(layout),(0,react_jsx_runtime.jsxs)(EditorFooter,{t,busy,sticky:props.credentialOnly!==true,submitDisabled:disabled||layout===`unknown`||props.credentialRequired===true&&keyValue.length===0,submitLabelKey:props.submitLabelKey??`apply`,submitBusyLabelKey:props.submitBusyLabelKey??`applying`,cancelLabelKey:keyRemoval?.removed===true?`close`:props.cancelLabelKey??`cancel`,onCancel,onSubmit:submit,children:[failure===void 0?null:(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:failure.message}),failure?.refused===true?(0,react_jsx_runtime.jsx)(ModelsGuideLink,{t}):null]})]})}function emptyLayer(layer){return typeof layer!==`object`||layer===null||Object.keys(layer).length===0}function renderProviderEditor({target,row,...props}){return(0,react_jsx_runtime.jsx)(ProviderEditor,{provider:target.provider,displayName:target.displayName,settingsPath:target.settingsPath,adapterNs:row.adapterNs,...target.declared===true?{declared:true}:{},...target.defaultBaseURL===void 0?{}:{defaultBaseURL:target.defaultBaseURL},...target.baseURLEnv===void 0?{}:{baseURLEnv:target.baseURLEnv},...target.nativeAuth===void 0?{}:{nativeAuth:target.nativeAuth},...row.credential===void 0?{}:{credential:row.credential},...row.credentialChecks===void 0?{}:{credentialChecks:row.credentialChecks},...props},[target.settingsNs,...target.settingsPath].join(`
`))}function DraftProviderEditor({draft,credentialChecks,schema,operations,t,readOnly,onClose,onBusyChange}){const close=(0,react.useCallback)(changed=>{onClose(changed,draft.target)},[draft.target,onClose]);return(0,react_jsx_runtime.jsx)(ProviderEditor,{provider:draft.target.provider,displayName:draft.target.displayName,hideTitle:true,namespace:draft.namespace,schema,settingsPath:draft.target.settingsPath,operations,...draft.target.defaultBaseURL===void 0?{}:{defaultBaseURL:draft.target.defaultBaseURL},...draft.target.baseURLEnv===void 0?{}:{baseURLEnv:draft.target.baseURLEnv},...draft.target.nativeAuth===void 0?{}:{nativeAuth:draft.target.nativeAuth},...credentialChecks===void 0?{}:{credentialChecks},t,readOnly,onClose:close,onBusyChange})}async function removeProviderProfile(operations,controller,target){if(target.credentialRef!==void 0){const credential=await operations.removeCredential(target.credentialRef);if(credential!==void 0)return credential}const written=await operations.writeSettings(target.settingsNs,[{op:`unset`,path:[...target.settingsPath]}],void 0);if(written.kind!==`written`)return written.message;await controller.load()}function needsSetup(row,anyUsable){if(anyUsable||row.entry.provider===`deepseek-account`)return false;if(row.entry.settingsPath.length>0||row.adapterNs!==row.entry.settingsNs)return false;return row.credential?.configured!==true}function keyConfiguredOf(row){return row.apiKeyEnv!==void 0?row.credential?.configured===true:row.derivedCredential?.configured===true}function targetOf(row){const managedRef=deriveKeyRef(row.entry.provider);const credentialRef=row.apiKeyEnv===managedRef&&row.credential?.configured===true&&row.credential.writable?managedRef:void 0;return{provider:row.entry.provider,displayName:row.entry.displayName,settingsNs:row.entry.settingsNs,settingsPath:row.entry.settingsPath,...credentialRef===void 0?{}:{credentialRef},...row.entry.declared===true?{declared:true}:{},...row.entry.defaultBaseURL===void 0?{}:{defaultBaseURL:row.entry.defaultBaseURL},...row.entry.baseURLEnv===void 0?{}:{baseURLEnv:row.entry.baseURLEnv},...row.entry.nativeAuth===void 0?{}:{nativeAuth:row.entry.nativeAuth}}}function providerTargetLabel(target){return target.provider===target.displayName?target.provider:`${target.displayName} (${target.provider})`}function providerCopy(template,target){return template.replace(`{provider}`,()=>providerTargetLabel(target))}function ModelsSection(props){const{controller,useSnapshot,operations,schema,t,renderSlot}=props;if(controller===void 0||useSnapshot===void 0||operations===void 0||schema===void 0||t===void 0)return null;return(0,react_jsx_runtime.jsx)(Loaded,{injected:{controller,useSnapshot,operations,schema,t},renderSlot})}function Loaded({injected,renderSlot}){const{controller,operations,schema,t}=injected;const snapshot=injected.useSnapshot(value=>value);const state={...snapshot,rows:snapshot.rows.map(row=>row.entry.provider===`deepseek-account`?{...row,entry:{...row.entry,displayName:t(`deepSeekAccount`)}}:row)};const[hasReadySnapshot,setHasReadySnapshot]=(0,react.useState)(state.status===`ready`);if(state.status===`ready`&&!hasReadySnapshot)setHasReadySnapshot(true);if(state.status===`error`&&hasReadySnapshot)setHasReadySnapshot(false);const[editing,setEditing]=(0,react.useState)(void 0);const[addOpen,setAddOpen]=(0,react.useState)(false);const[addMode,setAddMode]=(0,react.useState)(`catalog`);const[visited,setVisited]=(0,react.useState)(()=>new Set);const[catalogBusy,setCatalogBusy]=(0,react.useState)(false);const[customBusy,setCustomBusy]=(0,react.useState)(false);const addId=(0,react.useId)();const[deleteTarget,setDeleteTarget]=(0,react.useState)(void 0);const[deleting,setDeleting]=(0,react.useState)(false);const[deleteFailure,setDeleteFailure]=(0,react.useState)(void 0);const[savedTarget,setSavedTarget]=(0,react.useState)(void 0);const[dismissedSetup,setDismissedSetup]=(0,react.useState)(()=>new Set);const announceSaved=(0,react.useCallback)(target=>{controller.load().then(()=>{setSavedTarget(target)})},[controller]);const closeAdd=(0,react.useCallback)(()=>{setEditing(void 0);setAddOpen(false);setCatalogBusy(false);setCustomBusy(false)},[]);const closeEditor=(0,react.useCallback)((changed,target)=>{closeAdd();if(changed)announceSaved(target)},[announceSaved,closeAdd]);const closeCustomAdd=(0,react.useCallback)(changed=>{closeAdd();if(changed)controller.load()},[closeAdd,controller]);const changeAddMode=(0,react.useCallback)(next=>{setAddMode(next);setVisited(previous=>new Set([...previous,next]))},[]);const closeSetup=(changed,target)=>{setDismissedSetup(previous=>new Set([...previous,target.provider]));if(changed)announceSaved(target)};const closeDelete=(0,react.useCallback)(()=>{if(deleting)return;setDeleteTarget(void 0);setDeleteFailure(void 0)},[deleting]);const confirmDelete=(0,react.useCallback)(()=>{if(deleteTarget===void 0||deleting)return;setDeleting(true);setDeleteFailure(void 0);removeProviderProfile(operations,controller,deleteTarget).then(failure=>{if(failure!==void 0){setDeleteFailure(failure);return}setDeleteTarget(void 0)}).finally(()=>{setDeleting(false)})},[controller,deleteTarget,deleting,operations]);const savedRow=savedTarget===void 0?void 0:state.rows.find(row=>row.entry.provider===savedTarget.provider);const savedIdentity=savedRow===void 0?savedTarget:{provider:savedRow.entry.provider,displayName:savedRow.entry.displayName};const anyUsable=state.rows.some(providerUsable);const configured=state.rows.filter(row=>row.configured);const configurable=state.rows.filter(row=>state.namespaces.has(row.entry.settingsNs));const addable=state.rows.flatMap(row=>{const namespace=state.namespaces.get(row.entry.settingsNs);return namespace===void 0||row.configured?[]:[{row,namespace}]});const piAi=state.namespaces.get(PI_AI_ADAPTER_NS);const protocols=protocolChoices(piAi,PI_AI_PROFILE_PATH,schema);const reasoningLevels=reasoningLevelChoices(piAi,PI_AI_PROFILE_PATH,schema);const catalogOffered=configurable.length>0;const catalogEnabled=addable.length>0;const customOffered=piAi!==void 0;const customEnabled=protocols.length>0;const bothOffered=catalogOffered&&customOffered;const mode=bothOffered?addMode:customOffered?`custom`:`catalog`;const mounted=candidate=>mode===candidate||visited.has(candidate);const switchLocked=catalogBusy||customBusy;const draft=(()=>{if(!addOpen||!catalogOffered)return void 0;const kept=editing===void 0?void 0:state.namespaces.get(editing.settingsNs);if(editing!==void 0&&kept!==void 0)return{target:editing,namespace:kept};const first=addable[0];return first===void 0?void 0:{target:targetOf(first.row),namespace:first.namespace}})();const addRow=draft===void 0?void 0:state.rows.find(row=>row.entry.provider===draft.target.provider);if(state.status===`idle`)controller.load();if(state.status===`error`){const errorText=state.error??``;return(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`section`],children:[(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:`${t(`loadFailed`)}: ${errorText}`}),(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`secondaryButton`],onClick:()=>{controller.load()},children:t(`retry`)})]})}if(!hasReadySnapshot&&state.status!==`ready`)return(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`section`],children:[(0,react_jsx_runtime.jsx)(`h2`,{className:ModelsSection_module_css_default[`title`],children:t(`title`)}),(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`intro`],children:t(`intro`)})]});return(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`section`],children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`sectionHeader`],children:[(0,react_jsx_runtime.jsx)(`h2`,{className:ModelsSection_module_css_default[`title`],children:t(`title`)}),(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`intro`],children:t(`intro`)})]}),!state.writable&&state.status===`ready`?(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`notice`],children:t(`readOnly`)}):null,savedIdentity===void 0?null:(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`savedNotice`],role:`status`,"aria-live":`polite`,children:providerCopy(t(`savedProvider`),savedIdentity)}),(0,react_jsx_runtime.jsx)(`ul`,{className:ModelsSection_module_css_default[`rows`],children:configured.map(row=>{const target=targetOf(row);const namespace=state.namespaces.get(target.settingsNs);if(namespace===void 0)return null;const error=row.entry.error===void 0?null:(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`failure`],children:[(0,react_jsx_runtime.jsx)(`p`,{role:`alert`,className:ModelsSection_module_css_default[`error`],children:row.entry.error}),(0,react_jsx_runtime.jsx)(ModelsGuideLink,{t})]});if(needsSetup(row,anyUsable)&&!dismissedSetup.has(row.entry.provider))return(0,react_jsx_runtime.jsxs)(`li`,{className:ModelsSection_module_css_default[`setupCard`],children:[error,renderSlot(`settings.models.provider-card`,{provider:row.entry,configured:row.configured,keyConfigured:keyConfiguredOf(row)},{entryKey:row.adapterNs}),renderProviderEditor({target,row,namespace,schema,operations,t,readOnly:!state.writable,onClose:changed=>{closeSetup(changed,target)}})]},row.entry.provider);const open=!addOpen&&editing?.provider===row.entry.provider;const credentialConfigured=row.credential?.configured===true;const credentialMissing=!credentialConfigured&&row.apiKeyEnv!==void 0&&row.credential?.configured===false;return(0,react_jsx_runtime.jsxs)(`li`,{className:`${ModelsSection_module_css_default[`rowCard`]} ${open?ModelsSection_module_css_default[`rowCardOpen`]:``}`,children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`rowHead`],children:[(0,react_jsx_runtime.jsxs)(`span`,{className:ModelsSection_module_css_default[`rowIdentity`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`rowName`],children:row.entry.displayName}),open&&row.entry.provider!==row.entry.displayName?(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`editorRoute`],children:row.entry.provider}):null,row.entry.declared===true?(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`rowTag`],children:t(`customTag`)}):null,row.entry.provider===`deepseek-account`?(0,react_jsx_runtime.jsxs)(`span`,{className:ModelsSection_module_css_default[`accountStatus`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:`${ModelsSection_module_css_default[`credentialDot`]} ${ModelsSection_module_css_default[`credentialDotConfigured`]}`,"aria-hidden":`true`}),t(`accountSignedIn`)]}):null,credentialConfigured?(0,react_jsx_runtime.jsx)(`span`,{className:`${ModelsSection_module_css_default[`credentialDot`]} ${ModelsSection_module_css_default[`credentialDotConfigured`]}`,role:`img`,"aria-label":t(`credentialConfigured`),title:t(`credentialConfigured`)}):credentialMissing?(0,react_jsx_runtime.jsxs)(`span`,{className:ModelsSection_module_css_default[`credentialMissing`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:`${ModelsSection_module_css_default[`credentialDot`]} ${ModelsSection_module_css_default[`credentialDotMissing`]}`,"aria-hidden":`true`}),t(`credentialMissing`)]}):null]}),(0,react_jsx_runtime.jsxs)(`span`,{className:ModelsSection_module_css_default[`rowActions`],children:[row.entry.provider===`deepseek-account`||open?null:(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`secondaryButton`],"aria-label":providerCopy(t(`editProvider`),target),disabled:state.status!==`ready`,onClick:()=>{if(controller.store.getSnapshot().status!==`ready`)return;setSavedTarget(void 0);setAddOpen(false);setEditing(target)},children:t(`edit`)}),row.removable?(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:ModelsSection_module_css_default[`dangerButton`],"aria-label":providerCopy(t(`removeProvider`),target),disabled:!state.writable||state.status!==`ready`,onClick:()=>{if(controller.store.getSnapshot().status!==`ready`)return;setSavedTarget(void 0);setDeleteFailure(void 0);setDeleteTarget(target)},children:t(`remove`)}):null]})]}),error,renderSlot(`settings.models.provider-card`,{provider:row.entry,configured:row.configured,keyConfigured:keyConfiguredOf(row)},{entryKey:row.adapterNs}),open?renderProviderEditor({target,row,namespace:row.adapterNs!==namespace.ns&&emptyLayer(namespace.user)?{...namespace,base:namespace.value}:namespace,schema,operations,t,hideTitle:true,readOnly:!state.writable,onClose:changed=>{closeEditor(changed,target)}}):null]},row.entry.provider)})}),(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`addBlock`],children:[addOpen&&(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`addCard`],children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`addModes`],children:[bothOffered&&(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.SegmentedControl,{id:addId,label:t(`addMode`),value:mode,disabled:switchLocked,options:[{value:`catalog`,label:t(`addCatalog`),disabled:!catalogEnabled,...catalogEnabled?{}:{title:t(`addCatalogExhausted`)}},{value:`custom`,label:t(`addCustom`),disabled:!customEnabled,...customEnabled?{}:{title:t(`addCustomUnavailable`)}}],onChange:changeAddMode}),!bothOffered&&(0,react_jsx_runtime.jsx)(`div`,{className:ModelsSection_module_css_default[`editorHeader`],children:(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`editorTitle`],children:t(mode===`catalog`?`addCatalog`:`addCustom`)})}),(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`advancedHint`],children:t(mode===`catalog`?`addCatalogHint`:`addCustomHint`)})]}),mounted(`catalog`)&&draft!==void 0&&(0,react_jsx_runtime.jsxs)(`div`,{id:`${addId}-catalog-panel`,...bothOffered?{role:`tabpanel`,"aria-labelledby":`${addId}-catalog`}:{},hidden:mode!==`catalog`,className:ModelsSection_module_css_default[`addPanel`],children:[(0,react_jsx_runtime.jsxs)(`div`,{className:ModelsSection_module_css_default[`field`],children:[(0,react_jsx_runtime.jsx)(`span`,{className:ModelsSection_module_css_default[`fieldLabel`],children:t(`provider`)}),(0,react_jsx_runtime.jsx)(`select`,{className:`${ModelsSection_module_css_default[`input`]} ${ModelsSection_module_css_default[`selectInput`]}`,value:draft.target.provider,"aria-label":t(`provider`),disabled:catalogBusy,onChange:event=>{const picked=addable.find(candidate=>candidate.row.entry.provider===event.target.value);if(picked===void 0)return;setEditing(targetOf(picked.row))},children:addable.map(({row})=>(0,react_jsx_runtime.jsx)(`option`,{value:row.entry.provider,children:row.entry.displayName},row.entry.provider))})]}),addRow===void 0?null:renderSlot(`settings.models.provider-card`,{provider:addRow.entry,configured:addRow.configured,keyConfigured:keyConfiguredOf(addRow)},{entryKey:addRow.adapterNs}),(0,react_jsx_runtime.jsx)(DraftProviderEditor,{draft,credentialChecks:addRow?.credentialChecks,schema,operations,t,readOnly:!state.writable,onClose:closeEditor,onBusyChange:setCatalogBusy},draft.target.provider)]}),mounted(`custom`)&&piAi!==void 0&&(0,react_jsx_runtime.jsx)(`div`,{id:`${addId}-custom-panel`,...bothOffered?{role:`tabpanel`,"aria-labelledby":`${addId}-custom`}:{},hidden:mode!==`custom`,className:ModelsSection_module_css_default[`addPanel`],children:(0,react_jsx_runtime.jsx)(CustomProviderCard,{taken:state.rows.map(row=>row.entry.provider),protocols,reasoningLevels,revision:piAi.revision,operations,t,readOnly:!state.writable,onClose:closeCustomAdd,onBusyChange:setCustomBusy})})]}),!addOpen&&(catalogOffered||customOffered)&&(0,react_jsx_runtime.jsx)(`div`,{className:ModelsSection_module_css_default[`addActions`],children:(0,react_jsx_runtime.jsxs)(`button`,{type:`button`,className:ModelsSection_module_css_default[`addButton`],disabled:!state.writable||state.status!==`ready`||!catalogEnabled&&!customEnabled,onClick:()=>{if(controller.store.getSnapshot().status!==`ready`)return;const first=addable[0];const initial=catalogEnabled?`catalog`:`custom`;setSavedTarget(void 0);setEditing(first===void 0?void 0:targetOf(first.row));setAddMode(initial);setVisited(new Set([initial]));setAddOpen(true)},children:[(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.IconPlusOutlineRegular,{size:14}),t(`add`)]})})]}),renderSlot(`settings.models.footer`,{}),(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Modal,{open:deleteTarget!==void 0,onClose:closeDelete,title:deleteTarget===void 0?``:providerCopy(t(`deleteTitle`),deleteTarget),closeLabel:t(`close`),description:deleteTarget===void 0?``:providerCopy(deleteTarget.credentialRef===void 0?t(`deleteDescription`):t(`deleteDescriptionWithCredential`),deleteTarget),className:ModelsSection_module_css_default[`deleteDialog`],footer:(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button,{variant:`outline`,"data-modal-autofocus":true,disabled:deleting,onClick:closeDelete,children:t(`cancel`)}),(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button,{variant:`outline`,className:ModelsSection_module_css_default[`deleteConfirm`],disabled:deleting,onClick:confirmDelete,children:deleteTarget===void 0?``:providerCopy(deleting?t(`deleting`):t(`deleteConfirm`),deleteTarget)})]}),children:deleteFailure===void 0?null:(0,react_jsx_runtime.jsx)(`p`,{className:ModelsSection_module_css_default[`error`],children:deleteFailure})})]})}var OnboardingModal_module_css_default={"body":`JghH2q_body`,"content":`JghH2q_content`,"dialog":`JghH2q_dialog`,"title":`JghH2q_title`};const ignoreImplicitDismiss=()=>{};function OnboardingModal({title,focusTitle=false,children}){const titleRef=(0,react.useRef)(null);(0,react.useEffect)(()=>{const appRoot=document.getElementById(`root`);if(appRoot===null)return;const previous=appRoot.inert;appRoot.inert=true;return()=>{appRoot.inert=previous}},[]);(0,react.useEffect)(()=>{if(focusTitle)titleRef.current?.focus()},[focusTitle]);return(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Modal,{open:true,title,onClose:ignoreImplicitDismiss,headless:true,className:OnboardingModal_module_css_default.dialog,children:(0,react_jsx_runtime.jsxs)(`div`,{className:OnboardingModal_module_css_default.content,children:[(0,react_jsx_runtime.jsx)(`h2`,{ref:titleRef,className:OnboardingModal_module_css_default.title,tabIndex:focusTitle?-1:void 0,children:title}),(0,react_jsx_runtime.jsx)(`div`,{className:OnboardingModal_module_css_default.body,children})]})})}var DeepSeekOnboardingDialog_module_css_default={"description":`swTZwa_description`,"editor":`swTZwa_editor`};function assertNever$1(_value){throw new Error(`unexpected DeepSeek onboarding state`)}function DeepSeekOnboardingDialog(props){const{complete,controller,useModels,useAutomatic,operations,schema,t,renderSlot,track,explicit=false}=props;const[apiKey,setApiKey]=(0,react.useState)(explicit);const[automatic]=(0,react.useState)(useAutomatic(value=>value));const state=useModels(snapshot=>snapshot);const readiness=onboardingReadiness(state);(0,react.useEffect)(()=>{if((automatic||explicit)&&state.status===`idle`)controller.load()},[controller,state.status,automatic,explicit]);(0,react.useEffect)(()=>{if(!automatic&&!explicit||readiness.kind===`adapter-absent`||!explicit&&readiness.kind===`provider-ready`||readiness.kind===`unavailable`)complete()},[complete,readiness.kind,explicit,automatic]);const finishCredential=(0,react.useCallback)(changed=>{if(!changed){complete();return}controller.load()},[complete,controller]);const onSubmitCredential=(0,react.useCallback)(()=>{track?.(`api_key_save_click`,{})},[track]);if(!automatic&&!explicit)return null;switch(readiness.kind){case`loading`:case`adapter-absent`:case`unavailable`:return null;case`provider-ready`:if(!explicit)return null;break;case`credential-missing`:break;default:return assertNever$1(readiness)}const row=state.rows.find(candidate=>candidate.entry.provider===`deepseek-official`&&candidate.entry.settingsNs===`llm-deepseek`&&candidate.entry.settingsPath.length===0);const namespace=state.namespaces.get(`llm-deepseek`);if(row===void 0||namespace===void 0)return null;const editor=(0,react_jsx_runtime.jsxs)(OnboardingModal,{title:t(`onboardingTitle`),children:[(0,react_jsx_runtime.jsx)(`p`,{className:DeepSeekOnboardingDialog_module_css_default.description,children:t(`onboardingDescription`)}),(0,react_jsx_runtime.jsx)(`div`,{className:DeepSeekOnboardingDialog_module_css_default.editor,children:(0,react_jsx_runtime.jsx)(ProviderEditor,{provider:row.entry.provider,displayName:row.entry.displayName,namespace,schema,settingsPath:row.entry.settingsPath,operations,t,readOnly:false,hideTitle:true,credentialOnly:true,onSubmitCredential,credentialRequired:true,autoFocusCredential:true,cancelLabelKey:`onboardingLater`,submitLabelKey:`onboardingSave`,submitBusyLabelKey:`onboardingSaving`,onClose:finishCredential})})]});return apiKey?editor:renderSlot(`settings.models.sign-in`,{complete,useApiKey:()=>{setApiKey(true)}},{fallback:editor})}var WelcomeNotice_module_css_default={"actions":`QTR6sG_actions`,"copy":`QTR6sG_copy`,"error":`QTR6sG_error`,"primary":`QTR6sG_primary`};function WelcomeNotice(props){const{complete,controller,useWelcome,t}=props;const state=useWelcome(snapshot=>snapshot);const finished=(0,react.useRef)(false);const finish=(0,react.useCallback)(()=>{if(finished.current)return;finished.current=true;complete()},[complete]);(0,react.useEffect)(()=>{if(state.status===`idle`)controller.load()},[controller,state.status]);(0,react.useEffect)(()=>{if(state.acknowledged)finish()},[finish,state.acknowledged]);const acknowledge=(0,react.useCallback)(async()=>{if(await controller.acknowledge())finish()},[controller,finish]);const onAcknowledge=(0,react.useCallback)(()=>{acknowledge()},[acknowledge]);if(state.status===`idle`||state.status===`loading`||state.acknowledged)return null;const paragraphs=t(`welcomeBody`).split(`

`);return(0,react_jsx_runtime.jsxs)(OnboardingModal,{title:t(`welcomeTitle`),focusTitle:true,children:[(0,react_jsx_runtime.jsx)(`div`,{className:WelcomeNotice_module_css_default.copy,children:paragraphs.map(paragraph=>(0,react_jsx_runtime.jsx)(`p`,{children:paragraph},paragraph))}),state.error===null?null:(0,react_jsx_runtime.jsx)(`p`,{className:WelcomeNotice_module_css_default.error,role:`alert`,children:t(`welcomeError`)}),(0,react_jsx_runtime.jsx)(`div`,{className:WelcomeNotice_module_css_default.actions,children:(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button,{variant:`primary`,className:WelcomeNotice_module_css_default.primary,disabled:state.status===`saving`,onClick:onAcknowledge,children:t(`welcomeContinue`)})})]})}const WELCOME_NOTICE_SETTINGS_NAMESPACE=`ui-settings-general`;const WELCOME_NOTICE_ACK_FIELD=`welcomeNoticeVersion`;const WELCOME_NOTICE_VERSION=`2026-09-28.1`;function assertNever(_value){throw new Error(`unexpected welcome settings status`)}var WelcomeNoticeStore=class{scope;store=(0,_deepseek_ai_dsh_client_store.createSnapshotStore)({status:`idle`,acknowledged:false,error:null});saving=false;following;constructor(scope){this.scope=scope}load(){this.following??=this.scope.subscribe(()=>{this.derive()});this.derive();return Promise.resolve()}async acknowledge(){this.saving=true;this.store.update(state=>{state.status=`saving`;state.error=null});try{await this.scope.set(WELCOME_NOTICE_ACK_FIELD,WELCOME_NOTICE_VERSION)}finally{this.saving=false}this.derive();const{acknowledged}=this.store.getSnapshot();if(!acknowledged)this.store.update(state=>{state.status=`error`;state.error=`the acknowledgement did not persist`});return acknowledged}dispose(){this.following?.();this.following=void 0}derive(){if(this.saving)return;const scope=this.scope.getSnapshot();switch(scope.status){case`loading`:this.store.update(state=>{state.status=`loading`;state.error=null});return;case`unavailable`:this.store.update(state=>{state.status=`error`;state.acknowledged=false;state.error=`welcome acknowledgement settings are unavailable`});return;case`ready`:{const acknowledged=scope.value?.[WELCOME_NOTICE_ACK_FIELD]===WELCOME_NOTICE_VERSION;this.store.update(state=>{state.status=`ready`;state.acknowledged=acknowledged;state.error=null});return}default:return assertNever(scope.status)}}};function createModelsOperations(ctx){return{storeCredential:async(ref,value)=>{const response=await ctx.remote.credentials.set(ref,value);return response.ok?void 0:response.error.message},removeCredential:async ref=>{const response=await ctx.remote.credentials.unset(ref);return response.ok?void 0:response.error.message},writeSettings:async(ns,ops,expectedRevision)=>{const response=await ctx.remote.settings.mutate(ns,ops,expectedRevision);if(response.ok)return{kind:`written`,view:response.value};const{code,message}=response.error;return code===`settings/conflict`?{kind:`conflict`,message}:{kind:`refused`,message}},discoverModels:async(settingsNs,request)=>{const response=await ctx.remote.llm.discoverModels(settingsNs,request);return response.ok?{kind:`found`,models:response.value}:{kind:`refused`,message:response.error.message}}}}function createSettingsSchemaOperations(service){return{rehydrate:serialized=>service.rehydrate(serialized),validate:(schema,draft)=>service.validate(schema,draft),nodeAtPath:(root,path)=>service.nodeAtPath(root,path),getPath:(value,path)=>service.getPath(value,path),hasPath:(value,path)=>service.hasPath(value,path),setPath:(root,path,value)=>service.setPath(root,path,value),deletePath:(root,path)=>service.deletePath(root,path)}}const en={nav:`Models`,deepSeekAccount:`DeepSeek Account`,title:`Models`,intro:`Enter your API keys to use models from the following providers.`,edit:`Edit`,editProvider:`Edit {provider}`,remove:`Delete`,removeProvider:`Delete {provider}`,deleteTitle:`Delete {provider}?`,deleteDescription:`Deleting {provider} removes its configuration. Any credential it uses is managed elsewhere and will be kept.`,deleteDescriptionWithCredential:`Deleting {provider} removes its configuration and stored API key.`,deleteConfirm:`Delete {provider}`,deleting:`Deleting {provider}…`,add:`Add model provider`,addMode:`How to add`,addCatalog:`Third-party model provider`,addCustom:`Custom model API`,addCatalogHint:`Pick OpenAI, Anthropic, Kimi, or another provider from the built-in catalog and enter its API key.`,addCustomHint:`Connect a relay, a self-hosted server, or any other OpenAI-, Anthropic-, or Gemini-compatible endpoint by its base URL, protocol, and models.`,addCatalogExhausted:`Every catalog provider is already configured.`,addCustomUnavailable:`No API protocol is available to declare.`,provider:`Provider`,close:`Close`,cancel:`Cancel`,apply:`Apply`,applying:`Applying…`,savedProvider:`Saved {provider}.`,credentialConfigured:`API key configured`,credentialMissing:`API key missing`,accountSignedIn:`Signed in`,readOnly:`The settings document is read-only in this deployment.`,loadFailed:`Loading the provider directory failed`,conflict:`Someone else changed these settings while this card was open. Close it and reopen to edit the current values.`,modelsGuide:`Model configuration guide`,modelsGuideUrl:`https://deepseek-harness.github.io/deepseek-harness/en/guide/providers`,retry:`Retry`,keyInput:`API key`,keyReveal:`Show secret`,keyHide:`Hide secret`,keyPlaceholder:`Enter your API key`,keyReplacementPlaceholder:`Enter a new API key`,keyReplace:`Replace API key`,keyClear:`Clear API key`,keyPlaceholderFallback:`Leave blank to use env as auth ({hint})`,keyRemovePending:`Apply to clear the saved API key and use environment authentication.`,keyRemoveApplied:`Key cleared. Apply again to finish settings; this deletion cannot be undone.`,keyFallbackMissing:`Env var not detected. Enter an API key, or configure {hint} in your env.`,keyFallbackDetected:`Env var detected. ({hint})`,keyFallbackDetectedHidden:`Env var detected.`,keyFallbackUnchecked:`Environment credential status has not been confirmed.`,keyHelp:`Saved credentials are used first. Environment fallbacks shown here, in order: {env}. Sources are launch environment, $cwd/.env, then $DSH_HOME/.env.`,authHelp:`Authentication details`,customized:`Advanced settings`,baseUrl:`Base URL`,baseUrlDefault:`No default endpoint`,baseUrlEnvironment:`Provider endpoint configuration: {env}`,baseUrlConfigured:`Provider-configured endpoint`,baseUrlPlaceholder:`{url}`,deepSeekBaseUrl:`https://api.deepseek.com/anthropic (Default to use DEEPSEEK_BASE_URL)`,deepSeekEndpointHint:`Use an API endpoint compatible with Anthropic Messages.`,retryPolicy:`Retry policy`,retryModeDefault:`Default ({mode})`,retryModeNormal:`Transient errors`,retryModeAlways:`All errors`,retryAlwaysHint:`Failed requests retry until they succeed or the turn is stopped.`,retryMaxRetries:`Max retries`,retryCodes:`Error codes`,retryCodeEmptyResponse:`Empty response`,retryCodeInvalidToolArguments:`Invalid tool arguments`,retryCodeRateLimit:`Rate limited`,retryCodeServer:`Server error`,retryCodeTimeout:`Timeout`,retryCodeTransport:`Network error`,retryCodeStreamClosed:`Stream closed early`,retryCodeMalformedResponse:`Malformed response`,retryCodeQuota:`Quota exceeded`,retryCodeCustom:`Custom error code`,retryCodeAdd:`Add`,retryInitialDelay:`Initial delay (ms)`,retryMaxDelay:`Max delay (ms)`,retryJitter:`Jitter ratio`,retryBackoff:`Backoff`,retryValueNumber:`Enter a number.`,retryValueInteger:`Enter a whole number.`,retryValuePositive:`Must be greater than 0.`,retryValueMin:`Must be at least {min}.`,retryValueMax:`Must be at most {max}.`,retryCodesInvalid:`Error codes must be non-empty text.`,retryCodesDuplicate:`Each error code may appear once.`,retryDelayOrder:`Initial delay cannot exceed max delay.`,models:`Models`,modelsInherited:`Using every model in the built-in catalog. After you pick or add models, only the listed ones are offered.`,modelsCustomized:`Customized`,resetModels:`Restore defaults`,model:`Model`,modelId:`Model ID`,modelName:`Display name`,modelNamePlaceholder:`Uses the model ID when empty`,contextWindow:`Context window`,contextWindowPlaceholder:`Uses the provider default`,maxTokens:`Max output tokens`,maxTokensPlaceholder:`Uses the provider default`,modelAdvanced:`Model options`,modelInputTypes:`Input types`,modelInputText:`Text`,modelInputImage:`Image`,modelReasoning:`Reasoning levels`,modelReasoningLevel:`Level`,modelReasoningValue:`API value`,modelReasoningHelp:`About reasoning levels`,modelReasoningHelpText:`The API value is sent in the request's reasoning-effort field, such as OpenAI's reasoning_effort. It defaults to the level name; where the model provider's API documentation specifies a different value, follow it. Add Off only for a model that can turn reasoning off; it needs no value, and a value already written in the configuration is kept and sent.`,modelReasoningNeedsLevel:`Add at least one level besides Off, or turn reasoning levels off.`,modelReasoningValueRequired:`Every level besides Off needs an API value, and no value can be empty.`,modelReasoningLevelsOnly:`This API protocol accepts only the minimal, low, medium, high, and xhigh levels, each with its level name as the API value. Change or remove the other levels.`,modelReasoningAdd:`Add level`,modelReasoningRemove:`Delete level`,modelReasoningOffValuePlaceholder:`Turns reasoning off`,addModel:`Add model`,removeModel:`Delete model`,modelsEmpty:`No models will be shown in the selector. Unlisted IDs can still be sent directly.`,keyBlank:`Enter the API key, or leave the field empty to keep the stored one.`,keyBlankNew:`Enter the API key, or leave the field empty if this provider authenticates another way.`,keyIllegalCharacters:`This API key is not in a valid format. Please check it.`,modelIdRequired:`Model ID is required.`,modelIdDuplicate:`Model ID must be unique.`,modelNameInvalid:`Display name cannot be empty.`,modelContextInvalid:`Context window must be a positive count, like 131072, 256K, or 1M.`,modelMaxTokensInvalid:`Max output tokens must be a positive count, like 8192, 64K, or 1M.`,advancedHint:`Other fields live in cordis.patch.yml; edit that section directly.`,modelCapacityInvalid:`A capacity must be a number, optionally suffixed K or M.`,modelDuplicate:`Each model ID may appear once.`,fetchModels:`Fetch available models`,fetching:`Asking the provider…`,fetchNeedsBaseUrl:`Enter the base URL first, then fetch.`,fetchEmpty:`The provider listed no models. Add them by hand.`,fetchTitle:`Choose models`,fetchDescription:`These are the models this provider has available. Checked models make up the list.`,fetchSearch:`Search models`,fetchNoMatches:`No matching models.`,fetchSelectAll:`Select all`,fetchDeselectAll:`Deselect all`,fetchAdopt:`Update list`,fetchKeepOne:`Keep at least one model checked.`,customTag:`Custom`,customRoute:`Provider ID`,customRouteHint:`Lowercase identifier, starting with a letter, that uniquely names this provider in requests and as its credential name.`,customRouteInvalid:`Start with a lowercase letter; then lowercase letters, digits, and dashes.`,customRouteTaken:`A provider already uses this ID.`,customDisplayName:`Display name`,customApi:`API protocol`,customApiUnset:`Not selected`,protocolOpenAiCompletions:`OpenAI Chat Completions`,protocolOpenAiResponses:`OpenAI Responses`,protocolAnthropicMessages:`Anthropic Messages`,protocolGemini:`Gemini API`,customNeedsBaseUrl:`A custom provider needs a base URL.`,customBaseUrlInvalid:`Enter a valid HTTP or HTTPS URL.`,customNeedsModels:`A custom provider needs at least one model.`,customBaseUrlPlaceholder:`https://gateway.example/v1`,customAnthropicBaseUrlPlaceholder:`https://gateway.example`,customGeminiBaseUrlPlaceholder:`https://gateway.example/v1beta`,settingsPathUnresolvable:`unresolvable settings path`,create:`Create provider`,creating:`Creating…`,welcomeTitle:`Preview Notice`,welcomeBody:`DeepSeek Harness 0.2 is still in preview, and many areas need continued improvement and refinement. We welcome feedback and suggestions from all developers and users. The new desktop app now targets a broad range of users, while developer-related advanced features can be enabled in the settings. DeepSeek Harness’s product features and plugin APIs are expected to continue rapid iteration and evolution, and will gradually stabilize over time.

We look forward to exploring the limits of intelligence together with users and developers around the world, building on open-source, reusable, and composable infrastructure. We welcome everyone to bring their ideas to life with DeepSeek Harness and participate in the community to enrich the plugin ecosystem.`,welcomeContinue:`Continue`,welcomeError:`The acknowledgement could not be saved. Please try again.`,onboardingTitle:`Add an API key to get started`,onboardingDescription:`Configure the official DeepSeek provider to start building.`,onboardingLater:`Configure later`,onboardingSave:`Save and continue`,onboardingSaving:`Saving…`,keyRequired:`Enter an API key to continue.`};const zh={nav:`模型`,deepSeekAccount:`DeepSeek 账号`,title:`模型`,intro:`填入各提供商的 API 密钥即可使用其模型。`,edit:`编辑`,editProvider:`编辑 {provider}`,remove:`删除`,removeProvider:`删除 {provider}`,deleteTitle:`删除 {provider}？`,deleteDescription:`删除 {provider} 会移除其配置；其使用的凭证（如有）由其他位置管理，将会保留。`,deleteDescriptionWithCredential:`删除 {provider} 会移除其配置和存储的 API 密钥。`,deleteConfirm:`删除 {provider}`,deleting:`正在删除 {provider}…`,add:`添加模型提供商`,addMode:`添加方式`,addCatalog:`第三方模型提供商`,addCustom:`自定义模型 API`,addCatalogHint:`从内置目录中选择 OpenAI、Anthropic、Kimi 等提供商，填入其 API 密钥即可使用。`,addCustomHint:`连接中转站、自部署服务或其他兼容 OpenAI / Anthropic / Gemini 协议的接口，需填写 API 地址、协议和模型。`,addCatalogExhausted:`目录中的提供商都已添加。`,addCustomUnavailable:`没有可用的 API 协议。`,provider:`提供商`,close:`关闭`,cancel:`取消`,apply:`保存`,applying:`保存中…`,savedProvider:`已保存 {provider}。`,credentialConfigured:`API 密钥已配置`,credentialMissing:`未配置 API 密钥`,accountSignedIn:`已登录`,readOnly:`当前部署的设置文档为只读。`,loadFailed:`加载提供商目录失败`,conflict:`这张卡片打开期间，这些设置已被其他地方改动。请关闭后重新打开，在当前值上编辑。`,modelsGuide:`模型配置指南`,modelsGuideUrl:`https://deepseek-harness.github.io/deepseek-harness/guide/providers`,retry:`重试`,keyInput:`API 密钥`,keyReveal:`显示密钥`,keyHide:`隐藏密钥`,keyPlaceholder:`输入 API 密钥`,keyReplacementPlaceholder:`输入新的 API 密钥`,keyReplace:`更换 API 密钥`,keyClear:`清除 API 密钥`,keyPlaceholderFallback:`留空使用环境认证（{hint}）`,keyRemovePending:`保存以清除已保存的 API 密钥，并改用环境认证。`,keyRemoveApplied:`密钥已清除，请重试保存以完成配置更新；此删除无法撤销`,keyFallbackMissing:`未检测到环境变量。请填写 API 密钥，或设置环境变量 {hint}。`,keyFallbackDetected:`已检测到环境变量（{hint}）`,keyFallbackDetectedHidden:`已检测到环境变量`,keyFallbackUnchecked:`环境凭据状态尚未确认`,keyHelp:`优先使用已保存的凭据。此处显示的环境后备按以下顺序排列：{env}。来源依次为启动环境、$cwd/.env、$DSH_HOME/.env。`,authHelp:`认证说明`,customized:`高级设置`,baseUrl:`API 地址`,baseUrlDefault:`没有默认地址`,baseUrlEnvironment:`提供方地址配置：{env}`,baseUrlConfigured:`由提供方配置地址`,baseUrlPlaceholder:`{url}`,deepSeekBaseUrl:`https://api.deepseek.com/anthropic（默认使用环境 DEEPSEEK_BASE_URL）`,deepSeekEndpointHint:`请填写兼容 Anthropic Messages 协议的 API 地址。`,retryPolicy:`重试策略`,retryModeDefault:`默认（{mode}）`,retryModeNormal:`仅临时错误`,retryModeAlways:`所有错误`,retryAlwaysHint:`失败的请求会持续重试，直到成功或本轮被停止。`,retryMaxRetries:`最大重试次数`,retryCodes:`错误码`,retryCodeEmptyResponse:`空响应`,retryCodeInvalidToolArguments:`工具参数无效`,retryCodeRateLimit:`请求限流`,retryCodeServer:`服务器错误`,retryCodeTimeout:`超时`,retryCodeTransport:`网络错误`,retryCodeStreamClosed:`流提前结束`,retryCodeMalformedResponse:`响应格式错误`,retryCodeQuota:`配额已用尽`,retryCodeCustom:`自定义错误码`,retryCodeAdd:`添加`,retryInitialDelay:`初始延迟 (ms)`,retryMaxDelay:`最大延迟 (ms)`,retryJitter:`抖动比例`,retryBackoff:`退避`,retryValueNumber:`请输入数字。`,retryValueInteger:`请输入整数。`,retryValuePositive:`必须大于 0。`,retryValueMin:`不能小于 {min}。`,retryValueMax:`不能大于 {max}。`,retryCodesInvalid:`错误码必须是非空文本。`,retryCodesDuplicate:`每个错误码只能出现一次。`,retryDelayOrder:`初始延迟不能大于最大延迟。`,models:`模型`,modelsInherited:`正在使用内置目录的全部模型；挑选或添加模型后，只提供列表中的模型`,modelsCustomized:`已自定义`,resetModels:`恢复默认`,model:`模型`,modelId:`模型 ID`,modelName:`显示名称`,modelNamePlaceholder:`留空时使用模型 ID`,contextWindow:`上下文窗口`,contextWindowPlaceholder:`使用提供商默认值`,maxTokens:`最大输出 token 数`,maxTokensPlaceholder:`使用提供商默认值`,modelAdvanced:`模型选项`,modelInputTypes:`输入类型`,modelInputText:`文本`,modelInputImage:`图片`,modelReasoning:`推理等级`,modelReasoningLevel:`档位`,modelReasoningValue:`API 参数值`,modelReasoningHelp:`推理等级说明`,modelReasoningHelpText:`API 参数值会写入请求的推理强度字段（如 OpenAI 的 reasoning_effort），默认与档位名相同；如有不同，以模型提供商的 API 文档为准。只有模型支持关闭思考时才添加 Off；它不需要填写参数值，配置中已写入的值会保留并发送。`,modelReasoningNeedsLevel:`至少添加一个 Off 以外的档位；不需要思考请关闭推理等级。`,modelReasoningValueRequired:`Off 以外的档位都需要填写 API 参数值，且参数值不能为空字符串。`,modelReasoningLevelsOnly:`此 API 协议仅接受 minimal、low、medium、high 和 xhigh 档位，且每个档位的 API 参数值须与档位名称相同。请修改或删除其他档位。`,modelReasoningAdd:`添加档位`,modelReasoningRemove:`删除档位`,modelReasoningOffValuePlaceholder:`关闭思考`,addModel:`添加模型`,removeModel:`删除模型`,modelsEmpty:`模型选择器中将不显示任何模型；目录外 ID 仍可直接发送。`,keyBlank:`请输入 API 密钥；留空则保持已存储的密钥。`,keyBlankNew:`请输入 API 密钥；若该提供商以其他方式鉴权，可以留空。`,keyIllegalCharacters:`该 API 密钥格式错误，请检查。`,modelIdRequired:`模型 ID 不能为空。`,modelIdDuplicate:`模型 ID 不能重复。`,modelNameInvalid:`显示名称不能为空。`,modelContextInvalid:`上下文窗口必须是正数，例如 131072、256K 或 1M。`,modelMaxTokensInvalid:`最大输出 token 数必须是正数，例如 8192、64K 或 1M。`,advancedHint:`其余字段在 cordis.patch.yml 中，请直接编辑对应段。`,modelCapacityInvalid:`容量需为数字，可加 K 或 M 后缀。`,modelDuplicate:`每个模型 ID 只能出现一次。`,fetchModels:`获取可用模型`,fetching:`正在询问提供商…`,fetchNeedsBaseUrl:`请先填写 API 地址，再获取。`,fetchEmpty:`该提供商没有列出任何模型，请手动添加。`,fetchTitle:`选择模型`,fetchDescription:`以下是模型提供商的可用模型，勾选的模型即为模型列表。`,fetchSearch:`搜索模型`,fetchNoMatches:`没有匹配的模型。`,fetchSelectAll:`全选`,fetchDeselectAll:`取消全选`,fetchAdopt:`更新列表`,fetchKeepOne:`请至少保留一个勾选的模型。`,customTag:`自定义`,customRoute:`Provider ID`,customRouteHint:`以小写字母开头的标识，在请求中唯一标识该提供商，并用于派生凭据名。`,customRouteInvalid:`需以小写字母开头，之后可用小写字母、数字和短横线。`,customRouteTaken:`已有提供商使用了这个 ID。`,customDisplayName:`显示名称`,customApi:`API 协议`,customApiUnset:`未选择`,protocolOpenAiCompletions:`OpenAI Chat Completions`,protocolOpenAiResponses:`OpenAI Responses`,protocolAnthropicMessages:`Anthropic Messages`,protocolGemini:`Gemini API`,customNeedsBaseUrl:`自定义模型 API 需要填写 API 地址。`,customBaseUrlInvalid:`请输入有效的 HTTP 或 HTTPS 地址。`,customNeedsModels:`自定义模型 API 至少需要一个模型。`,customBaseUrlPlaceholder:`https://gateway.example/v1`,customAnthropicBaseUrlPlaceholder:`https://gateway.example`,customGeminiBaseUrlPlaceholder:`https://gateway.example/v1beta`,settingsPathUnresolvable:`无法解析设置路径`,create:`创建提供商`,creating:`创建中…`,welcomeTitle:`预览版说明`,welcomeBody:`DeepSeek Harness 目前的 0.2 版本仍处于预览阶段，还有许多地方需要持续改进和打磨，希望听取广大开发者和用户的反馈建议。现在，新的桌面端面向广泛用户，开发者相关的进阶功能可在配置中开启使用。预计 DeepSeek Harness 的产品功能以及插件 API 都会继续快速迭代、持续演化，并逐渐趋于稳定。

我们期待与全球用户和开发者一起，在开源、可复用、可组合的基础设施之上，共同探索智能上限。欢迎大家用 DeepSeek Harness 将想法变成现实，与社区一起丰富插件生态。`,welcomeContinue:`继续`,welcomeError:`暂时无法保存确认状态，请重试。`,onboardingTitle:`添加一个 API Key 开始使用`,onboardingDescription:`配置 DeepSeek 官方模型，即可开始使用。`,onboardingLater:`稍后配置`,onboardingSave:`保存并继续`,onboardingSaving:`保存中…`,keyRequired:`请输入 API 密钥后继续。`};const ja={"nav":`モデル`,"deepSeekAccount":`DeepSeekアカウント`,"title":`モデル`,"intro":`以下のプロバイダーのモデルを使用するには、APIキーを入力してください。`,"edit":`編集`,"editProvider":`{provider}を編集`,"remove":`削除`,"removeProvider":`{provider}を削除`,"deleteTitle":`{provider}を削除しますか？`,"deleteDescription":`{provider}を削除すると、その設定が削除されます。使用している認証情報は別の場所で管理されているため、保持されます。`,"deleteDescriptionWithCredential":`{provider}を削除すると、その設定と保存済みのAPIキーが削除されます。`,"deleteConfirm":`{provider}を削除`,"deleting":`{provider}を削除中…`,"add":`モデルプロバイダーを追加`,"addMode":`追加方法`,"addCatalog":`サードパーティのモデルプロバイダー`,"addCustom":`カスタムモデルAPI`,"addCatalogHint":`組み込みカタログからOpenAI、Anthropic、Kimiなどのプロバイダーを選択し、APIキーを入力してください。`,"addCustomHint":`ベースURL、プロトコル、モデルを指定して、リレー、セルフホストサーバー、その他のOpenAI/Anthropic/Gemini互換エンドポイントに接続します。`,"addCatalogExhausted":`カタログ内のすべてのプロバイダーが設定済みです。`,"addCustomUnavailable":`宣言できるAPIプロトコルがありません。`,"provider":`プロバイダー`,"close":`閉じる`,"cancel":`キャンセル`,"apply":`適用`,"applying":`適用中…`,"savedProvider":`{provider}を保存しました。`,"credentialConfigured":`APIキー設定済み`,"credentialMissing":`APIキー未設定`,"accountSignedIn":`ログイン済み`,"readOnly":`このデプロイでは設定ドキュメントは読み取り専用です。`,"loadFailed":`プロバイダーディレクトリの読み込みに失敗しました`,"conflict":`このカードを開いている間に、他のユーザーが設定を変更しました。閉じて開き直し、最新の値で編集してください。`,"modelsGuide":`モデル設定ガイド`,"modelsGuideUrl":`https://deepseek-harness.github.io/deepseek-harness/en/guide/providers`,"retry":`再試行`,"keyInput":`APIキー`,"keyReveal":`シークレットを表示`,"keyHide":`シークレットを非表示`,"keyPlaceholder":`APIキーを入力`,"keyReplacementPlaceholder":`新しいAPIキーを入力`,"keyReplace":`APIキーを置き換える`,"keyClear":`APIキーを削除`,"keyPlaceholderFallback":`空欄のままにすると環境変数を認証に使用します ({hint})`,"keyRemovePending":`適用すると保存済みのAPIキーを削除し、環境変数の認証を使用します。`,"keyRemoveApplied":`キーは削除済みです。再度適用して設定を更新してください。削除は取り消せません。`,"keyFallbackMissing":`環境変数が検出されません。APIキーを入力するか、環境変数に{hint}を設定してください。`,"keyFallbackDetected":`環境変数を検出しました。({hint})`,"keyFallbackDetectedHidden":`環境変数を検出しました。`,"keyFallbackUnchecked":`環境変数の認証情報の状態は確認されていません。`,"keyHelp":`保存済みの認証情報が優先されます。以下に示す環境変数のフォールバック（この順）: {env}。参照元は起動環境、$cwd/.env、$DSH_HOME/.envの順です。`,"authHelp":`認証の詳細`,"customized":`詳細設定`,"baseUrl":`ベースURL`,"baseUrlDefault":`デフォルトエンドポイントなし`,"baseUrlEnvironment":`プロバイダーのエンドポイント設定: {env}`,"baseUrlConfigured":`プロバイダー設定のエンドポイント`,"baseUrlPlaceholder":`{url}`,"deepSeekBaseUrl":`https://api.deepseek.com/anthropic (デフォルトはDEEPSEEK_BASE_URLを使用)`,"deepSeekEndpointHint":`Anthropic Messagesと互換性のあるAPIエンドポイントを使用してください。`,"retryPolicy":`再試行ポリシー`,"retryModeDefault":`デフォルト ({mode})`,"retryModeNormal":`一時的なエラーのみ`,"retryModeAlways":`すべてのエラー`,"retryAlwaysHint":`失敗したリクエストは、成功するかターンが停止されるまで再試行されます。`,"retryMaxRetries":`最大再試行回数`,"retryCodes":`エラーコード`,"retryCodeEmptyResponse":`空のレスポンス`,"retryCodeInvalidToolArguments":`無効なツール引数`,"retryCodeRateLimit":`レート制限`,"retryCodeServer":`サーバーエラー`,"retryCodeTimeout":`タイムアウト`,"retryCodeTransport":`ネットワークエラー`,"retryCodeStreamClosed":`ストリームの途中終了`,"retryCodeMalformedResponse":`不正なレスポンス`,"retryCodeQuota":`クォータ超過`,"retryCodeCustom":`カスタムエラーコード`,"retryCodeAdd":`追加`,"retryInitialDelay":`初期遅延 (ms)`,"retryMaxDelay":`最大遅延 (ms)`,"retryJitter":`ジッター比率`,"retryBackoff":`バックオフ`,"retryValueNumber":`数値を入力してください。`,"retryValueInteger":`整数を入力してください。`,"retryValuePositive":`0 より大きい値にしてください。`,"retryValueMin":`{min} 以上にしてください。`,"retryValueMax":`{max} 以下にしてください。`,"retryCodesInvalid":`エラーコードは空でないテキストにしてください。`,"retryCodesDuplicate":`各エラーコードは1回のみ指定できます。`,"retryDelayOrder":`初期遅延は最大遅延以下にしてください。`,"models":`モデル`,"modelsInherited":`内蔵カタログのすべてのモデルを使用しています。モデルを選択または追加すると、一覧のモデルだけが提供されます。`,"modelsCustomized":`カスタマイズ済み`,"resetModels":`デフォルトに戻す`,"model":`モデル`,"modelId":`モデルID`,"modelName":`表示名`,"modelNamePlaceholder":`空欄の場合はモデルIDを使用`,"contextWindow":`コンテキストウィンドウ`,"contextWindowPlaceholder":`プロバイダーのデフォルトを使用`,"maxTokens":`最大出力トークン数`,"maxTokensPlaceholder":`プロバイダーのデフォルトを使用`,"modelAdvanced":`モデルオプション`,"modelInputTypes":`入力タイプ`,"modelInputText":`テキスト`,"modelInputImage":`画像`,"modelReasoning":`推論レベル`,"modelReasoningLevel":`レベル`,"modelReasoningValue":`API値`,"modelReasoningHelp":`推論レベルについて`,"modelReasoningHelpText":`API値はリクエストの推論強度フィールド（OpenAIのreasoning_effortなど）で送信されます。デフォルトはレベル名です。モデルプロバイダーのAPIドキュメントで別の値が指定されている場合はそれに従ってください。オフは、モデルが推論を無効にできる場合にのみ追加してください。値は不要で、設定に既に記述されている値は保持され、送信されます。`,"modelReasoningNeedsLevel":`オフ以外のレベルを少なくとも1つ追加するか、推論レベルを無効にしてください。`,"modelReasoningValueRequired":`オフ以外の各レベルにはAPI値が必要で、空の値は使用できません。`,"modelReasoningLevelsOnly":`この API プロトコルで使用できるレベルは minimal、low、medium、high、xhigh のみで、各レベルの API 値はレベル名と同じである必要があります。その他のレベルを変更または削除してください。`,"modelReasoningAdd":`レベルを追加`,"modelReasoningRemove":`レベルを削除`,"modelReasoningOffValuePlaceholder":`推論を無効にします`,"addModel":`モデルを追加`,"removeModel":`モデルを削除`,"modelsEmpty":`セレクターにモデルが表示されません。一覧にないIDも直接送信できます。`,"keyBlank":`APIキーを入力してください。空欄のままにすると保存済みのキーが保持されます。`,"keyBlankNew":`APIキーを入力してください。このプロバイダーが別の方法で認証する場合は空欄のままにしてください。`,"keyIllegalCharacters":`このAPIキーは有効な形式ではありません。確認してください。`,"modelIdRequired":`モデルIDは必須です。`,"modelIdDuplicate":`モデルIDは一意である必要があります。`,"modelNameInvalid":`表示名は空にできません。`,"modelContextInvalid":`コンテキストウィンドウは正の数値（131072、256K、1Mなど）で指定してください。`,"modelMaxTokensInvalid":`最大出力トークン数は正の数値（8192、64K、1Mなど）で指定してください。`,"advancedHint":`その他のフィールドはcordis.patch.ymlにあります。そのセクションを直接編集してください。`,"modelCapacityInvalid":`容量は数値で指定し、末尾にKまたはMを付けられます。`,"modelDuplicate":`各モデルIDは1回のみ指定できます。`,"fetchModels":`利用可能なモデルを取得`,"fetching":`プロバイダーに問い合わせ中…`,"fetchNeedsBaseUrl":`先にベースURLを入力してから取得してください。`,"fetchEmpty":`プロバイダーはモデルを一覧表示しませんでした。手動で追加してください。`,"fetchTitle":`モデルを選択`,"fetchDescription":`このプロバイダーで利用可能なモデルです。チェックしたモデルが一覧になります。`,"fetchSearch":`モデルを検索`,"fetchNoMatches":`一致するモデルがありません。`,"fetchSelectAll":`すべて選択`,"fetchDeselectAll":`すべて解除`,"fetchAdopt":`一覧を更新`,"fetchKeepOne":`少なくとも1つのモデルをチェックしたままにしてください。`,"customTag":`カスタム`,"customRoute":`プロバイダーID`,"customRouteHint":`リクエスト時および認証情報名としてこのプロバイダーを一意に識別する、小文字で始まる小文字の識別子です。`,"customRouteInvalid":`小文字で始め、その後は小文字・数字・ハイフンを使用してください。`,"customRouteTaken":`このIDは既に別のプロバイダーで使用されています。`,"customDisplayName":`表示名`,"customApi":`APIプロトコル`,"customApiUnset":`未選択`,"protocolOpenAiCompletions":`OpenAI Chat Completions`,"protocolOpenAiResponses":`OpenAI Responses`,"protocolAnthropicMessages":`Anthropic Messages`,"protocolGemini":`Gemini API`,"customNeedsBaseUrl":`カスタムプロバイダーにはベースURLが必要です。`,"customBaseUrlInvalid":`有効なHTTPまたはHTTPSのURLを入力してください。`,"customNeedsModels":`カスタムプロバイダーには少なくとも1つのモデルが必要です。`,"customBaseUrlPlaceholder":`https://gateway.example/v1`,"customAnthropicBaseUrlPlaceholder":`https://gateway.example`,"customGeminiBaseUrlPlaceholder":`https://gateway.example/v1beta`,"settingsPathUnresolvable":`解決できない設定パス`,"create":`プロバイダーを作成`,"creating":`作成中…`,"welcomeTitle":`プレビューに関するお知らせ`,"welcomeBody":`DeepSeek Harness 0.2はまだプレビュー版であり、多くの領域で継続的な改善と洗練が必要です。開発者とユーザーの皆さまからのフィードバックとご提案を歓迎します。新しいデスクトップアプリは幅広いユーザーを対象としていますが、開発者向けの高度な機能は設定で有効にできます。DeepSeek Harnessの製品機能とプラグインAPIは今後も急速な反復と進化を続け、徐々に安定していく見込みです。

オープンソースで再利用可能かつ組み合わせ可能なインフラストラクチャを基盤に、世界中のユーザーと開発者と共に知能の限界を探求していくことを楽しみにしています。皆さまがDeepSeek Harnessでアイデアを形にし、コミュニティに参加してプラグインエコシステムを豊かにしてくださることを歓迎します。`,"welcomeContinue":`続ける`,"welcomeError":`確認を保存できませんでした。もう一度お試しください。`,"onboardingTitle":`APIキーを追加して始める`,"onboardingDescription":`公式のDeepSeekプロバイダーを設定して開発を始めましょう。`,"onboardingLater":`後で設定`,"onboardingSave":`保存して続ける`,"onboardingSaving":`保存中…`,"keyRequired":`続けるにはAPIキーを入力してください。`};const es={nav:`Modelos`,deepSeekAccount:`Cuenta DeepSeek`,title:`Modelos`,intro:`Ingrese sus claves API para usar modelos de los siguientes proveedores.`,edit:`Editar`,editProvider:`Editar {provider}`,remove:`Eliminar`,removeProvider:`Eliminar {provider}`,deleteTitle:`¿Eliminar {provider}?`,deleteDescription:`Al eliminar {provider} se elimina su configuración. Cualquier credencial que utilice se administra en otro lugar y se conservará.`,deleteDescriptionWithCredential:`Al eliminar {provider} se elimina su configuración y la clave API almacenada.`,deleteConfirm:`Eliminar {provider}`,deleting:`Eliminando {provider}…`,add:`Agregar proveedor de modelo`,addMode:`como agregar`,addCatalog:`Proveedor de modelos externo`,addCustom:`Modelo personalizado API`,addCatalogHint:`Elija OpenAI, Anthropic, Kimi u otro proveedor del catálogo integrado e ingrese su clave API.`,addCustomHint:`Conecte un repetidor, un servidor autohospedado o cualquier otro punto final compatible con OpenAI, Anthropic o Gemini mediante su URL base, protocolo y modelos.`,addCatalogExhausted:`Cada proveedor de catálogo ya está configurado.`,addCustomUnavailable:`No hay ningún protocolo API disponible para declarar.`,provider:`Proveedor`,close:`Cerrar`,cancel:`Cancelar`,apply:`Aplicar`,applying:`Aplicando…`,savedProvider:`Guardado {provider}.`,credentialConfigured:`Clave API configurada`,credentialMissing:`Falta la clave API`,accountSignedIn:`Iniciado sesión`,readOnly:`El documento de configuración es de solo lectura en esta implementación.`,loadFailed:`Error al cargar el directorio de proveedores`,conflict:`Alguien más cambió esta configuración mientras esta tarjeta estaba abierta. Ciérrelo y vuelva a abrirlo para editar los valores actuales.`,modelsGuide:`Guía de configuración de modelos`,modelsGuideUrl:`https://deepseek-harness.github.io/deepseek-harness/en/guide/providers`,retry:`Reintentar`,keyInput:`Clave de API`,keyReveal:`Mostrar secreto`,keyHide:`Ocultar secreto`,keyPlaceholder:`Ingrese su clave API`,keyReplacementPlaceholder:`Ingrese una nueva clave API`,keyReplace:`Reemplazar clave API`,keyClear:`Borrar clave API`,keyPlaceholderFallback:`Déjelo en blanco para usar env como autenticación ({hint})`,keyRemovePending:`Aplique para borrar la clave API guardada y usar la autenticación del entorno.`,keyRemoveApplied:`Clave borrada. Aplique de nuevo para completar la configuración; no se puede deshacer.`,keyFallbackMissing:`No se detectó la variable de entorno. Ingrese una clave API o configure {hint} en su entorno.`,keyFallbackDetected:`Se detectó var env. ({hint})`,keyFallbackDetectedHidden:`Se detectó var env.`,keyFallbackUnchecked:`El estado de la credencial ambiental no ha sido confirmado.`,keyHelp:`Las credenciales guardadas se utilizan primero. Las alternativas de entorno se muestran aquí, en orden: {env}. Las fuentes son el entorno de inicio, $cwd/.env, luego $DSH_HOME/.env.`,authHelp:`Detalles de autenticación`,customized:`Configuración avanzada`,baseUrl:`URL base`,baseUrlDefault:`Sin punto final predeterminado`,baseUrlEnvironment:`Configuración del punto final del proveedor: {env}`,baseUrlConfigured:`Punto final configurado por el proveedor`,baseUrlPlaceholder:`{url}`,deepSeekBaseUrl:`https://api.deepseek.com/anthropic (Uso predeterminado DEEPSEEK_BASE_URL)`,deepSeekEndpointHint:`Utilice un punto final API compatible con Anthropic Messages.`,retryPolicy:`Política de reintentos`,retryModeDefault:`Predeterminado ({mode})`,retryModeNormal:`Errores transitorios`,retryModeAlways:`Todos los errores`,retryAlwaysHint:`Las solicitudes fallidas se reintentan hasta que tienen éxito o se detiene el turno.`,retryMaxRetries:`Reintentos máximos`,retryCodes:`Códigos de error`,retryCodeEmptyResponse:`Respuesta vacía`,retryCodeInvalidToolArguments:`Argumentos de herramienta no válidos`,retryCodeRateLimit:`Límite de frecuencia`,retryCodeServer:`Error del servidor`,retryCodeTimeout:`Tiempo agotado`,retryCodeTransport:`Error de red`,retryCodeStreamClosed:`Flujo cerrado antes de tiempo`,retryCodeMalformedResponse:`Respuesta mal formada`,retryCodeQuota:`Cuota agotada`,retryCodeCustom:`Código de error personalizado`,retryCodeAdd:`Añadir`,retryInitialDelay:`Retraso inicial (ms)`,retryMaxDelay:`Retraso máximo (ms)`,retryJitter:`Proporción de jitter`,retryBackoff:`Retroceso`,retryValueNumber:`Ingrese un número.`,retryValueInteger:`Ingrese un número entero.`,retryValuePositive:`Debe ser mayor que 0.`,retryValueMin:`Debe ser al menos {min}.`,retryValueMax:`Debe ser como máximo {max}.`,retryCodesInvalid:`Los códigos de error deben ser texto no vacío.`,retryCodesDuplicate:`Cada código de error solo puede aparecer una vez.`,retryDelayOrder:`El retraso inicial no puede superar el retraso máximo.`,models:`Modelos`,modelsInherited:`Se usan todos los modelos del catálogo integrado. Al elegir o añadir modelos, solo se ofrecen los de la lista.`,modelsCustomized:`Personalizado`,resetModels:`Restaurar valores predeterminados`,model:`modelo`,modelId:`ID del modelo`,modelName:`Nombre para mostrar`,modelNamePlaceholder:`Utiliza el ID del modelo cuando está vacío`,contextWindow:`ventana contextual`,contextWindowPlaceholder:`Utiliza el proveedor predeterminado`,maxTokens:`Fichas de salida máxima`,maxTokensPlaceholder:`Utiliza el proveedor predeterminado`,modelAdvanced:`Opciones de modelo`,modelInputTypes:`Tipos de entrada`,modelInputText:`Texto`,modelInputImage:`Imagen`,modelReasoning:`Niveles de razonamiento`,modelReasoningLevel:`Nivel`,modelReasoningValue:`Valor API`,modelReasoningHelp:`Acerca de los niveles de razonamiento`,modelReasoningHelpText:`El valor de la API se envía en el campo de esfuerzo de razonamiento de la solicitud, como reasoning_effort de OpenAI. De forma predeterminada se usa el nombre del nivel; si la documentación de la API del proveedor del modelo especifica otro valor, úselo. Agregue Desactivado solo si el modelo puede deshabilitar el razonamiento; no necesita un valor, y cualquier valor ya guardado en la configuración se conserva y se envía.`,modelReasoningNeedsLevel:`Agregue al menos un nivel además de Desactivado o desactive los niveles de razonamiento.`,modelReasoningValueRequired:`Cada nivel además de Off necesita un valor API y ningún valor puede estar vacío.`,modelReasoningLevelsOnly:`Este protocolo de API solo acepta los niveles minimal, low, medium, high y xhigh, cada uno con su nombre de nivel como valor de API. Cambie o elimine los demás niveles.`,modelReasoningAdd:`Agregar nivel`,modelReasoningRemove:`Eliminar nivel`,modelReasoningOffValuePlaceholder:`Desactiva el razonamiento`,addModel:`Agregar modelo`,removeModel:`Eliminar modelo`,modelsEmpty:`No se mostrará ningún modelo en el selector. Las identificaciones que no figuran en la lista aún se pueden enviar directamente.`,keyBlank:`Ingrese la clave API, o deje el campo vacío para conservar la almacenada.`,keyBlankNew:`Ingrese la clave API o deje el campo vacío si este proveedor se autentica de otra manera.`,keyIllegalCharacters:`Esta clave API no tiene un formato válido. Por favor compruébalo.`,modelIdRequired:`Se requiere identificación del modelo.`,modelIdDuplicate:`El ID del modelo debe ser único.`,modelNameInvalid:`El nombre para mostrar no puede estar vacío.`,modelContextInvalid:`La ventana de contexto debe tener un recuento positivo, como 131072, 256K o 1M.`,modelMaxTokensInvalid:`Los tokens de salida máxima deben tener un recuento positivo, como 8192, 64K o 1M.`,advancedHint:`Otros campos se encuentran en cordis.patch.yml; edite esa sección directamente.`,modelCapacityInvalid:`Una capacidad debe ser un número, opcionalmente con el sufijo K o M.`,modelDuplicate:`Cada ID de modelo puede aparecer una vez.`,fetchModels:`Buscar modelos disponibles`,fetching:`Preguntando al proveedor...`,fetchNeedsBaseUrl:`Ingrese primero la URL base y luego busque.`,fetchEmpty:`El proveedor no enumeró ningún modelo. Agréguelos a mano.`,fetchTitle:`Elige modelos`,fetchDescription:`Estos son los modelos que tiene disponibles este proveedor. Los modelos comprobados componen la lista.`,fetchSearch:`Buscar modelos`,fetchNoMatches:`No hay modelos coincidentes.`,fetchSelectAll:`Seleccionar todo`,fetchDeselectAll:`Deseleccionar todo`,fetchAdopt:`Lista de actualización`,fetchKeepOne:`Mantenga al menos un modelo controlado.`,customTag:`personalizado`,customRoute:`ID del proveedor`,customRouteHint:`Identificador en minúscula, que comienza con una letra, que nombra de forma exclusiva a este proveedor en las solicitudes y como su nombre de credencial.`,customRouteInvalid:`Comience con una letra minúscula; luego letras minúsculas, dígitos y guiones.`,customRouteTaken:`Un proveedor ya utiliza esta identificación.`,customDisplayName:`Nombre para mostrar`,customApi:`Protocolo API`,customApiUnset:`No seleccionado`,protocolOpenAiCompletions:`Finalizaciones del chat OpenAI`,protocolOpenAiResponses:`Respuestas de OpenAI`,protocolAnthropicMessages:`Mensajes antrópicos`,protocolGemini:`Gemini API`,customNeedsBaseUrl:`Un proveedor personalizado necesita una URL base.`,customBaseUrlInvalid:`Ingrese una URL HTTP o HTTPS válida.`,customNeedsModels:`Un proveedor personalizado necesita al menos un modelo.`,customBaseUrlPlaceholder:`https://gateway.example/v1`,customAnthropicBaseUrlPlaceholder:`https://gateway.example`,customGeminiBaseUrlPlaceholder:`https://gateway.example/v1beta`,settingsPathUnresolvable:`ruta de configuración irresoluble`,create:`Crear proveedor`,creating:`Creando…`,welcomeTitle:`Aviso previo`,welcomeBody:`DeepSeek Harness 0.2 aún está en versión preliminar y muchas áreas necesitan mejoras y refinamientos continuos. Agradecemos los comentarios y sugerencias de todos los desarrolladores y usuarios. La nueva aplicación de escritorio ahora está dirigida a una amplia gama de usuarios, mientras que las funciones avanzadas relacionadas con los desarrolladores se pueden habilitar en la configuración. Se espera que las características del producto y las API de complementos de DeepSeek Harness continúen con una rápida iteración y evolución, y se estabilicen gradualmente con el tiempo.

Esperamos explorar los límites de la inteligencia junto con usuarios y desarrolladores de todo el mundo, basándose en una infraestructura de código abierto, reutilizable y componible. Invitamos a todos a dar vida a sus ideas con DeepSeek Harness y participar en la comunidad para enriquecer el ecosistema de complementos.`,welcomeContinue:`Continuar`,welcomeError:`El reconocimiento no se pudo guardar. Por favor inténtalo de nuevo.`,onboardingTitle:`Agregue una clave API para comenzar`,onboardingDescription:`Configure el proveedor oficial DeepSeek para comenzar a construir.`,onboardingLater:`Configurar más tarde`,onboardingSave:`Guardar y continuar`,onboardingSaving:`Guardando…`,keyRequired:`Ingrese una clave API para continuar.`};const fr={nav:`Modèles`,deepSeekAccount:`Compte DeepSeek`,title:`Modèles`,intro:`Entrez vos clés API pour utiliser les modèles des fournisseurs suivants.`,edit:`Modifier`,editProvider:`Modifier {provider}`,remove:`Supprimer`,removeProvider:`Supprimer {provider}`,deleteTitle:`Supprimer {provider}\xA0?`,deleteDescription:`La suppression de {provider} supprime sa configuration. Tout identifiant qu'il utilise est géré ailleurs et sera conservé.`,deleteDescriptionWithCredential:`La suppression de {provider} supprime sa configuration et la clé API stockée.`,deleteConfirm:`Supprimer {provider}`,deleting:`Suppression de {provider}…`,add:`Ajouter un fournisseur de modèles`,addMode:`Comment ajouter`,addCatalog:`Fournisseur de modèles tiers`,addCustom:`Modèle personnalisé API`,addCatalogHint:`Choisissez OpenAI, Anthropic, Kimi ou un autre fournisseur dans le catalogue intégré et entrez sa clé API.`,addCustomHint:`Connectez un relais, un serveur auto-hébergé ou tout autre point de terminaison compatible OpenAI, Anthropic ou Gemini par son URL de base, son protocole et ses modèles.`,addCatalogExhausted:`Chaque fournisseur de catalogue est déjà configuré.`,addCustomUnavailable:`Aucun protocole API n'est disponible à déclarer.`,provider:`Fournisseur`,close:`Fermer`,cancel:`Annuler`,apply:`Appliquer`,applying:`Application…`,savedProvider:`{provider} enregistré.`,credentialConfigured:`Clé API configurée`,credentialMissing:`Clé API manquante`,accountSignedIn:`Connecté`,readOnly:`Le document de paramètres est en lecture seule dans ce déploiement.`,loadFailed:`Le chargement du répertoire du fournisseur a échoué`,conflict:`Quelqu'un d'autre a modifié ces paramètres alors que cette carte était ouverte. Fermez-le et rouvrez-le pour modifier les valeurs actuelles.`,modelsGuide:`Guide de configuration des modèles`,modelsGuideUrl:`https://deepseek-harness.github.io/deepseek-harness/en/guide/providers`,retry:`Réessayer`,keyInput:`Clé API`,keyReveal:`Afficher le secret`,keyHide:`Cacher le secret`,keyPlaceholder:`Entrez votre clé API`,keyReplacementPlaceholder:`Saisissez une nouvelle clé API`,keyReplace:`Remplacer la clé API`,keyClear:`Effacer la clé API`,keyPlaceholderFallback:`Laissez vide pour utiliser env comme authentification ({hint})`,keyRemovePending:`Appliquez pour effacer la clé API enregistrée et utiliser l’authentification de l’environnement.`,keyRemoveApplied:`Clé supprimée. Appliquez à nouveau pour terminer les paramètres ; la suppression est irréversible.`,keyFallbackMissing:`Var d'environnement non détectée. Entrez une clé API ou configurez {hint} dans votre environnement.`,keyFallbackDetected:`Var d'environnement détectée. ({hint})`,keyFallbackDetectedHidden:`Var d'environnement détectée.`,keyFallbackUnchecked:`Le statut des qualifications en environnement n’a pas été confirmé.`,keyHelp:`Les informations d'identification enregistrées sont utilisées en premier. Solutions de secours d’environnement affichées ici, dans l’ordre\xA0: {env}. Les sources sont l'environnement de lancement, $cwd/.env, puis $DSH_HOME/.env.`,authHelp:`Détails d'authentification`,customized:`Paramètres avancés`,baseUrl:`URL de base`,baseUrlDefault:`Aucun point de terminaison par défaut`,baseUrlEnvironment:`Configuration du point de terminaison du fournisseur\xA0: {env}`,baseUrlConfigured:`Point de terminaison configuré par le fournisseur`,baseUrlPlaceholder:`{url}`,deepSeekBaseUrl:`https://api.deepseek.com/anthropic (par défaut, DEEPSEEK_BASE_URL est utilisé)`,deepSeekEndpointHint:`Utilisez un point de terminaison API compatible avec Anthropic Messages.`,retryPolicy:`Politique de nouvelle tentative`,retryModeDefault:`Par défaut ({mode})`,retryModeNormal:`Erreurs temporaires`,retryModeAlways:`Toutes les erreurs`,retryAlwaysHint:`Les requêtes en échec sont réessayées jusqu'à ce qu'elles réussissent ou que le tour soit arrêté.`,retryMaxRetries:`Tentatives max.`,retryCodes:`Codes d'erreur`,retryCodeEmptyResponse:`Réponse vide`,retryCodeInvalidToolArguments:`Arguments d’outil invalides`,retryCodeRateLimit:`Limite de débit`,retryCodeServer:`Erreur serveur`,retryCodeTimeout:`Délai dépassé`,retryCodeTransport:`Erreur réseau`,retryCodeStreamClosed:`Flux interrompu`,retryCodeMalformedResponse:`Réponse mal formée`,retryCodeQuota:`Quota dépassé`,retryCodeCustom:`Code d'erreur personnalisé`,retryCodeAdd:`Ajouter`,retryInitialDelay:`Délai initial (ms)`,retryMaxDelay:`Délai maximum (ms)`,retryJitter:`Ratio de gigue`,retryBackoff:`Temporisation`,retryValueNumber:`Saisissez un nombre.`,retryValueInteger:`Saisissez un nombre entier.`,retryValuePositive:`Doit être supérieur à 0.`,retryValueMin:`Doit être supérieur ou égal à {min}.`,retryValueMax:`Doit être inférieur ou égal à {max}.`,retryCodesInvalid:`Les codes d'erreur doivent être du texte non vide.`,retryCodesDuplicate:`Chaque code d'erreur ne peut apparaître qu'une fois.`,retryDelayOrder:`Le délai initial ne peut pas dépasser le délai maximum.`,models:`Modèles`,modelsInherited:`Tous les modèles du catalogue intégré sont utilisés. Après un choix ou un ajout, seuls les modèles de la liste sont proposés.`,modelsCustomized:`Personnalisé`,resetModels:`Restaurer les valeurs par défaut`,model:`Modèle`,modelId:`ID du modèle`,modelName:`Nom d'affichage`,modelNamePlaceholder:`Utilise l'ID du modèle lorsqu'il est vide`,contextWindow:`Fenêtre contextuelle`,contextWindowPlaceholder:`Utilise la valeur par défaut du fournisseur`,maxTokens:`Jetons de sortie maximum`,maxTokensPlaceholder:`Utilise la valeur par défaut du fournisseur`,modelAdvanced:`Options de modèle`,modelInputTypes:`Types d'entrée`,modelInputText:`Texte`,modelInputImage:`Images`,modelReasoning:`Niveaux de raisonnement`,modelReasoningLevel:`Niveau`,modelReasoningValue:`Valeur API`,modelReasoningHelp:`À propos des niveaux de raisonnement`,modelReasoningHelpText:`La valeur API est envoyée dans le champ d’effort de raisonnement de la requête, comme reasoning_effort chez OpenAI. Par défaut, elle correspond au nom du niveau ; si la documentation API du fournisseur du modèle indique une autre valeur, utilisez-la. N’ajoutez Désactivé que si le modèle peut couper le raisonnement ; il ne nécessite aucune valeur, et toute valeur déjà enregistrée dans la configuration est conservée et envoyée.`,modelReasoningNeedsLevel:`Ajoutez au moins un niveau en plus de Désactivé ou désactivez les niveaux de raisonnement.`,modelReasoningValueRequired:`Chaque niveau autre que Off nécessite une valeur API et aucune valeur ne peut être vide.`,modelReasoningLevelsOnly:`Ce protocole d'API n'accepte que les niveaux minimal, low, medium, high et xhigh, chacun ayant son nom de niveau comme valeur d'API. Modifiez ou supprimez les autres niveaux.`,modelReasoningAdd:`Ajouter un niveau`,modelReasoningRemove:`Supprimer le niveau`,modelReasoningOffValuePlaceholder:`Désactive le raisonnement`,addModel:`Ajouter un modèle`,removeModel:`Supprimer le modèle`,modelsEmpty:`Aucun modèle ne sera affiché dans le sélecteur. Les identifiants non répertoriés peuvent toujours être envoyés directement.`,keyBlank:`Saisissez la clé API, ou laissez le champ vide pour conserver celle stockée.`,keyBlankNew:`Saisissez la clé API ou laissez le champ vide si ce fournisseur s'authentifie d'une autre manière.`,keyIllegalCharacters:`Cette clé API n'est pas dans un format valide. Veuillez le vérifier.`,modelIdRequired:`L’ID du modèle est requis.`,modelIdDuplicate:`L'ID du modèle doit être unique.`,modelNameInvalid:`Le nom d’affichage ne peut pas être vide.`,modelContextInvalid:`La fenêtre contextuelle doit être un nombre positif, comme 131072, 256K ou 1M.`,modelMaxTokensInvalid:`Le nombre maximum de jetons de sortie doit être un nombre positif, comme 8192, 64K ou 1M.`,advancedHint:`D'autres champs se trouvent dans cordis.patch.yml\xA0; modifiez cette section directement.`,modelCapacityInvalid:`Une capacité doit être un nombre, éventuellement suivi du suffixe K ou M.`,modelDuplicate:`Chaque ID de modèle peut apparaître une fois.`,fetchModels:`Récupérer les modèles disponibles`,fetching:`Demander au fournisseur…`,fetchNeedsBaseUrl:`Entrez d'abord l'URL de base, puis récupérez-la.`,fetchEmpty:`Le fournisseur n’a répertorié aucun modèle. Ajoutez-les à la main.`,fetchTitle:`Choisir des modèles`,fetchDescription:`Ce sont les modèles disponibles chez ce fournisseur. Les modèles cochés constituent la liste.`,fetchSearch:`Rechercher des modèles`,fetchNoMatches:`Aucun modèle correspondant.`,fetchSelectAll:`Tout sélectionner`,fetchDeselectAll:`Tout désélectionner`,fetchAdopt:`Mettre à jour la liste`,fetchKeepOne:`Gardez au moins un modèle coché.`,customTag:`Personnalisé`,customRoute:`Identifiant du fournisseur`,customRouteHint:`Identifiant minuscule, commençant par une lettre, qui nomme de manière unique ce fournisseur dans les demandes et comme nom d'identification.`,customRouteInvalid:`Commencez par une lettre minuscule\xA0; puis des lettres minuscules, des chiffres et des tirets.`,customRouteTaken:`Un fournisseur utilise déjà cet identifiant.`,customDisplayName:`Nom d'affichage`,customApi:`Protocole API`,customApiUnset:`Non sélectionné`,protocolOpenAiCompletions:`Achèvements du chat OpenAI`,protocolOpenAiResponses:`Réponses OpenAI`,protocolAnthropicMessages:`Messages anthropiques`,protocolGemini:`Gemini API`,customNeedsBaseUrl:`Un fournisseur personnalisé a besoin d'une URL de base.`,customBaseUrlInvalid:`Saisissez une URL HTTP ou HTTPS valide.`,customNeedsModels:`Un fournisseur personnalisé a besoin d'au moins un modèle.`,customBaseUrlPlaceholder:`https://gateway.example/v1`,customAnthropicBaseUrlPlaceholder:`https://gateway.example`,customGeminiBaseUrlPlaceholder:`https://gateway.example/v1beta`,settingsPathUnresolvable:`chemin des paramètres insolubles`,create:`Créer un fournisseur`,creating:`Création…`,welcomeTitle:`Avis d'aperçu`,welcomeBody:`DeepSeek Harness 0.2 est toujours en version préliminaire et de nombreux domaines nécessitent une amélioration et un perfectionnement continus. Nous apprécions les commentaires et suggestions de tous les développeurs et utilisateurs. La nouvelle application de bureau cible désormais un large éventail d'utilisateurs, tandis que les fonctionnalités avancées liées aux développeurs peuvent être activées dans les paramètres. Les fonctionnalités du produit et les API de plug-in de DeepSeek Harness devraient poursuivre leurs itérations et leur évolution rapides, et se stabiliseront progressivement au fil du temps. 

Nous sommes impatients d'explorer les limites de l'intelligence avec les utilisateurs et les développeurs du monde entier, en nous appuyant sur une infrastructure open source, réutilisable et composable. Nous invitons chacun à donner vie à ses idées avec DeepSeek Harness et à participer à la communauté pour enrichir l'écosystème des plugins.`,welcomeContinue:`Continuer`,welcomeError:`L'accusé de réception n'a pas pu être enregistré. Veuillez réessayer.`,onboardingTitle:`Ajoutez une clé API pour commencer`,onboardingDescription:`Configurez le fournisseur officiel DeepSeek pour commencer la construction.`,onboardingLater:`Configurer plus tard`,onboardingSave:`Enregistrer et continuer`,onboardingSaving:`Sauvegarde…`,keyRequired:`Entrez une clé API pour continuer.`};const de={nav:`Modelle`,deepSeekAccount:`DeepSeek-Konto`,title:`Modelle`,intro:`Geben Sie Ihre API-Schlüssel ein, um Modelle der folgenden Anbieter zu verwenden.`,edit:`Bearbeiten`,editProvider:`Bearbeiten Sie {provider}`,remove:`Löschen`,removeProvider:`Löschen Sie {provider}`,deleteTitle:`{provider} löschen?`,deleteDescription:`Durch das Löschen von {provider} wird seine Konfiguration entfernt. Alle verwendeten Anmeldeinformationen werden an anderer Stelle verwaltet und aufbewahrt.`,deleteDescriptionWithCredential:`Durch das Löschen von {provider} werden seine Konfiguration und der gespeicherte API-Schlüssel entfernt.`,deleteConfirm:`Löschen Sie {provider}`,deleting:`{provider} wird gelöscht…`,add:`Modellanbieter hinzufügen`,addMode:`So fügen Sie hinzu`,addCatalog:`Drittanbieter von Modellen`,addCustom:`Kundenspezifisches Modell API`,addCatalogHint:`Wählen Sie OpenAI, Anthropic, Kimi oder einen anderen Anbieter aus dem integrierten Katalog aus und geben Sie den API-Schlüssel ein.`,addCustomHint:`Verbinden Sie ein Relay, einen selbst gehosteten Server oder einen anderen OpenAI-, Anthropic- oder Gemini-kompatiblen Endpunkt über seine Basis-URL, sein Protokoll und seine Modelle.`,addCatalogExhausted:`Jeder Kataloganbieter ist bereits konfiguriert.`,addCustomUnavailable:`Es ist kein API-Protokoll zur Deklaration verfügbar.`,provider:`Anbieter`,close:`Schließen`,cancel:`Abbrechen`,apply:`Anwenden`,applying:`Wird angewendet…`,savedProvider:`Gespeichert {provider}.`,credentialConfigured:`API-Schlüssel konfiguriert`,credentialMissing:`API-Schlüssel fehlt`,accountSignedIn:`Angemeldet`,readOnly:`Das Einstellungsdokument ist in dieser Bereitstellung schreibgeschützt.`,loadFailed:`Das Laden des Anbieterverzeichnisses ist fehlgeschlagen`,conflict:`Jemand anderes hat diese Einstellungen geändert, während diese Karte geöffnet war. Schließen Sie es und öffnen Sie es erneut, um die aktuellen Werte zu bearbeiten.`,modelsGuide:`Leitfaden zur Modellkonfiguration`,modelsGuideUrl:`https://deepseek-harness.github.io/deepseek-harness/en/guide/providers`,retry:`Erneut versuchen`,keyInput:`API-Schlüssel`,keyReveal:`Geheimnis zeigen`,keyHide:`Geheimnis verbergen`,keyPlaceholder:`Geben Sie Ihren API-Schlüssel ein`,keyReplacementPlaceholder:`Geben Sie einen neuen API-Schlüssel ein`,keyReplace:`API-Schlüssel ersetzen`,keyClear:`API-Schlüssel löschen`,keyPlaceholderFallback:`Lassen Sie das Feld leer, um env als Authentifizierung zu verwenden ({hint})`,keyRemovePending:`Anwenden, um den gespeicherten API-Schlüssel zu löschen und die Umgebungsauthentifizierung zu verwenden.`,keyRemoveApplied:`Schlüssel gelöscht. Erneut anwenden, um die Einstellungen abzuschließen; das Löschen ist unwiderruflich.`,keyFallbackMissing:`Umgebungsvariable nicht erkannt. Geben Sie einen API-Schlüssel ein oder konfigurieren Sie {hint} in Ihrer Umgebung.`,keyFallbackDetected:`Umgebungsvariable erkannt. ({hint})`,keyFallbackDetectedHidden:`Umgebungsvariable erkannt.`,keyFallbackUnchecked:`Der Status der Umweltberechtigung wurde nicht bestätigt.`,keyHelp:`Gespeicherte Anmeldeinformationen werden zuerst verwendet. Hier werden Umgebungs-Fallbacks in der Reihenfolge angezeigt: {env}. Quellen sind die Startumgebung, $cwd/.env und dann $DSH_HOME/.env.`,authHelp:`Authentifizierungsdetails`,customized:`Erweiterte Einstellungen`,baseUrl:`Basis-URL`,baseUrlDefault:`Kein Standardendpunkt`,baseUrlEnvironment:`Konfiguration des Anbieterendpunkts: {env}`,baseUrlConfigured:`Vom Anbieter konfigurierter Endpunkt`,baseUrlPlaceholder:`{url}`,deepSeekBaseUrl:`https://api.deepseek.com/anthropic (Standardmäßig wird DEEPSEEK_BASE_URL verwendet)`,deepSeekEndpointHint:`Verwenden Sie einen API-Endpunkt, der mit Anthropic Messages kompatibel ist.`,retryPolicy:`Wiederholungsrichtlinie`,retryModeDefault:`Standard ({mode})`,retryModeNormal:`Vorübergehende Fehler`,retryModeAlways:`Alle Fehler`,retryAlwaysHint:`Fehlgeschlagene Anfragen werden wiederholt, bis sie erfolgreich sind oder der Durchlauf gestoppt wird.`,retryMaxRetries:`Max. Wiederholungen`,retryCodes:`Fehlercodes`,retryCodeEmptyResponse:`Leere Antwort`,retryCodeInvalidToolArguments:`Ungültige Tool-Argumente`,retryCodeRateLimit:`Ratenbegrenzung`,retryCodeServer:`Serverfehler`,retryCodeTimeout:`Zeitüberschreitung`,retryCodeTransport:`Netzwerkfehler`,retryCodeStreamClosed:`Stream vorzeitig beendet`,retryCodeMalformedResponse:`Fehlerhafte Antwort`,retryCodeQuota:`Kontingent erschöpft`,retryCodeCustom:`Benutzerdefinierter Fehlercode`,retryCodeAdd:`Hinzufügen`,retryInitialDelay:`Anfangsverzögerung (ms)`,retryMaxDelay:`Max. Verzögerung (ms)`,retryJitter:`Jitter-Anteil`,retryBackoff:`Backoff`,retryValueNumber:`Geben Sie eine Zahl ein.`,retryValueInteger:`Geben Sie eine ganze Zahl ein.`,retryValuePositive:`Muss größer als 0 sein.`,retryValueMin:`Muss mindestens {min} sein.`,retryValueMax:`Darf höchstens {max} sein.`,retryCodesInvalid:`Fehlercodes müssen nicht leerer Text sein.`,retryCodesDuplicate:`Jeder Fehlercode darf nur einmal vorkommen.`,retryDelayOrder:`Die anfängliche Verzögerung darf die maximale Verzögerung nicht überschreiten.`,models:`Modelle`,modelsInherited:`Alle Modelle des integrierten Katalogs werden verwendet. Nach dem Auswählen oder Hinzufügen werden nur die Modelle der Liste angeboten.`,modelsCustomized:`Angepasst`,resetModels:`Standardeinstellungen wiederherstellen`,model:`Modell`,modelId:`Modell-ID`,modelName:`Anzeigename`,modelNamePlaceholder:`Verwendet die Modell-ID, wenn sie leer ist`,contextWindow:`Kontextfenster`,contextWindowPlaceholder:`Verwendet die Standardeinstellung des Anbieters`,maxTokens:`Maximale Anzahl ausgegebener Token`,maxTokensPlaceholder:`Verwendet die Standardeinstellung des Anbieters`,modelAdvanced:`Modelloptionen`,modelInputTypes:`Eingabetypen`,modelInputText:`Text`,modelInputImage:`Bild`,modelReasoning:`Argumentationsebenen`,modelReasoningLevel:`Ebene`,modelReasoningValue:`API-Wert`,modelReasoningHelp:`Über Argumentationsebenen`,modelReasoningHelpText:`Der API-Wert wird im Feld für den Denkaufwand der Anfrage gesendet, etwa reasoning_effort bei OpenAI. Standardmäßig wird der Stufenname verwendet; gibt die API-Dokumentation des Modellanbieters einen anderen Wert vor, verwenden Sie diesen. Fügen Sie Aus nur hinzu, wenn das Modell das Denken deaktivieren kann; es benötigt keinen Wert, und ein bereits konfigurierter Wert bleibt erhalten und wird gesendet.`,modelReasoningNeedsLevel:`Fügen Sie neben „Aus“ mindestens eine Ebene hinzu oder deaktivieren Sie die Argumentationsebenen.`,modelReasoningValueRequired:`Jede Ebene außer Off benötigt einen API-Wert und kein Wert darf leer sein.`,modelReasoningLevelsOnly:`Dieses API-Protokoll akzeptiert nur die Stufen minimal, low, medium, high und xhigh, jeweils mit dem Stufennamen als API-Wert. Ändern oder entfernen Sie die anderen Stufen.`,modelReasoningAdd:`Ebene hinzufügen`,modelReasoningRemove:`Ebene löschen`,modelReasoningOffValuePlaceholder:`Schaltet das Denken aus`,addModel:`Modell hinzufügen`,removeModel:`Modell löschen`,modelsEmpty:`Im Selektor werden keine Modelle angezeigt. Nicht gelistete Ausweise können weiterhin direkt versendet werden.`,keyBlank:`Geben Sie den API-Schlüssel ein oder lassen Sie das Feld leer, um den gespeicherten Schlüssel beizubehalten.`,keyBlankNew:`Geben Sie den API-Schlüssel ein oder lassen Sie das Feld leer, wenn dieser Anbieter auf andere Weise authentifiziert.`,keyIllegalCharacters:`Dieser API-Schlüssel hat kein gültiges Format. Bitte überprüfen Sie es.`,modelIdRequired:`Modell-ID ist erforderlich.`,modelIdDuplicate:`Die Modell-ID muss eindeutig sein.`,modelNameInvalid:`Der Anzeigename darf nicht leer sein.`,modelContextInvalid:`Das Kontextfenster muss eine positive Zahl sein, z. B. 131072, 256K oder 1M.`,modelMaxTokensInvalid:`Die maximale Anzahl an Ausgabetokens muss eine positive Zahl sein, z.\xA0B. 8192, 64K oder 1M.`,advancedHint:`Andere Felder befinden sich in cordis.patch.yml; Bearbeiten Sie diesen Abschnitt direkt.`,modelCapacityInvalid:`Eine Kapazität muss eine Zahl sein, optional mit dem Suffix K oder M.`,modelDuplicate:`Jede Modell-ID darf einmal vorkommen.`,fetchModels:`Verfügbare Modelle abrufen`,fetching:`Den Anbieter fragen...`,fetchNeedsBaseUrl:`Geben Sie zuerst die Basis-URL ein und rufen Sie sie dann ab.`,fetchEmpty:`Der Anbieter listete keine Modelle auf. Fügen Sie sie von Hand hinzu.`,fetchTitle:`Wählen Sie Modelle`,fetchDescription:`Dies sind die Modelle, die dieser Anbieter zur Verfügung hat. Geprüfte Modelle bilden die Liste.`,fetchSearch:`Modelle suchen`,fetchNoMatches:`Keine passenden Modelle.`,fetchSelectAll:`Alles auswählen`,fetchDeselectAll:`Alle abwählen`,fetchAdopt:`Liste aktualisieren`,fetchKeepOne:`Lassen Sie mindestens ein Modell überprüft.`,customTag:`Benutzerdefiniert`,customRoute:`Anbieter-ID`,customRouteHint:`Bezeichner in Kleinbuchstaben, beginnend mit einem Buchstaben, der diesen Anbieter in Anfragen und als Anmeldeinformationsname eindeutig benennt.`,customRouteInvalid:`Beginnen Sie mit einem Kleinbuchstaben; dann Kleinbuchstaben, Ziffern und Bindestriche.`,customRouteTaken:`Ein Anbieter verwendet diese ID bereits.`,customDisplayName:`Anzeigename`,customApi:`API-Protokoll`,customApiUnset:`Nicht ausgewählt`,protocolOpenAiCompletions:`OpenAI-Chat-Abschlüsse`,protocolOpenAiResponses:`OpenAI-Antworten`,protocolAnthropicMessages:`Anthropische Botschaften`,protocolGemini:`Gemini API`,customNeedsBaseUrl:`Ein benutzerdefinierter Anbieter benötigt eine Basis-URL.`,customBaseUrlInvalid:`Geben Sie eine gültige HTTP- oder HTTPS-URL ein.`,customNeedsModels:`Ein benutzerdefinierter Anbieter benötigt mindestens ein Modell.`,customBaseUrlPlaceholder:`https://gateway.example/v1`,customAnthropicBaseUrlPlaceholder:`https://gateway.example`,customGeminiBaseUrlPlaceholder:`https://gateway.example/v1beta`,settingsPathUnresolvable:`Unauflösbarer Einstellungspfad`,create:`Anbieter erstellen`,creating:`Erstellen…`,welcomeTitle:`Vorschauhinweis`,welcomeBody:`DeepSeek Harness 0.2 befindet sich noch in der Vorschau und viele Bereiche müssen weiter verbessert und verfeinert werden. Wir freuen uns über Feedback und Vorschläge aller Entwickler und Benutzer. Die neue Desktop-App richtet sich nun an ein breites Nutzerspektrum, während entwicklerbezogene erweiterte Funktionen in den Einstellungen aktiviert werden können. Es wird erwartet, dass die Produktfunktionen und Plugin-APIs von DeepSeek Harness ihre schnelle Iteration und Weiterentwicklung fortsetzen und sich im Laufe der Zeit allmählich stabilisieren. Wir heißen jeden willkommen, seine Ideen mit DeepSeek Harness zum Leben zu erwecken und sich an der Community zu beteiligen, um das Plugin-Ökosystem zu bereichern.`,welcomeContinue:`Weiter`,welcomeError:`Die Bestätigung konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.`,onboardingTitle:`Fügen Sie einen API-Schlüssel hinzu, um loszulegen`,onboardingDescription:`Konfigurieren Sie den offiziellen DeepSeek-Anbieter, um mit der Erstellung zu beginnen.`,onboardingLater:`Später konfigurieren`,onboardingSave:`Speichern und fortfahren`,onboardingSaving:`Speichern…`,keyRequired:`Geben Sie einen API-Schlüssel ein, um fortzufahren.`};const ru={nav:`Модели`,deepSeekAccount:`DeepSeek Аккаунт`,title:`Модели`,intro:`Введите ключи API, чтобы использовать модели следующих поставщиков.`,edit:`Редактировать`,editProvider:`Редактировать {provider}`,remove:`Удалить`,removeProvider:`Удалить {provider}`,deleteTitle:`Удалить {provider}?`,deleteDescription:`Удаление {provider} удаляет его конфигурацию. Любые учетные данные, которые он использует, управляются где-то еще и будут сохранены.`,deleteDescriptionWithCredential:`Удаление {provider} удаляет его конфигурацию и сохраненный ключ API.`,deleteConfirm:`Удалить {provider}`,deleting:`Удаление {provider}…`,add:`Добавить поставщика моделей`,addMode:`Как добавить`,addCatalog:`Сторонний поставщик моделей`,addCustom:`Пользовательская модель API`,addCatalogHint:`Выберите OpenAI, Anthropic, Kimi или другого провайдера из встроенного каталога и введите его ключ API.`,addCustomHint:`Подключите реле, автономный сервер или любую другую конечную точку, совместимую с OpenAI, Anthropic или Gemini, по ее базовому URL-адресу, протоколу и модели.`,addCatalogExhausted:`Каждый поставщик каталога уже настроен.`,addCustomUnavailable:`Протокол API недоступен для объявления.`,provider:`Поставщик`,close:`Закрыть`,cancel:`Отмена`,apply:`Применить`,applying:`Применение…`,savedProvider:`Сохранено {provider}.`,credentialConfigured:`Ключ API настроен`,credentialMissing:`Ключ API отсутствует`,accountSignedIn:`Вошёл в систему`,readOnly:`В этом развертывании документ настроек доступен только для чтения.`,loadFailed:`Не удалось загрузить каталог поставщика`,conflict:`Кто-то другой изменил эти настройки, пока эта карточка была открыта. Закройте его и откройте снова, чтобы редактировать текущие значения.`,modelsGuide:`Руководство по настройке моделей`,modelsGuideUrl:`https://deepseek-harness.github.io/deepseek-harness/en/guide/providers`,retry:`Повторить`,keyInput:`Ключ API`,keyReveal:`Показать секрет`,keyHide:`Скрыть секрет`,keyPlaceholder:`Введите свой ключ API`,keyReplacementPlaceholder:`Введите новый API-ключ`,keyReplace:`Заменить API-ключ`,keyClear:`Удалить API-ключ`,keyPlaceholderFallback:`Оставьте пустым, чтобы использовать env в качестве аутентификации ({hint})`,keyRemovePending:`Примените, чтобы удалить сохранённый API-ключ и использовать аутентификацию из окружения.`,keyRemoveApplied:`Ключ удалён. Примените ещё раз для завершения настройки; удаление нельзя отменить.`,keyFallbackMissing:`Переменная Env не обнаружена. Введите ключ API или настройте {hint} в своей среде.`,keyFallbackDetected:`Обнаружена переменная Env. ({hint})`,keyFallbackDetectedHidden:`Обнаружена переменная Env.`,keyFallbackUnchecked:`Статус экологической сертификации не подтвержден.`,keyHelp:`Сохраненные учетные данные используются в первую очередь. Здесь показаны резервные варианты среды в порядке: {env}. Источниками являются среда запуска, $cwd/.env, затем $DSH_HOME/.env.`,authHelp:`Детали аутентификации`,customized:`Дополнительные настройки`,baseUrl:`Базовый URL`,baseUrlDefault:`Нет конечной точки по умолчанию`,baseUrlEnvironment:`Конфигурация конечной точки поставщика: {env}.`,baseUrlConfigured:`Конечная точка, настроенная поставщиком`,baseUrlPlaceholder:`{url}`,deepSeekBaseUrl:`https://api.deepseek.com/anthropic (по умолчанию используется DEEPSEEK_BASE_URL)`,deepSeekEndpointHint:`Используйте конечную точку API, совместимую с антропными сообщениями.`,retryPolicy:`Политика повторных попыток`,retryModeDefault:`По умолчанию ({mode})`,retryModeNormal:`Временные ошибки`,retryModeAlways:`Любые ошибки`,retryAlwaysHint:`Неудачные запросы повторяются до успеха или до остановки хода.`,retryMaxRetries:`Макс. число повторов`,retryCodes:`Коды ошибок`,retryCodeEmptyResponse:`Пустой ответ`,retryCodeInvalidToolArguments:`Недопустимые аргументы инструмента`,retryCodeRateLimit:`Лимит запросов`,retryCodeServer:`Ошибка сервера`,retryCodeTimeout:`Тайм-аут`,retryCodeTransport:`Ошибка сети`,retryCodeStreamClosed:`Поток прерван`,retryCodeMalformedResponse:`Некорректный ответ`,retryCodeQuota:`Квота исчерпана`,retryCodeCustom:`Пользовательский код ошибки`,retryCodeAdd:`Добавить`,retryInitialDelay:`Начальная задержка (ms)`,retryMaxDelay:`Макс. задержка (ms)`,retryJitter:`Коэффициент джиттера`,retryBackoff:`Отсрочка`,retryValueNumber:`Введите число.`,retryValueInteger:`Введите целое число.`,retryValuePositive:`Должно быть больше 0.`,retryValueMin:`Должно быть не меньше {min}.`,retryValueMax:`Должно быть не больше {max}.`,retryCodesInvalid:`Коды ошибок должны быть непустым текстом.`,retryCodesDuplicate:`Каждый код ошибки может встречаться только один раз.`,retryDelayOrder:`Начальная задержка не может превышать максимальную.`,models:`Модели`,modelsInherited:`Используются все модели встроенного каталога. После выбора или добавления моделей предлагаются только модели из списка.`,modelsCustomized:`Настроено`,resetModels:`Восстановить настройки по умолчанию`,model:`Модель`,modelId:`Идентификатор модели`,modelName:`Отображаемое имя`,modelNamePlaceholder:`Использует идентификатор модели, когда он пуст`,contextWindow:`Контекстное окно`,contextWindowPlaceholder:`Использует поставщика по умолчанию`,maxTokens:`Максимальное количество выходных токенов`,maxTokensPlaceholder:`Использует поставщика по умолчанию`,modelAdvanced:`Варианты модели`,modelInputTypes:`Типы ввода`,modelInputText:`Текст`,modelInputImage:`Изображение`,modelReasoning:`Уровни рассуждения`,modelReasoningLevel:`Уровень`,modelReasoningValue:`Значение API`,modelReasoningHelp:`Об уровнях рассуждения`,modelReasoningHelpText:`Значение API передаётся в поле уровня рассуждений запроса, например reasoning_effort у OpenAI. По умолчанию используется название уровня; если документация API поставщика модели указывает другое значение, используйте его. Добавляйте «Выкл.» только если модель умеет отключать рассуждения; значение не требуется, а уже записанное в конфигурации значение сохраняется и отправляется.`,modelReasoningNeedsLevel:`Добавьте хотя бы один уровень помимо «Выкл.» или отключите уровни рассуждения.`,modelReasoningValueRequired:`Для каждого уровня, кроме Off, требуется значение API, и ни одно значение не может быть пустым.`,modelReasoningLevelsOnly:`Этот протокол API принимает только уровни minimal, low, medium, high и xhigh, и значение API у каждого должно совпадать с названием уровня. Измените или удалите остальные уровни.`,modelReasoningAdd:`Добавить уровень`,modelReasoningRemove:`Удалить уровень`,modelReasoningOffValuePlaceholder:`Отключает рассуждения`,addModel:`Добавить модель`,removeModel:`Удалить модель`,modelsEmpty:`В селекторе не будут показаны модели. Неуказанные идентификаторы по-прежнему можно отправлять напрямую.`,keyBlank:`Введите ключ API или оставьте поле пустым, чтобы сохранить сохраненный.`,keyBlankNew:`Введите ключ API или оставьте поле пустым, если этот провайдер выполняет аутентификацию другим способом.`,keyIllegalCharacters:`Этот ключ API имеет недопустимый формат. Пожалуйста, проверьте это.`,modelIdRequired:`Требуется идентификатор модели.`,modelIdDuplicate:`Идентификатор модели должен быть уникальным.`,modelNameInvalid:`Отображаемое имя не может быть пустым.`,modelContextInvalid:`Контекстное окно должно иметь положительное значение, например 131072, 256K или 1M.`,modelMaxTokensInvalid:`Максимальное количество выходных токенов должно иметь положительное значение, например 8192, 64K или 1M.`,advancedHint:`Остальные поля находятся в файле cordis.patch.yml; отредактируйте этот раздел напрямую.`,modelCapacityInvalid:`Емкость должна быть числом, возможно с суффиксом K или M.`,modelDuplicate:`Каждый идентификатор модели может появиться один раз.`,fetchModels:`Получить доступные модели`,fetching:`Спросил у провайдера...`,fetchNeedsBaseUrl:`Сначала введите базовый URL-адрес, а затем извлеките его.`,fetchEmpty:`Поставщик не указал моделей. Добавьте их вручную.`,fetchTitle:`Выберите модели`,fetchDescription:`Это модели, доступные у этого поставщика. Проверенные модели составляют список.`,fetchSearch:`Поиск моделей`,fetchNoMatches:`Нет подходящих моделей.`,fetchSelectAll:`Выбрать все`,fetchDeselectAll:`Отменить выбор всех`,fetchAdopt:`Обновить список`,fetchKeepOne:`Проверьте хотя бы одну модель.`,customTag:`Пользовательский`,customRoute:`Идентификатор поставщика`,customRouteHint:`Идентификатор в нижнем регистре, начинающийся с буквы, который уникально называет этого поставщика в запросах и в качестве его учетного имени.`,customRouteInvalid:`Начните со строчной буквы; затем строчные буквы, цифры и тире.`,customRouteTaken:`Поставщик уже использует этот идентификатор.`,customDisplayName:`Отображаемое имя`,customApi:`Протокол API`,customApiUnset:`Не выбрано`,protocolOpenAiCompletions:`Завершения чата OpenAI`,protocolOpenAiResponses:`Ответы OpenAI`,protocolAnthropicMessages:`Антропные сообщения`,protocolGemini:`Gemini API`,customNeedsBaseUrl:`Пользовательскому поставщику нужен базовый URL-адрес.`,customBaseUrlInvalid:`Введите действительный URL-адрес HTTP или HTTPS.`,customNeedsModels:`Пользовательскому поставщику нужна хотя бы одна модель.`,customBaseUrlPlaceholder:`https://gateway.example/v1`,customAnthropicBaseUrlPlaceholder:`https://gateway.example`,customGeminiBaseUrlPlaceholder:`https://gateway.example/v1beta`,settingsPathUnresolvable:`неразрешимый путь настроек`,create:`Создать поставщика`,creating:`Создание…`,welcomeTitle:`Уведомление о предварительном просмотре`,welcomeBody:`DeepSeek Harness 0.2 все еще находится в предварительной версии, и многие области нуждаются в дальнейшем улучшении и доработке. Мы приветствуем отзывы и предложения от всех разработчиков и пользователей. Новое настольное приложение теперь ориентировано на широкий круг пользователей, а расширенные функции, связанные с разработчиком, можно включить в настройках. Ожидается, что функции продукта DeepSeek Harness и API-интерфейсы плагинов будут продолжать быстро меняться и развиваться и со временем будут постепенно стабилизироваться. 

Мы надеемся изучить пределы интеллекта вместе с пользователями и разработчиками по всему миру, опираясь на многоразовую и компонуемую инфраструктуру с открытым исходным кодом. Мы приглашаем всех воплотить свои идеи в жизнь с помощью DeepSeek Harness и принять участие в сообществе, чтобы обогатить экосистему плагинов.`,welcomeContinue:`Продолжить`,welcomeError:`Не удалось сохранить подтверждение. Пожалуйста, попробуйте еще раз.`,onboardingTitle:`Добавьте ключ API, чтобы начать работу.`,onboardingDescription:`Настройте официального поставщика DeepSeek, чтобы начать сборку.`,onboardingLater:`Настроить позже`,onboardingSave:`Сохранить и продолжить`,onboardingSaving:`Сохранение…`,keyRequired:`Введите ключ API, чтобы продолжить.`};const pt={nav:`Modelos`,deepSeekAccount:`DeepSeek Conta`,title:`Modelos`,intro:`Insira suas chaves API para usar modelos dos seguintes fornecedores.`,edit:`Editar`,editProvider:`Editar {provider}`,remove:`Excluir`,removeProvider:`Excluir {provider}`,deleteTitle:`Excluir {provider}?`,deleteDescription:`Excluir {provider} remove sua configuração. Qualquer credencial usada é gerenciada em outro lugar e será mantida.`,deleteDescriptionWithCredential:`A exclusão de {provider} remove sua configuração e a chave API armazenada.`,deleteConfirm:`Excluir {provider}`,deleting:`Excluindo {provider}…`,add:`Adicionar provedor de modelo`,addMode:`Como adicionar`,addCatalog:`Provedor de modelo terceirizado`,addCustom:`Modelo personalizado API`,addCatalogHint:`Escolha OpenAI, Anthropic, Kimi ou outro provedor no catálogo integrado e insira sua chave API.`,addCustomHint:`Conecte um retransmissor, um servidor auto-hospedado ou qualquer outro endpoint compatível com OpenAI, Anthropic ou Gemini por meio de URL, protocolo e modelos básicos.`,addCatalogExhausted:`Cada provedor de catálogo já está configurado.`,addCustomUnavailable:`Nenhum protocolo API está disponível para declaração.`,provider:`Provedor`,close:`Fechar`,cancel:`Cancelar`,apply:`Aplicar`,applying:`Aplicando…`,savedProvider:`Salvo {provider}.`,credentialConfigured:`API chave configurada`,credentialMissing:`API chave faltando`,accountSignedIn:`Conectado`,readOnly:`O documento de configurações é somente leitura nesta implantação.`,loadFailed:`Falha ao carregar o diretório do provedor`,conflict:`Outra pessoa alterou essas configurações enquanto este cartão estava aberto. Feche-o e abra-o novamente para editar os valores atuais.`,modelsGuide:`Guia de configuração de modelos`,modelsGuideUrl:`https://deepseek-harness.github.io/deepseek-harness/en/guide/providers`,retry:`Tentar novamente`,keyInput:`API chave`,keyReveal:`Mostrar segredo`,keyHide:`Ocultar segredo`,keyPlaceholder:`Insira sua chave API`,keyReplacementPlaceholder:`Insira uma nova chave de API`,keyReplace:`Substituir chave de API`,keyClear:`Limpar chave de API`,keyPlaceholderFallback:`Deixe em branco para usar env como autenticação ({hint})`,keyRemovePending:`Aplique para limpar a chave API salva e usar a autenticação do ambiente.`,keyRemoveApplied:`Chave apagada. Aplique novamente para concluir as configurações; a exclusão não pode ser desfeita.`,keyFallbackMissing:`Env var não detectado. Insira uma chave API ou configure {hint} em seu ambiente.`,keyFallbackDetected:`Variável de ambiente detectada. ({hint})`,keyFallbackDetectedHidden:`Variável de ambiente detectada.`,keyFallbackUnchecked:`O status da credencial ambiental não foi confirmado.`,keyHelp:`As credenciais salvas são usadas primeiro. Fallbacks de ambiente mostrados aqui, em ordem: {env}. As fontes são o ambiente de inicialização, $cwd/.env e, em seguida, $DSH_HOME/.env.`,authHelp:`Detalhes de autenticação`,customized:`Configurações avançadas`,baseUrl:`URL base`,baseUrlDefault:`Nenhum endpoint padrão`,baseUrlEnvironment:`Configuração do endpoint do provedor: {env}`,baseUrlConfigured:`Endpoint configurado pelo provedor`,baseUrlPlaceholder:`{url}`,deepSeekBaseUrl:`https://api.deepseek.com/anthropic (padrão para usar DEEPSEEK_BASE_URL)`,deepSeekEndpointHint:`Use um endpoint API compatível com Anthropic Messages.`,retryPolicy:`Política de novas tentativas`,retryModeDefault:`Padrão ({mode})`,retryModeNormal:`Erros transitórios`,retryModeAlways:`Todos os erros`,retryAlwaysHint:`As solicitações com falha são repetidas até terem sucesso ou até o turno ser interrompido.`,retryMaxRetries:`Máx. de novas tentativas`,retryCodes:`Códigos de erro`,retryCodeEmptyResponse:`Resposta vazia`,retryCodeInvalidToolArguments:`Argumentos de ferramenta inválidos`,retryCodeRateLimit:`Limite de taxa`,retryCodeServer:`Erro do servidor`,retryCodeTimeout:`Tempo esgotado`,retryCodeTransport:`Erro de rede`,retryCodeStreamClosed:`Fluxo encerrado cedo`,retryCodeMalformedResponse:`Resposta malformada`,retryCodeQuota:`Cota esgotada`,retryCodeCustom:`Código de erro personalizado`,retryCodeAdd:`Adicionar`,retryInitialDelay:`Atraso inicial (ms)`,retryMaxDelay:`Atraso máximo (ms)`,retryJitter:`Proporção de jitter`,retryBackoff:`Backoff`,retryValueNumber:`Insira um número.`,retryValueInteger:`Insira um número inteiro.`,retryValuePositive:`Deve ser maior que 0.`,retryValueMin:`Deve ser no mínimo {min}.`,retryValueMax:`Deve ser no máximo {max}.`,retryCodesInvalid:`Os códigos de erro devem ser texto não vazio.`,retryCodesDuplicate:`Cada código de erro só pode aparecer uma vez.`,retryDelayOrder:`O atraso inicial não pode exceder o atraso máximo.`,models:`Modelos`,modelsInherited:`Todos os modelos do catálogo integrado estão em uso. Depois de escolher ou adicionar modelos, só os da lista são oferecidos.`,modelsCustomized:`Personalizado`,resetModels:`Restaurar padrões`,model:`Modelo`,modelId:`ID do modelo`,modelName:`Nome de exibição`,modelNamePlaceholder:`Usa o ID do modelo quando vazio`,contextWindow:`Janela de contexto`,contextWindowPlaceholder:`Usa o padrão do provedor`,maxTokens:`Máximo de tokens de saída`,maxTokensPlaceholder:`Usa o padrão do provedor`,modelAdvanced:`Opções de modelo`,modelInputTypes:`Tipos de entrada`,modelInputText:`Texto`,modelInputImage:`Imagem`,modelReasoning:`Níveis de raciocínio`,modelReasoningLevel:`Nível`,modelReasoningValue:`valor API`,modelReasoningHelp:`Sobre níveis de raciocínio`,modelReasoningHelpText:`O valor da API é enviado no campo de esforço de raciocínio da solicitação, como reasoning_effort da OpenAI. Por padrão, usa-se o nome do nível; se a documentação da API do provedor do modelo especificar outro valor, use-o. Adicione Desativado apenas se o modelo puder desligar o raciocínio; ele não exige valor, e qualquer valor já salvo na configuração é mantido e enviado.`,modelReasoningNeedsLevel:`Adicione pelo menos um nível além de Desativado ou desative os níveis de raciocínio.`,modelReasoningValueRequired:`Cada nível além de Desligado precisa de um valor API e nenhum valor pode ficar vazio.`,modelReasoningLevelsOnly:`Este protocolo de API aceita apenas os níveis minimal, low, medium, high e xhigh, cada um com o nome do nível como valor da API. Altere ou remova os outros níveis.`,modelReasoningAdd:`Adicionar nível`,modelReasoningRemove:`Excluir nível`,modelReasoningOffValuePlaceholder:`Desativa o raciocínio`,addModel:`Adicionar modelo`,removeModel:`Excluir modelo`,modelsEmpty:`Nenhum modelo será mostrado no seletor. IDs não listados ainda podem ser enviados diretamente.`,keyBlank:`Insira a chave API ou deixe o campo vazio para manter a chave armazenada.`,keyBlankNew:`Insira a chave API ou deixe o campo vazio se este provedor autenticar de outra forma.`,keyIllegalCharacters:`Esta chave API não está em um formato válido. Por favor, verifique.`,modelIdRequired:`O ID do modelo é obrigatório.`,modelIdDuplicate:`O ID do modelo deve ser exclusivo.`,modelNameInvalid:`O nome de exibição não pode ficar vazio.`,modelContextInvalid:`A janela de contexto deve ter uma contagem positiva, como 131072, 256K ou 1M.`,modelMaxTokensInvalid:`Os tokens de saída máximos devem ter uma contagem positiva, como 8192, 64K ou 1M.`,advancedHint:`Outros campos residem em cordis.patch.yml; edite essa seção diretamente.`,modelCapacityInvalid:`Uma capacidade deve ser um número, opcionalmente com o sufixo K ou M.`,modelDuplicate:`Cada ID de modelo pode aparecer uma vez.`,fetchModels:`Buscar modelos disponíveis`,fetching:`Perguntando ao provedor…`,fetchNeedsBaseUrl:`Insira o URL base primeiro e depois busque.`,fetchEmpty:`O fornecedor não listou nenhum modelo. Adicione-os manualmente.`,fetchTitle:`Escolha modelos`,fetchDescription:`Estes são os modelos que este fornecedor tem disponíveis. Os modelos verificados compõem a lista.`,fetchSearch:`Pesquisar modelos`,fetchNoMatches:`Não há modelos correspondentes.`,fetchSelectAll:`Selecionar tudo`,fetchDeselectAll:`Desmarcar tudo`,fetchAdopt:`Lista de atualização`,fetchKeepOne:`Mantenha pelo menos um modelo verificado.`,customTag:`Personalizado`,customRoute:`ID do provedor`,customRouteHint:`Identificador minúsculo, começando com uma letra, que nomeia exclusivamente esse provedor nas solicitações e como seu nome de credencial.`,customRouteInvalid:`Comece com uma letra minúscula; em seguida, letras minúsculas, dígitos e travessões.`,customRouteTaken:`Um provedor já usa esse ID.`,customDisplayName:`Nome de exibição`,customApi:`API protocolo`,customApiUnset:`Não selecionado`,protocolOpenAiCompletions:`Conclusões do bate-papo OpenAI`,protocolOpenAiResponses:`Respostas OpenAI`,protocolAnthropicMessages:`Mensagens Antrópicas`,protocolGemini:`Gemini API`,customNeedsBaseUrl:`Um provedor personalizado precisa de um URL base.`,customBaseUrlInvalid:`Insira um URL HTTP ou HTTPS válido.`,customNeedsModels:`Um provedor personalizado precisa de pelo menos um modelo.`,customBaseUrlPlaceholder:`https://gateway.example/v1`,customAnthropicBaseUrlPlaceholder:`https://gateway.example`,customGeminiBaseUrlPlaceholder:`https://gateway.example/v1beta`,settingsPathUnresolvable:`caminho de configurações insolúveis`,create:`Criar provedor`,creating:`Criando…`,welcomeTitle:`Aviso de visualização`,welcomeBody:`DeepSeek Harness 0.2 ainda está em versão prévia e muitas áreas precisam de melhorias e refinamentos contínuos. Agradecemos comentários e sugestões de todos os desenvolvedores e usuários. O novo aplicativo de desktop agora é direcionado a uma ampla gama de usuários, enquanto recursos avançados relacionados ao desenvolvedor podem ser habilitados nas configurações. Espera-se que os recursos do produto e as APIs de plug-in do DeepSeek Harness continuem com rápida iteração e evolução e se estabilizem gradualmente ao longo do tempo.

Esperamos explorar os limites da inteligência junto com usuários e desenvolvedores em todo o mundo, desenvolvendo uma infraestrutura de código aberto, reutilizável e combinável. Convidamos todos a dar vida às suas ideias com DeepSeek Harness e participar da comunidade para enriquecer o ecossistema de plug-ins.`,welcomeContinue:`Continuar`,welcomeError:`A confirmação não pôde ser salva. Por favor, tente novamente.`,onboardingTitle:`Adicione uma chave API para começar`,onboardingDescription:`Configure o provedor DeepSeek oficial para começar a compilar.`,onboardingLater:`Configurar mais tarde`,onboardingSave:`Salvar e continuar`,onboardingSaving:`Salvando…`,keyRequired:`Insira uma chave de API para continuar.`};const NS=`settings.models`;const ABSENT_CREDENTIAL_ONBOARDING=true;function refreshIfLoaded(controller){if(controller.store.getSnapshot().status===`idle`)return;controller.load()}const inject=[`slots`,`locale`,`remote`,`remote.credentials`,`remote.llm`,`remote.settings`,`remote.models`,`configForms`,`settingsSchema`];function apply(ctx,config){const nativeShell=`dshDesktop`in globalThis;const automatic={getSnapshot:()=>!nativeShell&&(config.credentialOnboarding.get()??ABSENT_CREDENTIAL_ONBOARDING),subscribe:listener=>config.credentialOnboarding.subscribe(listener)};ctx.effect(()=>ctx.locale.register(NS,{zh,en,ja,es,fr,de,ru,pt}),`ui-settings-models: copy dictionaries`);const schema=createSettingsSchemaOperations(ctx.settingsSchema);const operations=createModelsOperations(ctx);const controller=new ModelsSettingsStore(ctx,schema,ctx.configForms.describe());const t=ctx.locale.bind(NS);const injected=()=>({controller,hooks:{snapshot:controller.store},operations,schema,t});const deepSeekOnboardingInjected=()=>({track:(name,attributes)=>ctx.get(`productAnalytics`)?.track(name,attributes),controller,hooks:{models:controller.store,automatic},operations,schema,t});const welcomeController=new WelcomeNoticeStore(ctx.configForms.get(WELCOME_NOTICE_SETTINGS_NAMESPACE));const welcomeInjected=()=>({controller:welcomeController,hooks:{welcome:welcomeController.store},t});ctx.effect(()=>{const refreshModels=()=>{refreshIfLoaded(controller)};const disposers=[ctx.remote.$on(`settings/document-updated`,()=>{refreshModels()}),ctx.remote.$on(`credentials/record-updated`,refreshModels),ctx.remote.$on(`credentials/reference-updated`,refreshModels),ctx.remote.$on(`llm/adapters-updated`,refreshModels),ctx.on(`connection/reset`,refreshModels)];return()=>{welcomeController.dispose();for(const dispose of disposers)dispose()}},`ui-settings-models: pushed invalidations`);ctx.slots.inject(`settings.section`,()=>ctx.slots.register({name:`settings.section`,id:`models`,order:10,label:()=>t(`nav`),inject:injected,children:{"settings.models.provider-card":{kind:`keyed`,scope:`root`},"settings.models.footer":{kind:`list`,scope:`root`}}},ModelsSection));if(!nativeShell)ctx.slots.inject(`settings.onboarding`,()=>ctx.slots.register({name:`settings.onboarding`,id:`welcome-notice`,order:-100,inject:welcomeInjected},WelcomeNotice));ctx.slots.inject(`settings.onboarding`,()=>ctx.slots.register({name:`settings.onboarding`,id:`deepseek-official`,children:{"settings.models.sign-in":{kind:`single`,scope:`root`}},order:0,inject:deepSeekOnboardingInjected},DeepSeekOnboardingDialog))}exports.apply=apply;exports.inject=inject;exports.refreshIfLoaded=refreshIfLoaded;exports.__ModelsSection=ModelsSection;exports.__ModelsSettingsStore=ModelsSettingsStore;exports.__createModelsOperations=createModelsOperations;exports.__zh=zh;exports.__en=en;return module.exports
		};
		const rcRequire = (id) => {
			if (id === "react/jsx-runtime" || id === "react") return platformRequire(id);
			if (id === "@deepseek-ai/dsh-client-ui-primitives/client") return rcPrimitives;
			if (id === "@deepseek-ai/dsh-client-store") return rcStore;
			throw new Error(`ui-settings-models-rc: unexpected require(${JSON.stringify(id)})`);
		};
		const exportsObject = innerFactory(rcRequire);
		if (typeof document !== "undefined") {
			let style = document.querySelector('style[data-dsh-rc-models="official"]');
			if (!style) {
				style = document.createElement("style");
				style.dataset.dshRcModels = "official";
				style.dataset.plugin = "@deepseek-ai/dsh-client-ui-settings-models";
				document.head.append(style);
			}
			style.textContent = ".tUAPGa_section{max-width:720px;color:var(--dsw-alias-label-primary);flex-direction:column;gap:24px;display:flex}.tUAPGa_title{color:var(--dsw-alias-label-primary);margin:0;font-size:16px;font-weight:500;line-height:24px}.tUAPGa_intro{color:var(--dsw-alias-label-tertiary);margin:0;font-size:14px;line-height:22px}.tUAPGa_notice{color:var(--dsw-alias-state-warn-label);margin:0;font-size:12px;line-height:18px}.tUAPGa_savedNotice{color:var(--dsw-alias-state-success-primary);margin:0;font-size:12px;line-height:18px}.tUAPGa_rows{flex-direction:column;gap:12px;margin:0;padding:0;list-style:none;display:flex}.tUAPGa_rowCard{border:.5px solid var(--dsw-alias-settings-card-stroke);background:var(--dsw-alias-settings-card-fill);border-radius:var(--dsw-radius-xl);flex-direction:column;gap:16px;padding:12px 14px;display:flex}.tUAPGa_rowCardOpen{background:var(--dsw-alias-bg-module-platform);border-color:#0000;padding:14px 16px}.tUAPGa_rowHead{align-items:center;gap:10px;min-height:28px;display:flex}.tUAPGa_rowIdentity{flex-wrap:wrap;align-items:center;gap:2px 6px;min-width:0;display:inline-flex}.tUAPGa_rowName{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:500;line-height:22px}.tUAPGa_rowTag{border:.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-xs);color:var(--dsw-alias-label-secondary);flex:none;padding:1px 6px;font-size:11px;line-height:16px}.tUAPGa_credentialDot{box-sizing:border-box;corner-shape:round;border-radius:50%;flex:none;width:8px;height:8px;display:inline-block}.tUAPGa_credentialDotConfigured{background:var(--dsw-alias-state-success-primary)}.tUAPGa_credentialDotMissing{background:var(--dsw-alias-state-error-primary)}.tUAPGa_credentialMissing{color:var(--dsw-alias-state-error-primary);flex:none;align-items:center;gap:6px;font-size:12px;line-height:18px;display:inline-flex}.tUAPGa_accountStatus{color:var(--dsw-alias-state-success-primary);flex:none;align-items:center;gap:6px;font-size:13px;line-height:20px;display:inline-flex}.tUAPGa_rowActions{align-items:center;gap:4px;margin-left:auto;display:inline-flex}.tUAPGa_primaryButton,.tUAPGa_secondaryButton,.tUAPGa_addButton{box-sizing:border-box;border-radius:var(--dsw-radius-md);height:36px;font:inherit;cursor:pointer;border:none;justify-content:center;align-items:center;gap:4px;padding:0 14px;font-size:14px;line-height:22px;display:inline-flex}.tUAPGa_primaryButton{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}@media (hover:hover){.tUAPGa_primaryButton:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}}.tUAPGa_secondaryButton,.tUAPGa_addButton{border:.5px solid var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary);background:0 0}@media (hover:hover){.tUAPGa_secondaryButton:hover:not(:disabled),.tUAPGa_addButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.tUAPGa_secondaryButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-solid)}}.tUAPGa_dangerButton{box-sizing:border-box;border-radius:var(--dsw-radius-md);height:36px;color:var(--dsw-alias-state-error-primary);font:inherit;cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;padding:0 14px;font-size:14px;line-height:22px;display:inline-flex}@media (hover:hover){.tUAPGa_dangerButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger)}}.tUAPGa_rowActions .tUAPGa_secondaryButton,.tUAPGa_rowActions .tUAPGa_dangerButton{border-radius:var(--dsw-radius-sm);height:28px;padding:0 10px;font-size:12px;line-height:18px}.tUAPGa_primaryButton:disabled,.tUAPGa_secondaryButton:disabled,.tUAPGa_dangerButton:disabled,.tUAPGa_addButton:disabled,.tUAPGa_textAction:disabled,.tUAPGa_addModelButton:disabled{opacity:.4;cursor:default}.tUAPGa_primaryButton:focus-visible,.tUAPGa_secondaryButton:focus-visible,.tUAPGa_dangerButton:focus-visible,.tUAPGa_addButton:focus-visible,.tUAPGa_textAction:focus-visible,.tUAPGa_addModelButton:focus-visible,.tUAPGa_iconButton:focus-visible,.tUAPGa_foldToggle:focus-visible,.tUAPGa_customizedSummary:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline:none}.tUAPGa_editor{--editor-inset:16px;--editor-end:14px;border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-module-platform);flex-direction:column;gap:14px;padding:14px 16px;display:flex}.tUAPGa_fieldPair{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:12px;display:grid}.tUAPGa_fieldPair select.tUAPGa_input{max-width:none}@media (width<=560px){.tUAPGa_fieldPair{grid-template-columns:minmax(0,1fr)}}.tUAPGa_editorHeader{align-items:baseline;gap:8px;display:flex}.tUAPGa_editorTitle{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:500;line-height:22px}.tUAPGa_editorRoute{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.tUAPGa_field{flex-direction:column;gap:6px;display:flex}.tUAPGa_fieldLabel{color:var(--dsw-alias-label-secondary);align-items:center;gap:10px;font-size:12px;font-weight:500;line-height:18px;display:inline-flex}.tUAPGa_helpButton{border:.5px solid var(--dsw-alias-border-l3);corner-shape:round;width:16px;height:16px;color:var(--dsw-alias-label-tertiary);font:inherit;text-align:center;cursor:help;background:0 0;border-radius:50%;padding:0;font-size:11px;line-height:15px}.tUAPGa_helpButton:focus-visible{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-tertiary)}@media (hover:hover){.tUAPGa_helpButton:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-tertiary)}}.tUAPGa_textAction{border-radius:var(--dsw-radius-xs);color:var(--dsw-alias-label-secondary);font:inherit;text-underline-offset:2px;cursor:pointer;background:0 0;border:none;padding:0 2px;font-size:12px;line-height:18px;text-decoration:underline}@media (hover:hover){.tUAPGa_textAction:hover:not(:disabled){color:var(--dsw-alias-label-primary)}}.tUAPGa_advancedHint{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:18px}.tUAPGa_editorFooter{flex-direction:column;gap:12px;display:flex}.tUAPGa_editorNotes{flex-direction:column;gap:4px;min-width:0;display:flex}.tUAPGa_editorNotes:empty{display:none}.tUAPGa_editorActions{justify-content:flex-end;gap:8px;display:flex}.tUAPGa_addBlock>.tUAPGa_editorFooter{margin-top:12px}.tUAPGa_editorFooterSticky{z-index:2;margin:0 calc(-1 * var(--editor-inset)) calc(-1 * var(--editor-end));padding:12px var(--editor-inset);border-top:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-module-platform);flex-flow:wrap;align-items:center;gap:8px 12px;position:sticky;bottom:0}.tUAPGa_editorFooterSticky:after{content:\"\";background:inherit;height:100vh;position:absolute;top:100%;left:0;right:0}.tUAPGa_editorFooterSticky>.tUAPGa_editorNotes{flex:200px}.tUAPGa_editorFooterSticky>.tUAPGa_editorActions{margin-left:auto}.tUAPGa_editor :is(input,select,button){scroll-margin-bottom:84px}.tUAPGa_editor[data-footer-note] :is(input,select,button){scroll-margin-bottom:224px}.tUAPGa_addBlock{flex-direction:column;gap:12px;display:flex}.tUAPGa_addActions{display:flex}.tUAPGa_addButton{border:1px dashed var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-xl);flex:1 1 0;gap:6px;min-width:180px;height:44px}.tUAPGa_addModes{flex-direction:column;align-items:flex-start;gap:8px;display:flex}.tUAPGa_addPanel{flex-direction:column;gap:14px;display:flex}.tUAPGa_addPanel[hidden]{display:none}.tUAPGa_addCard,.tUAPGa_setupCard{border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-module-platform);flex-direction:column;gap:14px;padding:14px 16px;list-style:none;display:flex}.tUAPGa_rowCardOpen,.tUAPGa_addCard,.tUAPGa_setupCard{--editor-inset:16px;--editor-end:14px;overflow:clip}.tUAPGa_rowCardOpen .tUAPGa_editor,.tUAPGa_addCard .tUAPGa_editor,.tUAPGa_setupCard .tUAPGa_editor{background:0 0;padding:0}.tUAPGa_fold{border-top:.5px solid var(--dsw-alias-border-l2);flex-direction:column;gap:12px;padding-top:12px;display:flex}.tUAPGa_foldHead{flex-wrap:wrap;align-items:center;gap:4px 8px;min-height:28px;display:flex}.tUAPGa_foldToggle,.tUAPGa_foldTitle{font:inherit;color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500;line-height:20px}.tUAPGa_foldToggle{border-radius:var(--dsw-radius-sm);cursor:pointer;background:0 0;border:none;align-items:center;gap:2px;margin-left:-4px;padding:2px 2px 2px 4px;display:inline-flex}@media (hover:hover){.tUAPGa_foldToggle:hover{background:var(--dsw-alias-interactive-bg-hover)}}.tUAPGa_foldMeta{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.tUAPGa_foldActions{align-items:center;gap:4px;margin-left:auto;display:inline-flex}.tUAPGa_foldBody{flex-direction:column;gap:12px;display:flex}.tUAPGa_foldBody[hidden]{display:none}.tUAPGa_customizedSummary{border-radius:var(--dsw-radius-sm);cursor:pointer;width:fit-content;color:var(--dsw-alias-label-secondary);align-items:center;gap:6px;margin-left:-4px;padding:2px 4px;font-size:12px;font-weight:500;line-height:18px;list-style:none;display:flex}.tUAPGa_customizedSummary::-webkit-details-marker{display:none}.tUAPGa_customizedSummary:before{content:\"\";border-bottom:1.5px solid;border-right:1.5px solid;width:5px;height:5px;transition:transform .12s;transform:rotate(-45deg)translate(-1px,-1px)}.tUAPGa_retryFold[open]>.tUAPGa_customizedSummary:before{transform:rotate(45deg)translate(-1px,-1px)}.tUAPGa_retryFold>.tUAPGa_customizedSummary{color:var(--dsw-alias-label-tertiary);font-weight:400}@media (hover:hover){.tUAPGa_customizedSummary:hover{color:var(--dsw-alias-label-primary)}}.tUAPGa_modelEmpty{border:1px dashed var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-lg);color:var(--dsw-alias-label-tertiary);margin:0;padding:12px;font-size:12px;line-height:18px}.tUAPGa_modelList{--model-row-gap:12px;gap:var(--model-row-gap);flex-direction:column;display:flex;container-type:inline-size}.tUAPGa_modelList:empty{display:none}.tUAPGa_modelEntry{border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-lg);grid-template-columns:minmax(0,1fr) minmax(0,1fr) 28px 28px;column-gap:6px;padding:6px 6px 6px 12px;display:grid;position:relative;container:tUAPGa_model-row/inline-size}.tUAPGa_modelEntry[data-invalid]:not(:has(>.tUAPGa_modelRow[data-expanded])){border-color:var(--dsw-alias-state-error-primary)}.tUAPGa_modelEntry[data-invalid]>.tUAPGa_modelRow{align-items:start}.tUAPGa_modelEntry[data-invalid]>.tUAPGa_modelRow>.tUAPGa_iconButton{margin-top:2px}.tUAPGa_modelEntry[draggable=true]{cursor:grab}.tUAPGa_modelEntry[draggable=true] .tUAPGa_iconButton{cursor:pointer}.tUAPGa_modelGrip{color:var(--dsw-alias-label-tertiary);opacity:0;pointer-events:none;display:inline-flex;position:absolute;top:50%;left:7px;transform:translateY(-50%)}.tUAPGa_modelEntry[data-dragging]>.tUAPGa_modelGrip,.tUAPGa_modelDragPreview .tUAPGa_modelGrip{opacity:1}@media (hover:hover){.tUAPGa_modelEntry:hover>.tUAPGa_modelGrip{opacity:1}}.tUAPGa_modelRow{grid-column:1/-1;grid-template-columns:subgrid;align-items:center;gap:6px;display:grid}.tUAPGa_modelSummary{grid-column:1/3;align-items:center;gap:8px;min-width:0;min-height:32px;padding-left:10px;display:flex}.tUAPGa_modelEntry:not([draggable=true]) .tUAPGa_modelSummary{cursor:pointer}.tUAPGa_modelSummaryId,.tUAPGa_modelSummaryName{text-overflow:ellipsis;white-space:nowrap;flex:0 auto;min-width:0;overflow:hidden}.tUAPGa_modelSummaryId{color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px}.tUAPGa_modelSummaryId[data-unnamed]{color:var(--dsw-alias-label-tertiary)}.tUAPGa_modelSummaryName{color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}@media (hover:hover){.tUAPGa_modelEntry:has(.tUAPGa_modelSummary:hover){background:var(--dsw-alias-interactive-bg-hover)}}.tUAPGa_modelNameLabel{display:none}@container tUAPGa_model-row (width<=440px){.tUAPGa_modelRow{grid-template-columns:minmax(0,1fr) 28px 28px}.tUAPGa_modelSummary{grid-column:1}.tUAPGa_modelSummaryName{display:none}.tUAPGa_modelRow .tUAPGa_modelName{grid-area:2/1/auto/-1;padding-top:6px}.tUAPGa_modelNameLabel{display:block}.tUAPGa_modelRow>.tUAPGa_modelAdvanced{grid-column:1/-1;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:8px}}.tUAPGa_modelEntry[data-dragging]{opacity:.5}.tUAPGa_modelEntry[data-drop-target]{z-index:1}.tUAPGa_modelDragPreview{background:var(--dsw-alias-bg-module-platform)}.tUAPGa_modelEntry:before,.tUAPGa_modelEntry:after{content:\"\";z-index:1;height:calc(var(--model-row-gap) / 2 + 1px);position:absolute;left:0;right:0}.tUAPGa_modelEntry:before{top:calc(-1 * (var(--model-row-gap) / 2 + 1px))}.tUAPGa_modelEntry:after{bottom:calc(-1 * (var(--model-row-gap) / 2 + 1px))}.tUAPGa_modelEntry[data-drop-target=before]:before,.tUAPGa_modelEntry[data-drop-target=after]:after{background:linear-gradient(55deg, transparent calc(50% - 1px), var(--dsw-alias-state-business-primary) calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px)) 0 0 / 5px 7px no-repeat, linear-gradient(125deg, transparent calc(50% - 1px), var(--dsw-alias-state-business-primary) calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px)) 0 5px / 5px 7px no-repeat, linear-gradient(var(--dsw-alias-state-business-primary) 0 0) 4px 5px / calc(100% - 4px) 2px no-repeat;height:12px}.tUAPGa_modelEntry[data-drop-target=before]:before{top:calc(-1 * (var(--model-row-gap) / 2 + 6px))}.tUAPGa_modelEntry[data-drop-target=after]:after{bottom:calc(-1 * (var(--model-row-gap) / 2 + 6px))}.tUAPGa_iconButton{box-sizing:border-box;border-radius:var(--dsw-radius-sm);width:28px;height:28px;color:var(--dsw-alias-label-tertiary);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;display:inline-flex}@media (hover:hover){.tUAPGa_iconButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}.tUAPGa_iconButton:disabled{cursor:default;opacity:.4}@media (hover:hover){.tUAPGa_iconButtonDanger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}}.tUAPGa_modelAdvanced{grid-column:1/3;grid-template-columns:subgrid;row-gap:16px;padding:16px 0 6px;display:grid}.tUAPGa_retryBody{flex-direction:column;gap:12px;margin-top:4px;display:flex}.tUAPGa_retryCodeChoices{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px 16px;display:grid}.tUAPGa_retryCodeAdd{gap:8px;margin-top:8px;display:flex}.tUAPGa_retryCount{width:max(112px,33.3333% - 5.33333px);max-width:100%}.tUAPGa_retryBackoff{grid-template-columns:repeat(auto-fit,minmax(112px,1fr));align-items:end;gap:12px 8px;padding-top:8px;display:grid}.tUAPGa_modelField{flex-direction:column;gap:6px;min-width:0;display:flex}.tUAPGa_modelInputTypes{border:none;grid-column:1/-1;min-width:0;margin:0;padding:0}.tUAPGa_modelInputTypes legend{margin-bottom:6px;padding:0}.tUAPGa_modelInputChoices{flex-wrap:wrap;align-items:center;gap:16px;min-height:32px;display:flex}.tUAPGa_modelFieldLabel{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.tUAPGa_modelReasoning{flex-direction:column;grid-column:1/-1;gap:6px;min-width:0;display:flex}.tUAPGa_modelReasoningLabel{align-items:center;gap:6px;display:inline-flex}.tUAPGa_modelReasoningHead{justify-content:space-between;align-items:center;gap:8px;display:flex}.tUAPGa_modelReasoningRow{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;align-items:center;gap:6px;display:grid}.tUAPGa_modelReasoningRow .tUAPGa_selectInput{max-width:none}.tUAPGa_modelReasoningValueInput{font-family:var(--ds-font-family-code);font-size:13px}.tUAPGa_addModelButton{box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);height:32px;color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;background:0 0;align-self:flex-start;align-items:center;gap:6px;margin-top:4px;padding:0 10px;font-size:12px;line-height:18px;display:inline-flex}@media (hover:hover){.tUAPGa_addModelButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}.tUAPGa_input{box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);width:100%;height:32px;font:inherit;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);padding:0 10px;font-size:14px;line-height:22px}select.tUAPGa_input{cursor:pointer;max-width:240px}.tUAPGa_input:focus{border-color:var(--dsw-alias-state-business-primary);outline:none}.tUAPGa_input[aria-invalid=true]{border-color:var(--dsw-alias-state-error-primary)}.tUAPGa_input::placeholder{color:var(--dsw-alias-label-tertiary)}.tUAPGa_input:disabled{opacity:.6;cursor:default}.tUAPGa_keyInput{position:relative}.tUAPGa_keyDisplay{align-items:center;gap:4px;min-height:32px;display:flex}.tUAPGa_keyDisplay .tUAPGa_iconButton{flex:none}.tUAPGa_keyDisplayValue{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px;overflow:hidden}.tUAPGa_keyInputFilled{padding-right:40px}.tUAPGa_keyToggle{border-radius:var(--dsw-radius-md);width:32px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;padding:0;display:inline-flex;position:absolute;inset:1px 1px 1px auto}@media (hover:hover){.tUAPGa_keyToggle:hover:not(:disabled){color:var(--dsw-alias-label-primary)}}.tUAPGa_keyToggle:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}.tUAPGa_keyToggle:disabled{opacity:.6;cursor:default}.tUAPGa_selectInput{appearance:none;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M3 4.5L6 7.5L9 4.5' stroke='%2381858C' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\");background-position:right 12px center;background-repeat:no-repeat;background-size:12px 12px;padding-right:32px}.tUAPGa_error{color:var(--dsw-alias-state-error-primary);margin:0;font-size:12px;line-height:18px}.tUAPGa_failure{flex-direction:column;gap:4px;min-width:0;display:flex}.tUAPGa_guideNote{margin:0;font-size:12px;line-height:18px}.tUAPGa_guideLink{color:var(--dsw-alias-link);text-decoration:none}@media (hover:hover){.tUAPGa_guideLink:hover{text-decoration:underline}}.tUAPGa_deleteDialog{width:min(480px,100%)}.tUAPGa_deleteConfirm:not(:disabled){--dsh-button-outline-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}@media (hover:hover){.tUAPGa_deleteConfirm:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger)}}.tUAPGa_hiddenLabel{clip:rect(0 0 0 0);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}@media (prefers-reduced-motion:reduce){.tUAPGa_customizedSummary:before,.tUAPGa_switchThumb{transition:none}}.tUAPGa_fetchDialog{--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);max-width:520px}.tUAPGa_candidateToolbar{align-items:center;gap:8px;margin-bottom:6px;display:flex}.tUAPGa_candidateSearch{flex:240px;min-width:0}.tUAPGa_candidateList{flex-direction:column;gap:2px;max-height:320px;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.tUAPGa_candidate{border-radius:var(--dsw-radius-md)}.tUAPGa_candidateLabel{cursor:pointer;align-items:center;gap:8px;padding:6px 8px;display:flex}.tUAPGa_candidateId{min-width:0;font-family:var(--ds-font-family-code);text-overflow:ellipsis;white-space:nowrap;flex:auto;font-size:13px;overflow:hidden}.tUAPGa_candidateEmpty{color:var(--dsw-alias-label-secondary);text-align:center;margin:24px 0;font-size:13px;line-height:20px}.tUAPGa_sectionHeader{flex-direction:column;gap:4px;display:flex}@media (pointer:coarse){.tUAPGa_input{font-size:16px}}\n.JghH2q_dialog{width:min(600px,100%);max-height:100%;padding:0}.JghH2q_content{box-sizing:border-box;flex-direction:column;min-height:0;padding:28px;display:flex;overflow-y:auto}.JghH2q_title{color:var(--dsw-alias-label-primary);outline:none;margin:0;font-size:20px;font-weight:500;line-height:28px}.JghH2q_body{margin-top:8px}@media (width<=560px){.JghH2q_content{padding:24px}}\n.swTZwa_description{color:var(--dsw-alias-label-secondary);margin:0;font-size:14px;line-height:24px}.swTZwa_editor{margin-top:24px}@media (width<=560px){.swTZwa_editor{margin-top:20px}}\n.QTR6sG_copy{color:var(--dsw-alias-label-secondary);font-size:14px;line-height:24px}.QTR6sG_copy p{margin:0}.QTR6sG_copy p+p{margin-top:12px}.QTR6sG_error{color:var(--dsw-alias-state-error-primary);margin:16px 0 0;font-size:14px;line-height:22px}.QTR6sG_actions{justify-content:flex-end;margin-top:24px;display:flex}.QTR6sG_primary{min-width:120px}@media (width<=560px){.QTR6sG_primary{width:100%}}\n/* The track is the same translucent fill the hover state uses, so it reads as\n * a place rather than a second button; the one raised part is the indicator,\n * a white pill that slides under the selected segment. Its stroke rides inside\n * the soft elevation shadow (border: 0), the way every elevated surface draws\n * its edge, so the elevation gate keeps it off the alias-border set.\n *\n * Segments are equal-width grid tracks sized to the widest label, which is\n * what lets one indicator be placed arithmetically: the tablist carries the\n * segment count and the selected index as custom properties, and the indicator\n * derives its width and offset from them instead of measuring the DOM. */\n.dshRcSegmented {\n  position: relative;\n  display: inline-grid;\n  grid-auto-flow: column;\n  grid-auto-columns: 1fr;\n  gap: 2px;\n  padding: 4px;\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.dshRcSegmentedIndicator {\n  position: absolute;\n  top: 4px;\n  left: 4px;\n  width: calc((100% - 8px - 2px * (var(--dsh-segment-count) - 1)) / var(--dsh-segment-count));\n  height: calc(100% - 8px);\n  border: 0;\n  border-radius: var(--dsw-radius-sm);\n  background: var(--dsw-alias-bg-layer-1);\n  box-shadow: var(--dsw-elevation-soft);\n  transform: translateX(calc(var(--dsh-segment-index) * (100% + 2px)));\n  transition: transform 160ms ease;\n  pointer-events: none;\n}\n\n.dshRcSegmentedTab {\n  box-sizing: border-box;\n  position: relative;\n  z-index: 1;\n  height: 28px;\n  padding: 0 16px;\n  border: 0;\n  border-radius: var(--dsw-radius-sm);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 13px;\n  line-height: 20px;\n  font-weight: 500;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: color 120ms ease;\n}\n\n.dshRcSegmentedTab[aria-selected='true'] {\n  color: var(--dsw-alias-label-primary);\n}\n\n@media (hover: hover) {\n  .dshRcSegmentedTab:hover:not(:disabled) {\n    color: var(--dsw-alias-label-primary);\n  }\n}\n\n.dshRcSegmentedTab:disabled {\n  cursor: default;\n  opacity: 0.4;\n}\n\n.dshRcSegmentedTab:focus-visible {\n  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: -2px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .dshRcSegmentedIndicator,\n  .dshRcSegmentedTab {\n    transition: none;\n  }\n}\n\n/* The on/off appearance keys off aria-checked rather than a parallel class, so\n * the visual state cannot disagree with the state assistive technology reads.\n *\n * The capsule track and circular thumb opt out of the global superellipse. */\n.dshRcSwitch {\n  box-sizing: border-box;\n  position: relative;\n  flex: 0 0 auto;\n  width: 36px;\n  height: 20px;\n  padding: 2px;\n  border: 0;\n  border-radius: 999px;\n  corner-shape: round;\n  background: var(--dsw-alias-border-l3);\n  cursor: pointer;\n}\n\n.dshRcSwitch[aria-checked='true'] {\n  background: var(--dsw-alias-brand-primary);\n}\n\n.dshRcSwitch:disabled {\n  cursor: default;\n  opacity: 0.5;\n}\n\n.dshRcSwitch:focus-visible {\n  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: 2px;\n}\n\n.dshRcSwitchThumb {\n  display: block;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  corner-shape: round;\n  background: var(--dsw-alias-label-primary-foreground);\n  transition: transform 120ms ease;\n}\n\n.dshRcSwitch[aria-checked='false'] .dshRcSwitchThumb {\n  background: var(--dsw-alias-switch-thumb);\n}\n\n.dshRcSwitch[aria-checked='true'] .dshRcSwitchThumb {\n  transform: translateX(16px);\n}\n\n.dshRcCheckbox {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 14px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-primary);\n  cursor: pointer;\n}\n\n.dshRcCheckboxControl {\n  position: relative;\n  display: inline-flex;\n  flex: none;\n}\n\n.dshRcCheckbox input {\n  appearance: none;\n  box-sizing: border-box;\n  flex: 0 0 auto;\n  width: 16px;\n  height: 16px;\n  margin: 0;\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  border-radius: var(--dsw-radius-xs);\n  background: var(--dsw-alias-bg-layer-1);\n  cursor: inherit;\n}\n\n.dshRcCheckbox input:checked,\n.dshRcCheckbox input:indeterminate {\n  border-color: var(--dsw-alias-button-primary-fill);\n  background: var(--dsw-alias-button-primary-fill);\n}\n\n.dshRcCheckboxMark {\n  position: absolute;\n  inset: 0;\n  margin: auto;\n  display: flex;\n  width: 12px;\n  height: 12px;\n  visibility: hidden;\n  pointer-events: none;\n  color: var(--dsw-alias-label-primary-foreground);\n}\n\n.dshRcCheckbox input:checked:not(:indeterminate) + .dshRcCheckboxMark {\n  visibility: visible;\n}\n\n.dshRcCheckboxDash {\n  position: absolute;\n  inset: 0;\n  margin: auto;\n  width: 8px;\n  height: 2px;\n  border-radius: 1px;\n  visibility: hidden;\n  pointer-events: none;\n  background: var(--dsw-alias-label-primary-foreground);\n}\n\n.dshRcCheckbox input:indeterminate ~ .dshRcCheckboxDash {\n  visibility: visible;\n}\n\n@media (forced-colors: active) {\n  .dshRcCheckbox input {\n    appearance: auto;\n  }\n\n  .dshRcCheckbox input:checked:not(:indeterminate) + .dshRcCheckboxMark,\n  .dshRcCheckbox input:indeterminate ~ .dshRcCheckboxDash {\n    visibility: hidden;\n  }\n}\n\n.dshRcCheckbox input:focus-visible {\n  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: 2px;\n}\n\n.dshRcCheckbox:has(input:disabled) {\n  cursor: default;\n  opacity: 0.5;\n}\n\n.dshRcAnimatedExits {\n  position: absolute;\n  inset: 0;\n  contain: strict;\n  overflow: clip;\n  pointer-events: none;\n}\n\n.dshRcRowDragPreview {\n  position: fixed;\n  top: 0;\n  pointer-events: none;\n}\n\n.dshRcRowDragPreview > :first-child {\n  box-sizing: border-box;\n  margin: 0;\n  width: 100%;\n  height: 100%;\n}\n\n.dshRcIconSvg{display:block}\n.dshRcModelsHost{width:100%;min-width:0;box-sizing:border-box}\n.dshModelWorkspace{display:flex;flex-direction:column;gap:12px}\n.dshRcModelsHost>.tUAPGa_section{max-width:720px;width:100%}\n.dshRcModelsHost .tUAPGa_sectionHeader{display:none}\n.dshModelWorkspace .tUAPGa_title{font-size:16px;font-weight:500;line-height:24px;margin:0}\n.dshModelWorkspace .tUAPGa_intro{font-size:14px;line-height:22px;color:var(--dsw-alias-label-tertiary);margin:0}";
		}
		return exportsObject;
	}
});
window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-client-ui-settings-models",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let _deepseek_ai_dsh_client_web_react = require("@deepseek-ai/dsh-client-web-react");
		let react_jsx_runtime = require("react/jsx-runtime");
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let _deepseek_ai_dsh_client_runtime_client = require("@deepseek-ai/dsh-client-runtime/client");
		let _deepseek_ai_dsh_client_schema_form = require("@deepseek-ai/dsh-client-schema-form");
		let _rc_models = require("@deepseek-ai/dsh-client-ui-settings-models-rc");
		//#region lib/types/client/apiKey.js
		/**
		* Browser-side judgement of a typed API key.
		* @module @deepseek-ai/dsh-client-ui-settings-models/apiKey
		*/
		/**
		* Twin of `normalizeApiKey` in `@deepseek-ai/dsh-llm`: printable ASCII, space
		* excluded. Client packages reference only client packages, so the charset
		* rule is mirrored here rather than imported; keep the two in step, as
		* `validateDeepSeekModels` is kept in step with the host's `catalogModel`.
		*/
		const LEGAL_API_KEY = /^[\x21-\x7E]+$/;
		/**
		* A pasted `NAME=value` environment line. Two narrowings keep real keys clear
		* of it: the name must be upper-case, so `sk-` forms break at the hyphen, and
		* the `=` must be followed by something other than another `=`, so base64
		* padding on an all-upper-case key (`ABCD==`) is not mistaken for an
		* assignment. This heuristic runs only here — a resolver applying it could
		* lock a user out of a gateway whose key legitimately takes this shape, with
		* the environment refusing it too and no way through.
		*/
		const ENV_LINE = /^[A-Z][A-Z0-9_]*=[^=]/;
		/** Whether a value is wrapped in one matching pair of quotes. */
		function isQuoted(value) {
			const first = value[0];
			if (first !== "\"" && first !== "'" && first !== "`") return false;
			return value.length > 1 && value.endsWith(first);
		}
		/**
		* Judge the key input's current value.
		*
		* An empty field is not a failure: every card opens with it empty even when a
		* key is already stored, where it means keep that one. A field holding only
		* whitespace is a failure rather than an empty field, so typed input is never
		* silently discarded.
		* @param draft - the key input's current value, untrimmed.
		* @returns the copy key for a field-level failure, or `undefined` to allow submit.
		*/
		function apiKeyFailure(draft) {
			if (draft.length === 0) return void 0;
			const value = draft.trim();
			if (value.length === 0) return "keyBlank";
			if (ENV_LINE.test(value) || isQuoted(value)) return "keyIllegalCharacters";
			if (!LEGAL_API_KEY.test(value)) return "keyIllegalCharacters";
		}
		//#endregion
		//#region \0dsh-css:D:\HermesTemp\deepseek-harness\packages\client\ui-settings-models\src\client\ModelsSection.module.css.mjs
		const css$3 = ".-\\35 oaCW_section{max-width:720px;color:var(--dsw-alias-label-primary);flex-direction:column;gap:12px;display:flex}.-\\35 oaCW_title{color:var(--dsw-alias-label-primary);margin:0;font-size:16px;font-weight:500;line-height:24px}.-\\35 oaCW_intro{color:var(--dsw-alias-label-tertiary);margin:0;font-size:14px;line-height:22px}.-\\35 oaCW_notice{color:var(--dsw-alias-state-warn-label);margin:0;font-size:12px;line-height:18px}.-\\35 oaCW_savedNotice{color:var(--dsw-alias-state-success-primary);margin:0;font-size:12px;line-height:18px}.-\\35 oaCW_rows{flex-direction:column;gap:8px;margin:12px 0 0;padding:0;list-style:none;display:flex}.-\\35 oaCW_rowCard{border:1px solid var(--dsw-alias-border-l2);border-radius:12px;flex-direction:column;gap:12px;padding:12px 14px;display:flex}.-\\35 oaCW_rowHead{align-items:center;gap:10px;display:flex}.-\\35 oaCW_rowIdentity{align-items:center;gap:6px;min-width:0;display:inline-flex}.-\\35 oaCW_rowName{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:500;line-height:22px}.-\\35 oaCW_rowTag{border:1px solid var(--dsw-alias-border-l3);color:var(--dsw-alias-label-secondary);border-radius:4px;flex:none;padding:1px 6px;font-size:11px;line-height:16px}.-\\35 oaCW_credentialDot{box-sizing:border-box;border-radius:50%;flex:none;width:8px;height:8px;display:inline-block}.-\\35 oaCW_credentialDotConfigured{background:var(--dsw-alias-state-success-primary)}.-\\35 oaCW_credentialDotMissing{background:var(--dsw-alias-state-error-primary)}.-\\35 oaCW_rowActions{align-items:center;gap:4px;margin-left:auto;display:inline-flex}.-\\35 oaCW_primaryButton,.-\\35 oaCW_secondaryButton,.-\\35 oaCW_addButton{box-sizing:border-box;height:36px;font:inherit;cursor:pointer;border:none;border-radius:18px;justify-content:center;align-items:center;gap:4px;padding:0 14px;font-size:14px;line-height:22px;display:inline-flex}.-\\35 oaCW_primaryButton{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}.-\\35 oaCW_primaryButton:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}.-\\35 oaCW_secondaryButton,.-\\35 oaCW_addButton{border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);background:0 0}.-\\35 oaCW_secondaryButton:hover:not(:disabled),.-\\35 oaCW_addButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.-\\35 oaCW_secondaryButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-solid)}.-\\35 oaCW_dangerButton{box-sizing:border-box;height:36px;color:var(--dsw-alias-state-error-primary);font:inherit;cursor:pointer;background:0 0;border:none;border-radius:18px;justify-content:center;align-items:center;padding:0 14px;font-size:14px;line-height:22px;display:inline-flex}.-\\35 oaCW_dangerButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger)}.-\\35 oaCW_rowActions .-\\35 oaCW_secondaryButton,.-\\35 oaCW_rowActions .-\\35 oaCW_dangerButton{border-radius:14px;height:28px;padding:0 10px;font-size:12px;line-height:18px}.-\\35 oaCW_primaryButton:disabled,.-\\35 oaCW_secondaryButton:disabled,.-\\35 oaCW_dangerButton:disabled,.-\\35 oaCW_addButton:disabled,.-\\35 oaCW_linkButton:disabled,.-\\35 oaCW_addModelButton:disabled{opacity:.4;cursor:default}.-\\35 oaCW_primaryButton:focus-visible,.-\\35 oaCW_secondaryButton:focus-visible,.-\\35 oaCW_dangerButton:focus-visible,.-\\35 oaCW_addButton:focus-visible,.-\\35 oaCW_linkButton:focus-visible,.-\\35 oaCW_addModelButton:focus-visible,.-\\35 oaCW_iconButton:focus-visible,.-\\35 oaCW_customizedSummary:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3);outline:none}.-\\35 oaCW_editor{background:var(--dsw-alias-bg-module-platform);border-radius:12px;flex-direction:column;gap:14px;padding:14px 16px;display:flex}.-\\35 oaCW_editorHeader{align-items:baseline;gap:8px;display:flex}.-\\35 oaCW_editorTitle{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:500;line-height:22px}.-\\35 oaCW_editorRoute{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.-\\35 oaCW_field{flex-direction:column;gap:6px;display:flex}.-\\35 oaCW_fieldLabel{color:var(--dsw-alias-label-secondary);align-items:center;gap:10px;font-size:12px;font-weight:500;line-height:18px;display:inline-flex}.-\\35 oaCW_linkButton{box-sizing:border-box;height:28px;color:var(--dsw-alias-label-tertiary);font:inherit;cursor:pointer;background:0 0;border:none;border-radius:14px;align-items:center;padding:0 10px;font-size:12px;line-height:18px;display:inline-flex}.-\\35 oaCW_linkButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}.-\\35 oaCW_advancedHint{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:18px}.-\\35 oaCW_editorActions{justify-content:flex-end;gap:8px;display:flex}.-\\35 oaCW_addBlock{flex-direction:column;gap:12px;display:flex}.-\\35 oaCW_addActions{flex-wrap:wrap;gap:10px;display:flex}.-\\35 oaCW_addButton{border:1px dashed var(--dsw-alias-border-l3);border-radius:12px;flex:1 1 0;gap:6px;min-width:180px;height:44px}.-\\35 oaCW_addCard,.-\\35 oaCW_setupCard{background:var(--dsw-alias-bg-module-platform);border-radius:12px;flex-direction:column;gap:14px;padding:14px 16px;list-style:none;display:flex}.-\\35 oaCW_addCard .-\\35 oaCW_editor,.-\\35 oaCW_setupCard .-\\35 oaCW_editor{background:0 0;padding:0}.-\\35 oaCW_customized{border-top:1px solid var(--dsw-alias-border-l2);padding-top:10px}.-\\35 oaCW_customizedSummary{cursor:pointer;width:fit-content;color:var(--dsw-alias-label-secondary);border-radius:6px;align-items:center;gap:6px;margin-left:-4px;padding:2px 4px;font-size:12px;font-weight:500;line-height:18px;list-style:none;display:flex}.-\\35 oaCW_customizedSummary::-webkit-details-marker{display:none}.-\\35 oaCW_customizedSummary:before{content:\"\";border-bottom:1.5px solid;border-right:1.5px solid;width:5px;height:5px;transition:transform .12s;transform:rotate(-45deg)translate(-1px,-1px)}.-\\35 oaCW_customized[open]>.-\\35 oaCW_customizedSummary:before{transform:rotate(45deg)translate(-1px,-1px)}.-\\35 oaCW_customizedSummary:hover{color:var(--dsw-alias-label-primary)}.-\\35 oaCW_customizedBody{flex-direction:column;gap:12px;padding-top:12px;display:flex}.-\\35 oaCW_modelCatalog{border-top:1px solid var(--dsw-alias-border-l2);flex-direction:column;gap:10px;padding-top:12px;display:flex}.-\\35 oaCW_modelCatalogHeading{flex-direction:column;gap:2px;display:flex}.-\\35 oaCW_modelCatalogTitle{color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500;line-height:18px}.-\\35 oaCW_modelCatalogMeta,.-\\35 oaCW_modelEmpty{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:18px}.-\\35 oaCW_modelList{flex-direction:column;gap:8px;display:flex}.-\\35 oaCW_modelListHead{justify-content:space-between;align-items:flex-start;gap:12px;display:flex}.-\\35 oaCW_modelEntry{border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:6px}.-\\35 oaCW_modelRow{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) auto auto auto;align-items:center;gap:6px;display:grid}.-\\35 oaCW_iconButton{box-sizing:border-box;width:28px;height:28px;color:var(--dsw-alias-label-tertiary);cursor:pointer;background:0 0;border:none;border-radius:6px;justify-content:center;align-items:center;display:inline-flex}.-\\35 oaCW_iconButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.-\\35 oaCW_iconButton:disabled{cursor:default;opacity:.4}.-\\35 oaCW_iconButtonDanger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}.-\\35 oaCW_modelAdvanced{grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;padding:8px 4px 2px;display:grid}.-\\35 oaCW_modelField{flex-direction:column;gap:4px;display:flex}.-\\35 oaCW_modelFieldLabel{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.-\\35 oaCW_modelEmpty{border:1px dashed var(--dsw-alias-border-l3);text-align:center;border-radius:8px;padding:12px}.-\\35 oaCW_addModelButton{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);height:28px;color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;background:0 0;border-radius:14px;align-self:flex-start;align-items:center;gap:4px;padding:0 10px;font-size:12px;line-height:18px;display:inline-flex}.-\\35 oaCW_addModelButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.-\\35 oaCW_input{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);width:100%;height:32px;font:inherit;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:8px;padding:0 10px;font-size:14px;line-height:22px}select.-\\35 oaCW_input{cursor:pointer;max-width:240px}.-\\35 oaCW_input:focus{border-color:var(--dsw-alias-brand-primary);outline:none}.-\\35 oaCW_input::placeholder{color:var(--dsw-alias-label-dimmed)}.-\\35 oaCW_input:disabled{opacity:.6;cursor:default}.-\\35 oaCW_selectInput{appearance:none;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M3 4.5L6 7.5L9 4.5' stroke='%2381858C' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\");background-position:right 12px center;background-repeat:no-repeat;background-size:12px 12px;padding-right:32px}.-\\35 oaCW_error{color:var(--dsw-alias-state-error-primary);margin:0;font-size:12px;line-height:18px}.-\\35 oaCW_deleteDialog{width:min(480px,100%)}.-\\35 oaCW_deleteConfirm:not(:disabled){border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}.-\\35 oaCW_deleteConfirm:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger)}.-\\35 oaCW_hiddenLabel{clip:rect(0 0 0 0);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}@media (prefers-reduced-motion:reduce){.-\\35 oaCW_customizedSummary:before{transition:none}}.-\\35 oaCW_fetchDialog{--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);max-width:520px}.-\\35 oaCW_candidateList{flex-direction:column;gap:2px;max-height:320px;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.-\\35 oaCW_candidate{border-radius:6px}.-\\35 oaCW_candidateLabel{cursor:pointer;align-items:center;gap:8px;padding:6px 8px;display:flex}.-\\35 oaCW_candidateId{font-family:var(--ds-font-family-code);overflow-wrap:anywhere;flex:auto;font-size:13px}";
		const candidateFilterCss = ".-\\35 oaCW_candidateToolbar{align-items:center;gap:8px;margin-bottom:6px;display:flex}.-\\35 oaCW_candidateSearch{flex:240px;min-width:0}.-\\35 oaCW_candidateEmpty{color:var(--dsw-alias-label-secondary);text-align:center;margin:24px 0;font-size:13px;line-height:20px}";
		const tagId$3 = "@deepseek-ai/dsh-client-ui-settings-models/ModelsSection.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$3) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-settings-models";
			tag.dataset.pluginCss = tagId$3;
			tag.textContent = css$3 + candidateFilterCss;
			document.head.appendChild(tag);
		}
		var ModelsSection_module_css_default = {
			"editorTitle": "-5oaCW_editorTitle",
			"selectInput": "-5oaCW_selectInput",
			"secondaryButton": "-5oaCW_secondaryButton",
			"editor": "-5oaCW_editor",
			"candidate": "-5oaCW_candidate",
			"candidateEmpty": "-5oaCW_candidateEmpty",
			"candidateLabel": "-5oaCW_candidateLabel",
			"fetchDialog": "-5oaCW_fetchDialog",
			"rowIdentity": "-5oaCW_rowIdentity",
			"editorHeader": "-5oaCW_editorHeader",
			"savedNotice": "-5oaCW_savedNotice",
			"credentialDot": "-5oaCW_credentialDot",
			"addActions": "-5oaCW_addActions",
			"input": "-5oaCW_input",
			"modelEntry": "-5oaCW_modelEntry",
			"modelCatalogHeading": "-5oaCW_modelCatalogHeading",
			"dangerButton": "-5oaCW_dangerButton",
			"primaryButton": "-5oaCW_primaryButton",
			"rowHead": "-5oaCW_rowHead",
			"modelCatalogMeta": "-5oaCW_modelCatalogMeta",
			"title": "-5oaCW_title",
			"rowCard": "-5oaCW_rowCard",
			"fieldLabel": "-5oaCW_fieldLabel",
			"deleteDialog": "-5oaCW_deleteDialog",
			"rowTag": "-5oaCW_rowTag",
			"section": "-5oaCW_section",
			"customizedBody": "-5oaCW_customizedBody",
			"modelListHead": "-5oaCW_modelListHead",
			"addModelButton": "-5oaCW_addModelButton",
			"addBlock": "-5oaCW_addBlock",
			"error": "-5oaCW_error",
			"candidateId": "-5oaCW_candidateId",
			"customizedSummary": "-5oaCW_customizedSummary",
			"linkButton": "-5oaCW_linkButton",
			"rowActions": "-5oaCW_rowActions",
			"iconButton": "-5oaCW_iconButton",
			"editorActions": "-5oaCW_editorActions",
			"modelCatalog": "-5oaCW_modelCatalog",
			"setupCard": "-5oaCW_setupCard",
			"candidateList": "-5oaCW_candidateList",
			"candidateSearch": "-5oaCW_candidateSearch",
			"candidateToolbar": "-5oaCW_candidateToolbar",
			"rows": "-5oaCW_rows",
			"modelRow": "-5oaCW_modelRow",
			"addCard": "-5oaCW_addCard",
			"credentialDotConfigured": "-5oaCW_credentialDotConfigured",
			"rowName": "-5oaCW_rowName",
			"iconButtonDanger": "-5oaCW_iconButtonDanger",
			"field": "-5oaCW_field",
			"modelCatalogTitle": "-5oaCW_modelCatalogTitle",
			"editorRoute": "-5oaCW_editorRoute",
			"customized": "-5oaCW_customized",
			"intro": "-5oaCW_intro",
			"notice": "-5oaCW_notice",
			"modelEmpty": "-5oaCW_modelEmpty",
			"modelList": "-5oaCW_modelList",
			"hiddenLabel": "-5oaCW_hiddenLabel",
			"credentialDotMissing": "-5oaCW_credentialDotMissing",
			"advancedHint": "-5oaCW_advancedHint",
			"modelAdvanced": "-5oaCW_modelAdvanced",
			"deleteConfirm": "-5oaCW_deleteConfirm",
			"addButton": "-5oaCW_addButton",
			"modelFieldLabel": "-5oaCW_modelFieldLabel",
			"modelField": "-5oaCW_modelField"
		};
		//#endregion
		//#region lib/types/client/EditorFooter.js
		/**
		* Render one provider card's action row.
		* @param props - the labels, commit gating, and handlers the owning card supplies.
		* @returns the cancel/commit row.
		*/
		function EditorFooter(props) {
			const { t } = props;
			return (0, react_jsx_runtime.jsxs)("div", {
				className: ModelsSection_module_css_default["editorActions"],
				children: [(0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: ModelsSection_module_css_default["secondaryButton"],
					disabled: props.busy,
					onClick: props.onCancel,
					children: t(props.cancelLabel ?? "cancel")
				}), (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: ModelsSection_module_css_default["primaryButton"],
					disabled: props.submitDisabled,
					onClick: props.onSubmit,
					children: props.busy ? t(props.submitBusyLabel) : t(props.submitLabel)
				})]
			});
		}
		//#endregion
		//#region lib/types/client/DeepSeekModelsEditor.js
		/**
		* Curated editor for the direct DeepSeek adapter's advisory model catalog.
		* The settings layer replaces `models` as one array, so the parent supplies
		* the effective inherited rows until the first edit materializes a user
		* override; reset removes that override instead of copying defaults into it.
		*/
		/** Row index encoded in an editing-buffer key. */
		function rowOf(key) {
			return Number(key.slice(0, key.indexOf(":")));
		}
		/** Accepted capacity spellings: a decimal count with an optional K/M suffix. */
		const CAPACITY_PATTERN = /^(\d+(?:\.\d+)?)([km])?$/i;
		/** Decimal suffix scales — `1M` is 1000K, matching how model capacities are quoted. */
		const CAPACITY_SCALE = {
			k: 1e3,
			m: 1e6
		};
		const KNOWN_MODEL_MAX_TOKENS = {
			"glm-5.3": 131072,
			"glm-5.3-flash": 131072
		};
		function knownModelMaxTokens(modelId) {
			return typeof modelId === "string" ? KNOWN_MODEL_MAX_TOKENS[modelId.trim().toLowerCase()] : void 0;
		}
		/**
		* Read a typed capacity, so a user can write `256K` or `1M` instead of counting
		* zeroes. The stored value stays a plain token count.
		* @param text - raw field text.
		* @returns the count; `undefined` when blank (inherit), `NaN` when unreadable
		* (rejected by {@link validateDeepSeekModels} before any write).
		*/
		function parseCapacity(text) {
			const trimmed = text.trim();
			if (trimmed.length === 0) return void 0;
			const match = CAPACITY_PATTERN.exec(trimmed);
			if (match === null) return NaN;
			const suffix = match[2]?.toLowerCase();
			const scale = suffix === "k" || suffix === "m" ? CAPACITY_SCALE[suffix] : 1;
			const scaled = Number(match[1]) * scale;
			const rounded = Math.round(scaled);
			return Math.abs(scaled - rounded) < 1e-6 ? rounded : scaled;
		}
		/**
		* Spell a stored count back in the shortest form that survives a round trip
		* through {@link parseCapacity}; a count that is not a whole number of
		* thousands stays written out.
		* @param value - stored capacity.
		* @returns the field text.
		*/
		function formatCapacity(value) {
			if (!Number.isInteger(value) || value <= 0) return String(value);
			if (value % CAPACITY_SCALE.m === 0) return `${String(value / CAPACITY_SCALE.m)}M`;
			if (value % CAPACITY_SCALE.k === 0) return `${String(value / CAPACITY_SCALE.k)}K`;
			return String(value);
		}
		/** Convert a schema-validated catalog value into records without dropping hidden fields. */
		function modelDrafts(value) {
			if (!Array.isArray(value)) return [];
			return value.map((entry) => typeof entry === "object" && entry !== null && !Array.isArray(entry) ? entry : {});
		}
		/**
		* Validate adapter constraints that the serialized schema cannot express.
		* @param value - user-owned `models` value, or undefined while inherited.
		* @returns the first invalid row, or undefined when the adapter will accept it.
		*/
		function validateDeepSeekModels(value, only) {
			if (value === void 0) return void 0;
			const models = modelDrafts(value);
			const seen = /* @__PURE__ */ new Set();
			for (const [index, model] of models.entries()) {
				const id = model["id"];
				const trimmed = typeof id === "string" ? id.trim() : void 0;
				if (trimmed === void 0 || trimmed.length === 0) return {
					index,
					key: "modelIdRequired"
				};
				if (seen.has(trimmed)) return {
					index,
					key: "modelIdDuplicate"
				};
				seen.add(trimmed);
				const name = model["name"];
				if (name !== void 0 && (typeof name !== "string" || name.length === 0)) return {
					index,
					key: "modelNameInvalid"
				};
				const contextWindow = model["contextWindow"];
				if (contextWindow !== void 0 && (typeof contextWindow !== "number" || !Number.isInteger(contextWindow) || contextWindow <= 0)) return {
					index,
					key: "modelContextInvalid"
				};
				const maxTokens = model["maxTokens"];
				if (maxTokens !== void 0 && (typeof maxTokens !== "number" || !Number.isInteger(maxTokens) || maxTokens <= 0)) return {
					index,
					key: "modelMaxTokensInvalid"
				};
				const knownLimit = knownModelMaxTokens(trimmed);
				if (maxTokens !== void 0 && knownLimit !== void 0 && maxTokens > knownLimit) return {
					index,
					key: "modelMaxTokensKnownLimit"
				};
				const efforts = readReasoningEfforts(model);
				if (efforts !== void 0) {
					if (only !== void 0 && efforts.some(([level, wire]) => outsideReasoningLevels(only, level, wire))) return {
						index,
						key: "modelReasoningLevelsOnly"
					};
					if (efforts.some(([level, wire]) => !acceptedReasoningValue(level, wire))) return {
						index,
						key: "modelReasoningValueRequired"
					};
					if (!efforts.some(([level]) => level !== "off")) return {
						index,
						key: "modelReasoningNeedsLevel"
					};
				}
			}
		}
		/**
		* Render the direct DeepSeek adapter's model catalog: id and display name on
		* each row, capacities behind the row's own disclosure.
		* @param props - effective rows plus the array-level override actions.
		* @returns the catalog editor.
		*/
		function DeepSeekModelsEditor(props) {
			const [editing, setEditing] = (0, react.useState)(() => /* @__PURE__ */ new Map());
			const [expanded, setExpanded] = (0, react.useState)(() => /* @__PURE__ */ new Set());
			const update = (index, key, value) => {
				const next = props.models.map((model, at) => {
					const copy = { ...model };
					if (at !== index) return copy;
					if (value === void 0) Reflect.deleteProperty(copy, key);
					else copy[key] = value;
					return copy;
				});
				props.onChange(next);
			};
			const remove = (index) => {
				setEditing((current) => {
					const next = /* @__PURE__ */ new Map();
					for (const [key, text] of current) {
						const at = rowOf(key);
						if (at === index) continue;
						next.set(at > index ? key.replace(/^\d+/, String(at - 1)) : key, text);
					}
					return next;
				});
				setExpanded((current) => {
					const next = /* @__PURE__ */ new Set();
					for (const at of current) {
						if (at === index) continue;
						next.add(at > index ? at - 1 : at);
					}
					return next;
				});
				props.onChange(props.models.filter((_model, at) => at !== index).map((model) => ({ ...model })));
			};
			const reset = () => {
				setEditing(/* @__PURE__ */ new Map());
				setExpanded(/* @__PURE__ */ new Set());
				props.onReset();
			};
			const toggle = (index) => {
				setExpanded((current) => {
					const next = new Set(current);
					if (!next.delete(index)) next.add(index);
					return next;
				});
			};
			/** The field's text: its live keystrokes, else the stored count spelled short. */
			const capacityText = (model, index, field) => {
				const typed = editing.get(`${String(index)}:${field}`);
				if (typed !== void 0) return typed;
				const value = model[field];
				return typeof value === "number" ? formatCapacity(value) : "";
			};
			const settleCapacity = (index, field) => {
				const key = `${String(index)}:${field}`;
				const typed = editing.get(key);
				if (typed === void 0) return;
				const parsed = parseCapacity(typed);
				if (parsed !== void 0 && Number.isNaN(parsed)) return;
				setEditing((current) => {
					const next = new Map(current);
					next.delete(key);
					return next;
				});
			};
			/** One capacity field of one row, rendered inside the row's disclosure. */
			const capacityField = (model, index, field, fallback) => (0, react_jsx_runtime.jsxs)("label", {
				className: ModelsSection_module_css_default["modelField"],
				children: [(0, react_jsx_runtime.jsx)("span", {
					className: ModelsSection_module_css_default["modelFieldLabel"],
					children: props.t(field === "contextWindow" ? "contextWindow" : "maxTokens")
				}), (0, react_jsx_runtime.jsx)("input", {
					className: ModelsSection_module_css_default["input"],
					type: "text",
					inputMode: "numeric",
					value: capacityText(model, index, field),
					placeholder: fallback === void 0 ? props.t(field === "contextWindow" ? "contextWindowPlaceholder" : "maxTokensPlaceholder") : formatCapacity(fallback),
					"aria-label": `${props.t(field === "contextWindow" ? "contextWindow" : "maxTokens")} ${String(index + 1)}`,
					disabled: props.disabled,
					onChange: (event) => {
						const text = event.target.value;
						setEditing((current) => new Map(current).set(`${String(index)}:${field}`, text));
						update(index, field, parseCapacity(text));
					},
					onBlur: () => {
						settleCapacity(index, field);
					}
				})]
			});
			return (0, react_jsx_runtime.jsxs)("section", {
				className: ModelsSection_module_css_default["modelCatalog"],
				"aria-label": props.t("models"),
				children: [
					(0, react_jsx_runtime.jsxs)("div", {
						className: ModelsSection_module_css_default["modelListHead"],
						children: [(0, react_jsx_runtime.jsxs)("div", {
							className: ModelsSection_module_css_default["modelCatalogHeading"],
							children: [(0, react_jsx_runtime.jsx)("span", {
								className: ModelsSection_module_css_default["modelCatalogTitle"],
								children: props.t("models")
							}), (0, react_jsx_runtime.jsx)("span", {
								className: ModelsSection_module_css_default["modelCatalogMeta"],
								children: props.overridden ? props.t("modelsCustomized") : props.t("modelsInherited")
							})]
						}), props.overridden ? (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: ModelsSection_module_css_default["linkButton"],
							disabled: props.disabled,
							onClick: reset,
							children: props.t("resetModels")
						}) : null]
					}),
					props.models.length === 0 ? (0, react_jsx_runtime.jsx)("p", {
						className: ModelsSection_module_css_default["modelEmpty"],
						children: props.t("modelsEmpty")
					}) : (0, react_jsx_runtime.jsx)("div", {
						className: ModelsSection_module_css_default["modelList"],
						children: props.models.map((model, index) => (0, react_jsx_runtime.jsxs)("div", {
							className: ModelsSection_module_css_default["modelEntry"],
							children: [(0, react_jsx_runtime.jsxs)("div", {
								className: ModelsSection_module_css_default["modelRow"],
								children: [
									(0, react_jsx_runtime.jsx)("input", {
										className: ModelsSection_module_css_default["input"],
										type: "text",
										value: typeof model["id"] === "string" ? model["id"] : "",
										placeholder: props.t("modelId"),
										"aria-label": `${props.t("modelId")} ${String(index + 1)}`,
										disabled: props.disabled,
										onChange: (event) => {
											update(index, "id", event.target.value);
										},
										onBlur: (event) => {
											const trimmed = event.target.value.trim();
											if (trimmed !== event.target.value) update(index, "id", trimmed);
										}
									}),
									(0, react_jsx_runtime.jsx)("input", {
										className: ModelsSection_module_css_default["input"],
										type: "text",
										value: typeof model["name"] === "string" ? model["name"] : "",
										placeholder: props.t("modelName"),
										"aria-label": `${props.t("modelName")} ${String(index + 1)}`,
										disabled: props.disabled,
										onChange: (event) => {
											update(index, "name", event.target.value === "" ? void 0 : event.target.value);
										}
									}),
									(0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: ModelsSection_module_css_default["iconButton"],
										"aria-label": `${props.t("modelAdvanced")} ${String(index + 1)}`,
										"aria-expanded": expanded.has(index),
										title: props.t("modelAdvanced"),
										onClick: () => {
											toggle(index);
										},
										children: expanded.has(index) ? (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutline14, {}) : (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronRightOutline14, {})
									}),
									(0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: `${ModelsSection_module_css_default["iconButton"]} ${ModelsSection_module_css_default["iconButtonDanger"]}`,
										"aria-label": `${props.t("removeModel")} ${String(index + 1)}`,
										title: props.t("removeModel"),
										disabled: props.disabled,
										onClick: () => {
											remove(index);
										},
										children: (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconTrashOutline16, { size: 14 })
									})
								]
							}), expanded.has(index) ? (0, react_jsx_runtime.jsxs)("div", {
								className: ModelsSection_module_css_default["modelAdvanced"],
								children: [capacityField(model, index, "contextWindow", props.defaultContextWindow), capacityField(model, index, "maxTokens", knownModelMaxTokens(model.id) ?? props.defaultMaxTokens)]
							}) : null]
						}, index))
					}),
					(0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: ModelsSection_module_css_default["addModelButton"],
						disabled: props.disabled,
						onClick: () => {
							props.onChange([...props.models.map((model) => ({ ...model })), { id: "" }]);
						},
						children: [(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconPlusOutline16, { size: 14 }), props.t("addModel")]
					})
				]
			});
		}
		//#endregion
		//#region lib/types/client/store.js
		/**
		* Models settings page store: one snapshot joining the configurable-provider
		* directory (`llm.providers`), the settings namespaces (`settings.describe`),
		* and the referenced credentials (`credentials.describe`). The host stays the
		* single fact source — every mutation writes through the wire and the page
		* re-renders from the next describe, pushed or refetched.
		*/
		/**
		* Any route key walks a dict schema to the same profile node, so the lookup
		* names one that cannot collide with a configured route.
		*/
		const PROBE_ROUTE = "\0probe";
		/**
		* Human text for a rejected wire call. A transport failure rejects with an
		* Error; a host or a runtime can reject with anything, and the page still has
		* to say something.
		* @param error - the rejection value.
		* @returns the message to show.
		*/
		function messageOf$1(error) {
			return error instanceof Error ? error.message : String(error);
		}
		/**
		* Derive the conventional credential reference for a provider route: the v1
		* page never asks for an environment-variable name, so a typed key stores
		* under this derived reference and the profile records it as `apiKeyEnv`.
		* @param provider - provider route id (e.g. `anthropic`, `minimax-cn`).
		* @returns the derived reference name (e.g. `MINIMAX_CN_API_KEY`).
		*/
		function deriveKeyRef(provider) {
			return `${provider.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_API_KEY`;
		}
		/**
		* The wire protocols a hand-declared route may name, read out of the owning
		* namespace's own schema. This stays a schema read rather than a wire field so
		* the choices the page offers cannot drift from the ones the adapter accepts:
		* both come from the same `Config`.
		* @param namespace - the namespace view whose schema declares the profile shape.
		* @returns the protocol identifiers, or an empty list when the schema has none.
		*/
		function protocolChoices(namespace) {
			if (namespace === void 0) return [];
			const list = (0, _deepseek_ai_dsh_client_schema_form.nodeAtPath)((0, _deepseek_ai_dsh_client_schema_form.rehydrateSchema)(namespace.schema), [
				"providers",
				PROBE_ROUTE,
				"api"
			]);
			if (list?.type !== "union" || list.list === void 0) return [];
			return list.list.map((entry) => entry.value).filter((value) => typeof value === "string");
		}
		/** Reasoning level names offered by the llm-pi-ai schema (`false | { [level]: value }`). */
		function reasoningLevelChoices(namespace, settingsPath) {
			if (namespace === void 0) return [];
			const node = (0, _deepseek_ai_dsh_client_schema_form.nodeAtPath)((0, _deepseek_ai_dsh_client_schema_form.rehydrateSchema)(namespace.schema), [
				...settingsPath,
				"models",
				"0",
				"reasoningEfforts"
			]);
			const branches = node?.list ?? [];
			const keys = branches.find((branch) => branch.type === "dict")?.sKey;
			return (keys?.list ?? []).map((entry) => entry.value).filter((value) => typeof value === "string");
		}
		/** pi-ai's Gemini protocol sends only these thinking levels under their own names. */
		const GEMINI_PROTOCOL = "google-generative-ai";
		const GEMINI_REASONING_LEVELS = ["minimal", "low", "medium", "high", "xhigh"];
		function protocolReasoningLevels(protocol, levels) {
			if (protocol !== GEMINI_PROTOCOL) return { levels, levelsOnly: false };
			return { levels: levels.filter((level) => GEMINI_REASONING_LEVELS.includes(level)), levelsOnly: true };
		}
		function reasoningLevelsFor(namespace, settingsPath, protocol) {
			return protocolReasoningLevels(protocol, reasoningLevelChoices(namespace, settingsPath));
		}
		const PROTOCOL_LABEL_KEYS = {
			"openai-completions": "protocolOpenAiCompletions",
			"openai-responses": "protocolOpenAiResponses",
			"anthropic-messages": "protocolAnthropicMessages",
			"google-generative-ai": "protocolGemini"
		};
		function protocolLabel(t, protocol) {
			const key = PROTOCOL_LABEL_KEYS[protocol];
			return key === void 0 ? protocol : t(key);
		}
		function protocolNeedsKey(protocol) {
			return protocol === GEMINI_PROTOCOL;
		}
		function isHttpUrl(value) {
			try {
				const protocol = new URL(value).protocol;
				return protocol === "http:" || protocol === "https:";
			} catch {
				return false;
			}
		}
		/** The credential reference a resolved profile names (its `apiKeyEnv` field). */
		function apiKeyEnvOf(namespace, path) {
			if (namespace === void 0) return void 0;
			const profile = (0, _deepseek_ai_dsh_client_schema_form.getPath)(namespace.value, path);
			if (typeof profile !== "object" || profile === null) return void 0;
			const ref = profile.apiKeyEnv;
			return typeof ref === "string" && ref.length > 0 ? ref : void 0;
		}
		/** The models settings page controller (one per settings surface). */
		var ModelsSettingsStore = class {
			api;
			/** The snapshot the section renders from (uSES-safe store). */
			store = (0, _deepseek_ai_dsh_client_runtime_client.createSnapshotStore)({
				status: "idle",
				error: null,
				credentialError: null,
				providerReadySeen: false,
				writable: false,
				rows: [],
				namespaces: /* @__PURE__ */ new Map()
			});
			/** Latest load wins; an older response never overwrites a newer one. */
			generation = 0;
			/**
			* @param api - the wire face (settings/credentials/llm domains).
			*/
			constructor(api) {
				this.api = api;
			}
			/**
			* Refresh the whole page snapshot: directory and namespaces in parallel,
			* then one batched credential describe over every referenced ref. A
			* failure keeps the last good rows and surfaces the error.
			* @returns nothing; the snapshot carries the outcome.
			*/
			async load() {
				const generation = ++this.generation;
				this.store.update((s) => {
					s.status = "loading";
					s.error = null;
				});
				let providers;
				let writable;
				let views;
				try {
					const [providersResponse, settingsResponse] = await Promise.all([this.api.llm.providers({}), this.api.settings.describe({})]);
					if (!providersResponse.result.ok) throw new Error(providersResponse.result.error.message);
					if (!settingsResponse.result.ok) throw new Error(settingsResponse.result.error.message);
					providers = providersResponse.result.value.providers;
					writable = settingsResponse.result.value.writable;
					views = settingsResponse.result.value.namespaces;
				} catch (error) {
					if (generation !== this.generation) return;
					this.store.update((s) => {
						s.status = "error";
						s.error = error instanceof Error ? error.message : String(error);
					});
					return;
				}
				const namespaces = new Map(views.map((view) => [view.ns, view]));
				const rows = providers.map((entry) => {
					const namespace = namespaces.get(entry.settingsNs);
					return {
						entry,
						configured: namespace !== void 0 && (entry.settingsPath.length === 0 || (0, _deepseek_ai_dsh_client_schema_form.getPath)(namespace.value, entry.settingsPath) !== void 0),
						removable: namespace !== void 0 && entry.settingsPath.length > 0 && (0, _deepseek_ai_dsh_client_schema_form.hasPath)(namespace.user, entry.settingsPath) && !(0, _deepseek_ai_dsh_client_schema_form.hasPath)(namespace.base, entry.settingsPath),
						apiKeyEnv: apiKeyEnvOf(namespace, entry.settingsPath),
						credential: void 0
					};
				});
				const refs = [...new Set(rows.flatMap((row) => row.apiKeyEnv === void 0 ? [] : [row.apiKeyEnv]))];
				let credentials = {};
				let credentialError = null;
				if (refs.length > 0) try {
					const response = await this.api.credentials.describe({ refs });
					if (response.result.ok) credentials = response.result.value.credentials;
					else credentialError = response.result.error.message;
				} catch (error) {
					credentialError = messageOf$1(error);
				}
				if (generation !== this.generation) return;
				this.store.update((s) => {
					s.status = "ready";
					s.error = null;
					s.credentialError = credentialError;
					s.writable = writable;
					s.rows = rows.map((row) => ({
						...row,
						...row.apiKeyEnv !== void 0 && credentials[row.apiKeyEnv] !== void 0 ? { credential: credentials[row.apiKeyEnv] } : {}
					}));
					s.namespaces = namespaces;
                    if (s.rows.some(providerUsable)) s.providerReadySeen = true;
				});
			}
		};
		/**
		* Whether a joined row can serve model requests as it stands: the route is
		* registered with the adapter registry, and whatever credential its resolved
		* profile names is stored. A profile naming no reference authenticates through
		* the provider's own path (the Bedrock chain, Vertex ADC, a gateway that needs
		* nothing), as does a live route with no settings address at all, so neither
		* owes this page a key.
		* @param row - one joined provider row.
		* @returns whether the user already has this provider to talk to.
		*/
		function providerUsable(row) {
			if (!row.entry.active) return false;
			if (row.apiKeyEnv === void 0) return true;
			return row.credential?.configured === true;
		}
		/**
		* Project first-run readiness from the provider/settings/credential join used
		* by the Models page. The step exists to leave the user with a model to talk
		* to, so ANY usable provider ends it; only when none exists does the official
		* DeepSeek route — the one route the prompt can offer a key field for — decide
		* whether prompting can help. A missing official configurable-provider
		* declaration means the adapter is not repairable by navigating to Models.
		* @param state - current shared Models join snapshot.
		* @returns the onboarding state without reading a parallel fact source.
		*/
		function onboardingReadiness(state) {
            if (state.providerReadySeen || state.rows.some(providerUsable)) return {kind:"provider-ready"};
			if ((state.status === "idle" || state.status === "loading") && state.rows.length === 0) return { kind: "loading" };
			if (state.status === "error") return {
				kind: "unavailable",
				reason: "load-failed"
			};
			if (state.rows.some(providerUsable)) return { kind: "provider-ready" };
			const row = state.rows.find((candidate) => candidate.entry.provider === "deepseek-official" && candidate.entry.settingsNs === "llm-deepseek" && candidate.entry.settingsPath.length === 0);
			if (row === void 0) return { kind: "adapter-absent" };
			if (!row.entry.active) return {
				kind: "unavailable",
				reason: "provider-inactive"
			};
			if (state.credentialError !== null || row.credential === void 0) return {
				kind: "unavailable",
				reason: "credentials-unavailable"
			};
			if (!state.writable) return {
				kind: "unavailable",
				reason: "settings-read-only"
			};
			if (!row.credential.writable) return {
				kind: "unavailable",
				reason: "credential-read-only"
			};
			return { kind: "credential-missing" };
		}
		//#endregion
		//#region lib/types/client/ModelListEditor.js
		/**
		* The model list of one pi-ai provider profile, plus the action that asks the
		* provider what it serves.
		*
		* The list is the profile's `models` array as the card holds it: an empty list
		* means "serve this route's built-in catalog", and any entry replaces that
		* catalog, so a row is only ever added deliberately. Fetching asks the endpoint
		* **the form currently shows** — including a key typed but not yet saved — so
		* adding a provider is one pass instead of save-then-return; the reply is
		* candidates the user picks from, never configuration written behind them.
		*
		* A provider that cannot be interrogated (an unreachable endpoint, a protocol
		* with no readable listing) is not a dead end: the failure is shown next to the
		* rows the user can still fill in by hand.
		*/
		/** A row's text field, or the empty string when unset or not a string. */
		function textOf(model, key) {
			const value = model[key];
			return typeof value === "string" ? value : "";
		}
		/** A row's numeric field, or `undefined` when unset or not a number. */
		function numberOf(model, key) {
			const value = model[key];
			return typeof value === "number" ? value : void 0;
		}
		/** Disclosure chevron; rotates to point down while its row is open. */
		function IconChevron({ open }) {
			return (0, react_jsx_runtime.jsx)("svg", {
				width: "14",
				height: "14",
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": true,
				style: {
					transform: open ? "rotate(90deg)" : void 0,
					transition: "transform 120ms ease"
				},
				children: (0, react_jsx_runtime.jsx)("path", {
					d: "M6 3.5L10.5 8L6 12.5",
					stroke: "currentColor",
					strokeWidth: "1.5",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				})
			});
		}
		/** Removal glyph for one model row. */
		function IconTrash() {
			return (0, react_jsx_runtime.jsx)("svg", {
				width: "14",
				height: "14",
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": true,
				children: (0, react_jsx_runtime.jsx)("path", {
					d: "M2.5 4h11M6.5 4V2.5h3V4M4 4l.7 9a1 1 0 001 .9h4.6a1 1 0 001-.9L12 4M6.5 6.8v4.4M9.5 6.8v4.4",
					stroke: "currentColor",
					strokeWidth: "1.3",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				})
			});
		}
		/**
		* What an empty capacity field is worth, shown as its placeholder so a row left
		* blank does not read as a model with no capacity at all.
		*
		* The magnitudes are the adapter's own route-level fallbacks (`llm-pi-ai`'s
		* `defaultContextWindow` and `defaultMaxTokens`), spelled the way a person
		* would say them. They are a hint, not a mirror: this page counts `K` as 1000,
		* so typing `256K` stores 256000 while leaving the field blank keeps the
		* adapter's 262144. A deployment that overrides those defaults is not
		* reflected here — nothing on this page can read them.
		*/
		const CAPACITY_HINT = {
			contextWindow: "256K",
			maxTokens: "32K"
		};
		/**
		* Spell a stored count for a field that may be unset. The spelling itself is
		* {@link formatCapacity}, shared with the DeepSeek catalog editor so both
		* surfaces read and write one K/M vocabulary.
		* @param value - stored capacity, or `undefined` for an unset field.
		* @returns the field text, empty when unset.
		*/
		function capacitySpelling(value) {
			return value === void 0 ? "" : formatCapacity(value);
		}
		/** Adopt a candidate, keeping whatever capacities the provider disclosed. */
		function adopt(candidate) {
			return {
				id: candidate.id,
				...candidate.name === void 0 ? {} : { name: candidate.name },
				...candidate.contextWindow === void 0 ? {} : { contextWindow: candidate.contextWindow },
				...candidate.maxTokens === void 0 ? {} : { maxTokens: candidate.maxTokens },
                ...candidate.reasoningEfforts === void 0 ? {} : { reasoningEfforts: candidate.reasoningEfforts },
                ...candidate.input === void 0 ? {} : { input: candidate.input }
			};
		}
		/**
		* Render the model list with its fetch action.
		* @param props - the drafted rows, probe target, wire face, and copy.
		* @returns the model-list editor.
		*/
		/** Levels a model offers when reasoning levels are switched on. */
		const REASONING_INITIAL_LEVELS = ["low", "medium", "high"];
		/** The wire value a level sends unless its row says otherwise; `null` is Off without a value of its own. */
		function reasoningDefaultValue(level) {
			return level === "off" ? null : level;
		}
		/** Whether pi-ai accepts a stored value: a non-empty string, or nothing for Off. */
		function acceptedReasoningValue(level, wire) {
			return typeof wire === "string" ? wire.length > 0 : wire === null && level === "off";
		}
		/** Declared levels in stored order, including keys the offered levels do not name. */
		function readReasoningEfforts(model) {
			const value = model.reasoningEfforts;
			if (value === null) return [];
			if (typeof value !== "object" || Array.isArray(value)) return void 0;
			return Object.entries(value);
		}
		/** Replace a row's declared levels, preserving every other field. */
		function withReasoningEfforts(model, entries) {
			const next = { ...model };
			if (entries === void 0) {
				Reflect.deleteProperty(next, "reasoningEfforts");
				return next;
			}
			next.reasoningEfforts = Object.fromEntries(entries);
			return next;
		}
		/** Whether an entry breaks a protocol that accepts only its offered levels, each sent under its own name. */
		function outsideReasoningLevels(only, level, wire) {
			return !only.includes(level) || wire !== level;
		}
		/**
		* Edit the `reasoningEfforts` a pi-ai model offers: a switch, then one row per
		* level pairing the level with the value sent for it.
		*/
		function ModelReasoningEfforts(props) {
			const { model, levels, levelsOnly, position, disabled, t, onChange } = props;
			const entries = readReasoningEfforts(model);
			const [typing, setTyping] = (0, react.useState)(void 0);
			const label = `${t("modelReasoning")} ${String(position)}`;
			const used = entries?.map(([level]) => level) ?? [];
			const write = (next) => onChange(withReasoningEfforts(model, next));
			const replaceAt = (current, index, entry) => current.map((existing, at) => at === index ? entry : existing);
			const changeLevel = (current, index, from, wire, to) => {
				const carried = !levelsOnly && typeof wire === "string" && wire.length > 0 && wire !== from && from !== "off" && to !== "off";
				write(replaceAt(current, index, [to, carried ? wire : reasoningDefaultValue(to)]));
			};
			const addLevel = (current) => {
				const highest = Math.max(-1, ...used.map((level) => levels.indexOf(level)));
				const level = levels.find((candidate, index) => index > highest && !used.includes(candidate)) ?? levels.find((candidate) => !used.includes(candidate));
				if (level === void 0) return;
				write([...current, [level, reasoningDefaultValue(level)]]);
			};
			const editValue = (current, index, level, text) => {
				setTyping({ level, text });
				const trimmed = text.trim();
				write(replaceAt(current, index, [level, trimmed.length === 0 ? reasoningDefaultValue(level) : trimmed]));
			};
			const leaveValue = (current, index, level, wire) => {
				setTyping(void 0);
				if (!acceptedReasoningValue(level, wire)) write(replaceAt(current, index, [level, reasoningDefaultValue(level)]));
			};
			const choicesFor = (level) => [...levels.includes(level) ? [] : [level], ...levels.filter((choice) => choice === level || !used.includes(choice))];
			const initialEntries = REASONING_INITIAL_LEVELS.filter((level) => levels.includes(level)).map((level) => [level, reasoningDefaultValue(level)]);
			const onReasoningChange = (on) => write(on ? initialEntries : void 0);
			const refused = entries?.some(([level, wire]) => !acceptedReasoningValue(level, wire)) === true;
			const missingLevel = entries !== void 0 && !used.some((level) => level !== "off");
			const outside = levelsOnly && entries?.some(([level, wire]) => outsideReasoningLevels(levels, level, wire)) === true;
			let levelRows = null;
			if (entries !== void 0) {
				levelRows = (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					entries.length > 0 ? (0, react_jsx_runtime.jsxs)("div", { className: "dshReasoningRow dshReasoningLabels", "aria-hidden": true, children: [
						(0, react_jsx_runtime.jsx)("span", { children: t("modelReasoningLevel") }),
						(0, react_jsx_runtime.jsx)("span", { children: t("modelReasoningValue") }),
						(0, react_jsx_runtime.jsx)("span", {})
					] }) : null,
					...entries.map(([level, wire], index) => (0, react_jsx_runtime.jsxs)("div", { className: "dshReasoningRow", children: [
						(0, react_jsx_runtime.jsx)("select", {
							className: `${ModelsSection_module_css_default["input"]} ${ModelsSection_module_css_default["selectInput"]}`,
							value: level,
							"aria-label": `${t("modelReasoningLevel")} ${String(index + 1)}`,
							disabled,
							onChange: (event) => changeLevel(entries, index, level, wire, event.target.value),
							children: choicesFor(level).map((choice) => (0, react_jsx_runtime.jsx)("option", { value: choice, children: choice }, choice))
						}),
						(0, react_jsx_runtime.jsx)("input", {
							className: ModelsSection_module_css_default["input"],
							type: "text",
							value: typing?.level === level ? typing.text : typeof wire === "string" ? wire : "",
							placeholder: level === "off" ? t("modelReasoningOffValuePlaceholder") : level,
							"aria-label": `${level} ${t("modelReasoningValue")}`,
							"aria-invalid": !acceptedReasoningValue(level, wire),
							disabled: disabled || levelsOnly,
							onChange: (event) => editValue(entries, index, level, event.target.value),
							onBlur: () => leaveValue(entries, index, level, wire)
						}),
						(0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: `${ModelsSection_module_css_default["iconButton"]} ${ModelsSection_module_css_default["iconButtonDanger"]}`,
							"aria-label": `${t("modelReasoningRemove")} ${level}`,
							title: t("modelReasoningRemove"),
							disabled,
							onClick: () => write(entries.filter((_entry, at) => at !== index)),
							children: (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconTrashOutline16, { size: 14 })
						})
					] }, index)),
					outside ? (0, react_jsx_runtime.jsx)("p", { className: ModelsSection_module_css_default["error"], children: t("modelReasoningLevelsOnly") }) : refused ? (0, react_jsx_runtime.jsx)("p", { className: ModelsSection_module_css_default["error"], children: t("modelReasoningValueRequired") }) : missingLevel ? (0, react_jsx_runtime.jsx)("p", { className: ModelsSection_module_css_default["error"], children: t("modelReasoningNeedsLevel") }) : null,
					(0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dshReasoningAdd",
						disabled: disabled || levels.length === 0 || levels.every((level) => used.includes(level)),
						onClick: () => addLevel(entries),
						children: [(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconPlusOutline16, { size: 14 }), t("modelReasoningAdd")]
					})
				] });
			}
			return (0, react_jsx_runtime.jsxs)("div", { className: "dshModelReasoning", role: "group", "aria-label": label, children: [
				(0, react_jsx_runtime.jsxs)("div", { className: "dshReasoningHead", children: [
					(0, react_jsx_runtime.jsxs)("label", { className: "dshReasoningToggle", children: [
						(0, react_jsx_runtime.jsx)("input", { type: "checkbox", role: "switch", "aria-checked": entries !== void 0, checked: entries !== void 0, "aria-label": label, disabled, onChange: (event) => onReasoningChange(event.target.checked) }),
						(0, react_jsx_runtime.jsx)("span", { children: t("modelReasoning") })
					] }),
					(0, react_jsx_runtime.jsx)("span", { className: "dshReasoningHelp", title: t("modelReasoningHelpText"), "aria-label": t("modelReasoningHelp"), children: "?" })
				] }),
				levelRows
			] });
		}
		function ModelListEditor(props) {
			const { models, onChange, probe, api, t, disabled } = props;
			const [busy, setBusy] = (0, react.useState)(false);
			const [failure, setFailure] = (0, react.useState)(void 0);
			const [candidates, setCandidates] = (0, react.useState)(void 0);
			const [picked, setPicked] = (0, react.useState)(/* @__PURE__ */ new Set());
			const [candidateQuery, setCandidateQuery] = (0, react.useState)("");
			const [expanded, setExpanded] = (0, react.useState)(/* @__PURE__ */ new Set());
			const [editing, setEditing] = (0, react.useState)(/* @__PURE__ */ new Map());
			/** Buffer key for one capacity field; the row half moves when rows do. */
			const bufferKey = (index, field) => `${String(index)}:${field}`;
			const editCapacity = (index, field, text) => {
				setEditing((current) => new Map(current).set(bufferKey(index, field), text));
				patch(index, { [field]: parseCapacity(text) });
			};
			/** What a capacity field shows: the buffer while typing, else the stored count. */
			const capacityText = (model, index, field) => editing.get(bufferKey(index, field)) ?? capacitySpelling(numberOf(model, field));
			/** Drop one row's entries and shift the rows after it down, in one pass. */
			const reindexOnRemove = (current, index) => {
				const next = /* @__PURE__ */ new Map();
				for (const [key, value] of current) {
					const at = Number(key.slice(0, key.indexOf(":")));
					if (at === index) continue;
					next.set(at > index ? key.replace(/^\d+/, String(at - 1)) : key, value);
				}
				return next;
			};
			const toggleExpanded = (index) => {
				setExpanded((current) => {
					const next = new Set(current);
					if (!next.delete(index)) next.add(index);
					return next;
				});
			};
			const patch = (index, next) => {
				onChange(models.map((model, at) => {
					if (at !== index) return model;
					const cleared = new Set(Object.entries(next).filter(([, value]) => value === void 0 || value === "").map(([key]) => key));
					return Object.fromEntries(Object.entries({
						...model,
						...next
					}).filter(([key]) => !cleared.has(key)));
				}));
			};
			const fetchModels = async () => {
				setBusy(true);
				setFailure(void 0);
				try {
					const response = await api.llm.discoverModels({
						settingsNs: probe.settingsNs,
						...probe.provider === void 0 ? {} : { provider: probe.provider },
						...probe.baseURL === void 0 || probe.baseURL.length === 0 ? {} : { baseURL: probe.baseURL },
						...probe.api === void 0 ? {} : { api: probe.api },
						...probe.apiKey === void 0 ? {} : { apiKey: probe.apiKey }
					});
					if (!response.result.ok) {
						setFailure(response.result.error.message);
						return;
					}
					const found = response.result.value.models;
					if (found.length === 0) {
						setFailure(t("fetchEmpty"));
						return;
					}
					const known = new Set(models.map((model) => textOf(model, "id")));
					setCandidateQuery("");
					setCandidates(found);
					setPicked(new Set(found.filter((model) => !known.has(model.id)).map((model) => model.id)));
				} catch (error) {
					setFailure(messageOf$1(error));
				} finally {
					setBusy(false);
				}
			};
			const closePicker = () => {
				setCandidates(void 0);
				setPicked(/* @__PURE__ */ new Set());
				setCandidateQuery("");
			};
			const adoptPicked = () => {
				/* v8 ignore next -- the dialog only renders with candidates loaded */
				if (candidates === void 0) return;
				const byId = new Map(models.map((model) => [textOf(model, "id"), model]));
				for (const candidate of candidates) {
					if (!picked.has(candidate.id)) continue;
					byId.set(candidate.id, { ...adopt(candidate), ...byId.get(candidate.id) });
				}
				onChange([...byId.values()]);
				closePicker();
			};
			const toggle = (id) => {
				setPicked((current) => {
					const next = new Set(current);
					if (!next.delete(id)) next.add(id);
					return next;
				});
			};
			const activeCandidates = candidates ?? [];
			const normalizedCandidateQuery = candidateQuery.trim().toLowerCase();
			const visibleCandidates = normalizedCandidateQuery.length === 0 ? activeCandidates : activeCandidates.filter((candidate) => candidate.id.toLowerCase().includes(normalizedCandidateQuery) || candidate.name?.toLowerCase().includes(normalizedCandidateQuery) === true);
			const allVisibleCandidatesPicked = visibleCandidates.length > 0 && visibleCandidates.every((candidate) => picked.has(candidate.id));
			const toggleVisibleCandidates = () => {
				setPicked((current) => {
					const next = new Set(current);
					if (visibleCandidates.every((candidate) => current.has(candidate.id))) for (const candidate of visibleCandidates) next.delete(candidate.id);
					else for (const candidate of visibleCandidates) next.add(candidate.id);
					return next;
				});
			};
			const askable = probe.provider !== void 0 || probe.baseURL !== void 0 && probe.baseURL.length > 0;
			return (0, react_jsx_runtime.jsxs)("section", {
				className: ModelsSection_module_css_default["modelCatalog"],
				"aria-label": t("models"),
				children: [
					(0, react_jsx_runtime.jsxs)("div", {
						className: ModelsSection_module_css_default["modelListHead"],
						children: [
							(0, react_jsx_runtime.jsxs)("div", {
								className: ModelsSection_module_css_default["modelCatalogHeading"],
								children: [(0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["modelCatalogTitle"],
									children: t("models")
								}), props.overridden === void 0 ? null : (0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["modelCatalogMeta"],
									children: props.overridden ? t("modelsCustomized") : t("modelsInherited")
								})]
							}),
							props.overridden === true && props.onReset !== void 0 ? (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: ModelsSection_module_css_default["linkButton"],
								disabled,
								onClick: props.onReset,
								children: t("resetModels")
							}) : null,
							(0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: ModelsSection_module_css_default["linkButton"],
								disabled: disabled || busy || !askable || props.probeBlocked !== void 0,
								title: props.probeBlocked !== void 0 ? t(props.probeBlocked) : askable ? void 0 : t("fetchNeedsBaseUrl"),
								onClick: () => {
									fetchModels();
								},
								children: busy ? t("fetching") : t("fetchModels")
							})
						]
					}),
					models.length === 0 ? (0, react_jsx_runtime.jsx)("p", {
						className: ModelsSection_module_css_default["modelEmpty"],
						children: t("modelsEmpty")
					}) : null,
					models.map((model, index) => (0, react_jsx_runtime.jsxs)("div", {
						className: ModelsSection_module_css_default["modelEntry"],
						children: [(0, react_jsx_runtime.jsxs)("div", {
							className: ModelsSection_module_css_default["modelRow"],
							children: [
								(0, react_jsx_runtime.jsx)("input", {
									className: ModelsSection_module_css_default["input"],
									type: "text",
									value: textOf(model, "id"),
									placeholder: t("modelId"),
									"aria-label": `${t("modelId")} ${index + 1}`,
									disabled,
									onChange: (event) => {
										patch(index, { id: event.target.value });
									}
								}),
								(0, react_jsx_runtime.jsx)("input", {
									className: ModelsSection_module_css_default["input"],
									type: "text",
									value: textOf(model, "name"),
									placeholder: t("modelName"),
									"aria-label": `${t("modelName")} ${index + 1}`,
									disabled,
									onChange: (event) => {
										patch(index, { name: event.target.value === "" ? void 0 : event.target.value });
									}
								}),
								(0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: ModelsSection_module_css_default["iconButton"],
									"aria-label": `${t("modelAdvanced")} ${index + 1}`,
									"aria-expanded": expanded.has(index),
									title: t("modelAdvanced"),
									onClick: () => {
										toggleExpanded(index);
									},
									children: (0, react_jsx_runtime.jsx)(IconChevron, { open: expanded.has(index) })
								}),
								(0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: `${ModelsSection_module_css_default["iconButton"]} ${ModelsSection_module_css_default["iconButtonDanger"]}`,
									"aria-label": `${t("removeModel")} ${index + 1}`,
									title: t("removeModel"),
									disabled,
									onClick: () => {
										onChange(models.filter((_model, at) => at !== index));
										setExpanded((current) => {
											const next = /* @__PURE__ */ new Set();
											for (const at of current) if (at < index) next.add(at);
											else if (at > index) next.add(at - 1);
											return next;
										});
										setEditing((current) => reindexOnRemove(current, index));
									},
									children: (0, react_jsx_runtime.jsx)(IconTrash, {})
								})
							]
						}), expanded.has(index) ? (0, react_jsx_runtime.jsxs)("div", {
							className: ModelsSection_module_css_default["modelAdvanced"],
							children: [(0, react_jsx_runtime.jsxs)("label", {
								className: ModelsSection_module_css_default["modelField"],
								children: [(0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["modelFieldLabel"],
									children: t("modelContextWindow")
								}), (0, react_jsx_runtime.jsx)("input", {
									className: ModelsSection_module_css_default["input"],
									type: "text",
									inputMode: "numeric",
									value: capacityText(model, index, "contextWindow"),
									placeholder: CAPACITY_HINT.contextWindow,
									"aria-label": `${t("modelContextWindow")} ${index + 1}`,
									disabled,
									onChange: (event) => {
										editCapacity(index, "contextWindow", event.target.value);
									}
								})]
							}), (0, react_jsx_runtime.jsxs)("label", {
								className: ModelsSection_module_css_default["modelField"],
								children: [(0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["modelFieldLabel"],
									children: t("modelMaxTokens")
								}), (0, react_jsx_runtime.jsx)("input", {
									className: ModelsSection_module_css_default["input"],
									type: "text",
									inputMode: "numeric",
									value: capacityText(model, index, "maxTokens"),
									placeholder: formatCapacity(knownModelMaxTokens(model.id) ?? Number(CAPACITY_HINT.maxTokens.replace("K", "000"))),
									"aria-label": `${t("modelMaxTokens")} ${index + 1}`,
									disabled,
									onChange: (event) => {
										editCapacity(index, "maxTokens", event.target.value);
									}
								})]
							}), (0, react_jsx_runtime.jsxs)("label", {
								className: ModelsSection_module_css_default["modelField"],
								children: [(0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["modelFieldLabel"],
									children: t("modelImageInput")
								}), (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: Array.isArray(model.input) && model.input.includes("image"),
									"aria-label": `${t("modelImageInput")} ${index + 1}`,
									disabled,
									onChange: (event) => {
										patch(index, { input: event.target.checked ? ["text", "image"] : ["text"] });
									}
								})]
							}), (0, react_jsx_runtime.jsx)(ModelReasoningEfforts, {
								model,
								levels: props.reasoningLevels ?? [],
								levelsOnly: props.reasoningLevelsOnly === true,
								position: index + 1,
								disabled,
								t,
								onChange: (next) => {
									onChange(models.map((row, at) => at === index ? next : row));
								}
							})]
						}) : null]
					}, index)),
					(0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: ModelsSection_module_css_default["addModelButton"],
						disabled,
						onClick: () => {
							onChange([...models, { id: "" }]);
						},
						children: t("addModel")
					}),
					failure !== void 0 ? (0, react_jsx_runtime.jsx)("p", {
						className: ModelsSection_module_css_default["error"],
						children: failure
					}) : null,
					(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
						open: candidates !== void 0,
						onClose: closePicker,
						title: t("fetchTitle"),
						closeLabel: t("close"),
						description: t("fetchDescription"),
						className: ModelsSection_module_css_default["fetchDialog"],
						footer: (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							onClick: closePicker,
							children: t("cancel")
						}), (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							onClick: adoptPicked,
							children: t("fetchAdopt")
						})] }),
						children: [(0, react_jsx_runtime.jsxs)("div", {
							className: ModelsSection_module_css_default["candidateToolbar"],
							children: [(0, react_jsx_runtime.jsx)("input", {
								className: `${ModelsSection_module_css_default["input"]} ${ModelsSection_module_css_default["candidateSearch"]}`,
								type: "search",
								value: candidateQuery,
								placeholder: t("fetchSearch"),
								"aria-label": t("fetchSearch"),
								onChange: (event) => {
									setCandidateQuery(event.target.value);
								}
							}), (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								disabled: visibleCandidates.length === 0,
								onClick: toggleVisibleCandidates,
								children: t(allVisibleCandidatesPicked ? "fetchDeselectAll" : "fetchSelectAll")
							})]
						}), visibleCandidates.length === 0 ? (0, react_jsx_runtime.jsx)("p", {
							className: ModelsSection_module_css_default["candidateEmpty"],
							role: "status",
							children: t("fetchNoMatches")
						}) : (0, react_jsx_runtime.jsx)("ul", {
							className: ModelsSection_module_css_default["candidateList"],
							children: visibleCandidates.map((candidate) => (0, react_jsx_runtime.jsx)("li", {
								className: ModelsSection_module_css_default["candidate"],
								children: (0, react_jsx_runtime.jsxs)("label", {
									className: ModelsSection_module_css_default["candidateLabel"],
									children: [(0, react_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: picked.has(candidate.id),
										onChange: () => {
											toggle(candidate.id);
										}
									}), (0, react_jsx_runtime.jsx)("span", {
										className: ModelsSection_module_css_default["candidateId"],
										children: candidate.id
									})]
								})
							}, candidate.id))
						})]
					})
				]
			});
		}
		//#endregion
		//#region lib/types/client/CustomProviderCard.js
		/**
		* The card that declares a provider pi-ai does not ship — an OpenAI-compatible
		* gateway, a self-hosted server, or a provider newer than the installed
		* catalog.
		*
		* This is a create, not an edit, which is why it is its own card rather than
		* the provider editor with extra fields: the route id is being *chosen* here,
		* and the settings address does not exist until it is. One `settings.mutate`
		* sets the whole profile at `providers.<route>`; the key travels separately
		* through `credentials.set` under the reference the profile records, exactly as
		* an existing provider's key does.
		*
		* The three fields a hand-declared route cannot default — endpoint, protocol,
		* and at least one model — are required here rather than at load, so the
		* failure names the field while the user is still looking at it.
		*
		* There is deliberately no reasoning-effort control, here or on the editor
		* card: effort is a per-MODEL capability, and the models under one provider
		* disagree about it, so a provider-scoped control can only be set to a value
		* some of them reject. The composer's model picker offers each model its own
		* levels instead.
		*/
		/** The settings namespace a hand-declared provider is written into. */
		const NS$1 = "llm-pi-ai";
		/**
		* A route id usable as a settings key AND as the stem of a credential name.
		* The leading letter is the second half of that: `deriveKeyRef` uppercases the
		* id and replaces every non-alphanumeric run with `_`, and a credential
		* reference is a POSIX shell identifier, which cannot start with a digit. A
		* digit-leading id passes every check this card makes and then fails at the
		* credential seam with a raw regular expression the user cannot act on.
		*/
		const ROUTE_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
		/**
		* Render the custom-provider creation card.
		* @param props - existing routes, protocol choices, wire faces, and copy.
		* @returns the creation card.
		*/
		function CustomProviderCard(props) {
			const { taken, protocols, api, t } = props;
			const [openedAt] = (0, react.useState)(() => props.revision);
			const [route, setRoute] = (0, react.useState)("");
			const [displayName, setDisplayName] = (0, react.useState)("");
			const [baseURL, setBaseURL] = (0, react.useState)("");
			const [protocol, setProtocol] = (0, react.useState)(protocols[0] ?? "");
			const [keyDraft, setKeyDraft] = (0, react.useState)("");
			const [models, setModels] = (0, react.useState)([]);
			const [busy, setBusy] = (0, react.useState)(false);
			const [failure, setFailure] = (0, react.useState)(void 0);
			/**
			* The profile write landed. Only the key write can still be outstanding, so
			* the fields that describe the provider are settled and the retry path is
			* the credential alone.
			*/
			const [committed, setCommitted] = (0, react.useState)(false);
			const [refusedUnmet, setRefusedUnmet] = (0, react.useState)(() => /* @__PURE__ */ new Set());
			const disabled = props.readOnly || busy;
			/** Everything but the key stops being editable once the provider exists. */
			const profileDisabled = disabled || committed;
			const routeInvalid = route.length > 0 && !ROUTE_PATTERN.test(route);
			const routeTaken = taken.includes(route);
			const normalizedBaseURL = baseURL.trim();
			const baseUrlInvalid = baseURL.length > 0 && !isHttpUrl(normalizedBaseURL);
			const reasoning = protocolReasoningLevels(protocol, props.reasoningLevels ?? []);
			const modelFailure = validateDeepSeekModels(models, reasoning.levelsOnly ? reasoning.levels : void 0);
			const keyValue = keyDraft.trim();
			const keyMissing = protocolNeedsKey(protocol) && keyValue.length === 0;
			const keyFailure = keyMissing ? "keyRequired" : apiKeyFailure(keyDraft);
			const unmet = new Set([
				...route.length === 0 ? ["route"] : [],
				...normalizedBaseURL.length === 0 ? ["baseURL"] : [],
				...models.length === 0 ? ["models"] : [],
				...keyMissing ? ["key"] : []
			]);
			const ready = unmet.size === 0 && !routeInvalid && !routeTaken && !baseUrlInvalid && modelFailure === void 0 && keyFailure === void 0;
			const reported = (requirement) => refusedUnmet.has(requirement) && unmet.has(requirement);
			/** Perform the create, returning a failure message or undefined. */
			const createOnce = async () => {
				const keyRef = deriveKeyRef(route);
				const storesKey = keyValue.length > 0;
				if (!committed) {
					const profile = {
						...displayName.length === 0 ? {} : { displayName },
						...storesKey ? { apiKeyEnv: keyRef } : {},
						api: protocol,
						baseURL: normalizedBaseURL,
						models: models.map((model) => ({ ...model }))
					};
					const response = await api.settings.mutate({
						ns: NS$1,
						ops: [{
							op: "set",
							path: ["providers", route],
							value: profile
						}],
						expectedRevision: openedAt
					});
					if (!response.result.ok) return response.result.error.message;
					setCommitted(true);
				}
				if (storesKey) {
					const stored = await api.credentials.set({
						ref: keyRef,
						value: keyValue
					});
					if (!stored.result.ok) return stored.result.error.message;
				}
			};
			const create = async () => {
				if (!ready) {
					setRefusedUnmet(unmet);
					return;
				}
				setBusy(true);
				setFailure(void 0);
				try {
					const outcome = await createOnce();
					if (outcome !== void 0) {
						setFailure(outcome);
						return;
					}
					props.onClose(true);
				} catch (error) {
					setFailure(messageOf$1(error));
				} finally {
					setBusy(false);
				}
			};
			return (0, react_jsx_runtime.jsxs)("div", {
				className: ModelsSection_module_css_default["editor"],
				children: [
					(0, react_jsx_runtime.jsxs)("div", {
						className: "dshFieldPair",
						children: [(0, react_jsx_runtime.jsxs)("div", {
							className: ModelsSection_module_css_default["field"],
							children: [
								(0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["fieldLabel"],
									children: t("customRoute")
								}),
								(0, react_jsx_runtime.jsx)("input", {
									className: ModelsSection_module_css_default["input"],
									type: "text",
									value: route,
									placeholder: "acme-gateway",
									"aria-label": t("customRoute"),
									"aria-invalid": routeInvalid || routeTaken || reported("route"),
									disabled: profileDisabled,
									onChange: (event) => {
										setRoute(event.target.value);
									}
								}),
								routeInvalid || routeTaken || reported("route") ? (0, react_jsx_runtime.jsx)("p", {
									className: ModelsSection_module_css_default["error"],
									children: t(routeTaken ? "customRouteTaken" : "customRouteInvalid")
								}) : (0, react_jsx_runtime.jsx)("p", {
									className: ModelsSection_module_css_default["advancedHint"],
									children: t("customRouteHint")
								})
							]
						}), (0, react_jsx_runtime.jsxs)("div", {
							className: ModelsSection_module_css_default["field"],
							children: [(0, react_jsx_runtime.jsx)("span", {
								className: ModelsSection_module_css_default["fieldLabel"],
								children: t("customDisplayName")
							}), (0, react_jsx_runtime.jsx)("input", {
								className: ModelsSection_module_css_default["input"],
								type: "text",
								value: displayName,
								placeholder: route.length === 0 ? t("customDisplayName") : route,
								"aria-label": t("customDisplayName"),
								disabled: profileDisabled,
								onChange: (event) => {
									setDisplayName(event.target.value);
								}
							})]
						})]
					}),
					(0, react_jsx_runtime.jsxs)("div", {
						className: "dshFieldPair",
						children: [(0, react_jsx_runtime.jsxs)("div", {
							className: ModelsSection_module_css_default["field"],
							children: [(0, react_jsx_runtime.jsx)("span", {
								className: ModelsSection_module_css_default["fieldLabel"],
								children: t("customApi")
							}), (0, react_jsx_runtime.jsx)("select", {
								className: `${ModelsSection_module_css_default["input"]} ${ModelsSection_module_css_default["selectInput"]}`,
								value: protocol,
								"aria-label": t("customApi"),
								disabled: profileDisabled,
								onChange: (event) => {
									setProtocol(event.target.value);
								},
								children: protocols.map((choice) => (0, react_jsx_runtime.jsx)("option", {
									value: choice,
									children: protocolLabel(t, choice)
								}, choice))
							})]
						}), (0, react_jsx_runtime.jsxs)("div", {
							className: ModelsSection_module_css_default["field"],
							children: [
								(0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["fieldLabel"],
									children: t("baseUrl")
								}),
								(0, react_jsx_runtime.jsx)("input", {
									className: ModelsSection_module_css_default["input"],
									type: "text",
									value: baseURL,
									placeholder: t("customBaseUrlPlaceholder"),
									"aria-label": t("baseUrl"),
									"aria-invalid": baseUrlInvalid || reported("baseURL"),
									disabled: profileDisabled,
									onChange: (event) => {
										setBaseURL(event.target.value);
									}
								}),
								baseUrlInvalid ? (0, react_jsx_runtime.jsx)("p", {
									className: ModelsSection_module_css_default["error"],
									children: t("customBaseUrlInvalid")
								}) : reported("baseURL") ? (0, react_jsx_runtime.jsx)("p", {
									className: ModelsSection_module_css_default["error"],
									children: t("customNeedsBaseUrl")
								}) : null
							]
						})]
					}),
					(0, react_jsx_runtime.jsxs)("div", {
						className: ModelsSection_module_css_default["field"],
						children: [
							(0, react_jsx_runtime.jsx)("span", {
								className: ModelsSection_module_css_default["fieldLabel"],
								children: t("keyInput")
							}),
							(0, react_jsx_runtime.jsx)("input", {
								className: ModelsSection_module_css_default["input"],
								type: "password",
								autoComplete: "new-password",
								value: keyDraft,
								placeholder: t("keyPlaceholder"),
								"aria-label": t("keyInput"),
								disabled,
								onChange: (event) => {
									setKeyDraft(event.target.value);
								}
							}),
							keyFailure === void 0 ? null : (0, react_jsx_runtime.jsx)("p", {
								className: keyMissing && !reported("key") ? ModelsSection_module_css_default["advancedHint"] : ModelsSection_module_css_default["error"],
								children: t(keyFailure === "keyBlank" ? "keyBlankNew" : keyFailure)
							})
						]
					}),
					(0, react_jsx_runtime.jsx)(ModelListEditor, {
						models,
						onChange: setModels,
						probe: {
							settingsNs: NS$1,
							baseURL: normalizedBaseURL,
							api: protocol,
							...keyValue.length === 0 ? {} : { apiKey: keyValue }
						},
						probeBlocked: baseUrlInvalid ? "customBaseUrlInvalid" : keyFailure === "keyBlank" ? "keyBlankNew" : keyFailure,
						reasoningLevels: reasoning.levels,
						reasoningLevelsOnly: reasoning.levelsOnly,
						api,
						t,
						disabled: profileDisabled
					}),
					modelFailure !== void 0 ? (0, react_jsx_runtime.jsx)("p", {
						className: ModelsSection_module_css_default["error"],
						children: `${t("model")} ${String(modelFailure.index + 1)}: ${t(modelFailure.key)}`
					}) : reported("models") ? (0, react_jsx_runtime.jsx)("p", {
						className: ModelsSection_module_css_default["error"],
						children: t("customNeedsModels")
					}) : null,
					failure !== void 0 ? (0, react_jsx_runtime.jsx)("p", {
						className: ModelsSection_module_css_default["error"],
						children: failure
					}) : null,
					(0, react_jsx_runtime.jsx)(EditorFooter, {
						t,
						busy,
						submitDisabled: disabled,
						submitLabel: "create",
						submitBusyLabel: "creating",
						onCancel: () => {
							props.onClose(committed);
						},
						onSubmit: () => {
							create();
						}
					})
				]
			});
		}
		//#endregion
		//#region lib/types/client/ProviderEditor.js
		/**
		* One provider's editor card, hand-written per adapter family: the primary
		* field is a single write-only **API key** input (the page never asks for an
		* environment-variable name — a typed key stores through `credentials.set`
		* under the profile's reference, deriving `<ROUTE>_API_KEY` when the profile
		* has none. The pi-ai profile records that derivation as `apiKeyEnv` only when
		* a key is entered; a blank key materializes a reference-free profile for
		* provider-native authentication);
		* the collapsed 自定义设置 area carries the per-family extras (`baseURL` for
		* both families, DeepSeek's id/name/context-window model catalog, and the
		* display name and wire protocol of a pi-ai route the adapter does not ship —
		* the two fields the create card asked that route for, editable here for the
		* same reason).
		* Reasoning effort is deliberately absent: it is a per-MODEL capability, and
		* the models under one provider disagree about it, so a provider-scoped
		* control can only be set to a value some of them reject. The composer's
		* model picker offers each model its own levels; `settings.yaml` keeps the
		* profile field for a deployment that knows its route. Everything else stays
		* owned by `settings.yaml`. Profile edits land as minimal `settings.mutate`
		* path ops against the stored section — the card names only the fields it can
		* see instead of rebuilding the whole subtree from a partial descriptor.
		*/
		/** The public DeepSeek endpoint shown as the deepseek base-URL placeholder. */
		const DEEPSEEK_PUBLIC_BASE_URL = "https://api.deepseek.com";
		/** A user-section subtree as a plain draft object (absent → empty). */
		function draftAt(namespace, path) {
			const subtree = (0, _deepseek_ai_dsh_client_schema_form.getPath)(namespace.user, path);
			if (typeof subtree !== "object" || subtree === null || Array.isArray(subtree)) return {};
			return structuredClone(subtree);
		}
		/**
		* The minimal path ops carrying `after` over `before`, both as the card sees
		* them. Only keys the card observed are named; fields absent from both sides
		* produce no op, which is why edits are path-addressed rather than a rebuilt
		* section.
		* @param base - path of the edited subtree inside the user section.
		* @param before - the subtree as loaded, or undefined when it is new.
		* @param after - the subtree as edited.
		* @returns ordered set/unset ops; empty when nothing changed.
		*/
		function pathOps(base, before, after) {
			const previous = typeof before === "object" && before !== null && !Array.isArray(before) ? before : {};
			const ops = [];
			for (const [key, value] of Object.entries(after)) {
				if (JSON.stringify(previous[key]) === JSON.stringify(value)) continue;
				ops.push({
					op: "set",
					path: [...base, key],
					value
				});
			}
			for (const key of Object.keys(previous)) if (!(key in after)) ops.push({
				op: "unset",
				path: [...base, key]
			});
			return ops;
		}
		/** The editor layout the owning namespace selects. */
		function layoutOf(ns) {
			if (ns === "llm-deepseek") return "deepseek";
			if (ns === "llm-pi-ai") return "pi-ai";
			return "unknown";
		}
		/** The credential reference this profile resolves keys through. */
		function refFor(namespace, path, provider) {
			const profile = (0, _deepseek_ai_dsh_client_schema_form.getPath)(namespace.value, path);
			const named = typeof profile === "object" && profile !== null ? profile.apiKeyEnv : void 0;
			return typeof named === "string" && named.length > 0 ? named : deriveKeyRef(provider);
		}
		/**
		* Render one provider's editing card.
		* @param props - the addressed profile plus wire faces and copy.
		* @returns the editor card.
		*/
		function ProviderEditor(props) {
			const { namespace, settingsPath, api, t } = props;
			const [draft, setDraft] = (0, react.useState)(() => draftAt(namespace, settingsPath));
			const [keyDraft, setKeyDraft] = (0, react.useState)("");
			const [keyState, setKeyState] = (0, react.useState)(void 0);
			const [busy, setBusy] = (0, react.useState)(false);
			const [failure, setFailure] = (0, react.useState)(void 0);
			const [committedOriginal, setCommittedOriginal] = (0, react.useState)(() => (0, _deepseek_ai_dsh_client_schema_form.getPath)(namespace.user, settingsPath));
			const [expectedRevision, setExpectedRevision] = (0, react.useState)(() => namespace.revision);
			const root = (0, react.useMemo)(() => (0, _deepseek_ai_dsh_client_schema_form.rehydrateSchema)(namespace.schema), [namespace.schema]);
			const node = (0, react.useMemo)(() => (0, _deepseek_ai_dsh_client_schema_form.nodeAtPath)(root, settingsPath), [root, settingsPath]);
			const fallback = (0, _deepseek_ai_dsh_client_schema_form.getPath)(namespace.value, settingsPath);
			const disabled = props.readOnly || busy;
			const layout = layoutOf(namespace.ns);
			const keyRef = refFor(namespace, settingsPath, props.provider);
			const protocols = (0, react.useMemo)(() => layout === "pi-ai" ? protocolChoices(namespace) : [], [layout, namespace]);
			const reasoningLevels = (0, react.useMemo)(() => layout === "pi-ai" ? reasoningLevelChoices(namespace, settingsPath) : [], [layout, namespace, settingsPath]);
			(0, react.useEffect)(() => {
				let stale = false;
				setKeyState(void 0);
				api.credentials.describe({ refs: [keyRef] }).then((response) => {
					if (stale || !response.result.ok) return;
					setKeyState(response.result.value.credentials[keyRef]);
				}, () => void 0);
				return () => {
					stale = true;
				};
			}, [api.credentials, keyRef]);
			const stringAt = (source, key) => {
				const value = (0, _deepseek_ai_dsh_client_schema_form.getPath)(source, [key]);
				return typeof value === "string" && value.trim().length > 0 ? value : void 0;
			};
			const setField = (key, next) => {
				const value = next === void 0 || next.trim().length === 0 ? void 0 : next;
				setDraft((current) => value === void 0 ? (0, _deepseek_ai_dsh_client_schema_form.deletePath)(current, [key]) : (0, _deepseek_ai_dsh_client_schema_form.setPath)(current, [key], value));
			};
			const profileReasoning = protocolReasoningLevels(stringAt(draft, "api") ?? stringAt(fallback, "api"), reasoningLevels);
			const modelFailure = validateDeepSeekModels((0, _deepseek_ai_dsh_client_schema_form.getPath)(draft, ["models"]), profileReasoning.levelsOnly ? profileReasoning.levels : void 0);
			const keyFailure = apiKeyFailure(keyDraft);
			const keyValue = keyDraft.trim();
			const shownKeyFailure = (props.credentialRequired === true && keyDraft.length > 0 && keyValue.length === 0 ? "keyRequired" : void 0) ?? keyFailure;
			const probeApi = stringAt(draft, "api") ?? stringAt(fallback, "api");
			const probeBaseURL = stringAt(draft, "baseURL") ?? stringAt(fallback, "baseURL");
			const probe = {
				settingsNs: namespace.ns,
				provider: props.provider,
				...probeBaseURL === void 0 ? {} : { baseURL: probeBaseURL },
				...probeApi === void 0 ? {} : { api: probeApi },
				...keyValue.length === 0 ? {} : { apiKey: keyValue }
			};
			/**
			* The write for this card, or a failure message. Every edit travels as
			* path ops against the STORED section: the draft comes from the redacted
			* descriptor, so a wholesale replace rebuilt from it could delete fields
			* outside the card. Ops name only the fields this card can see.
			*/
			const applyOnce = async () => {
				const ns = namespace.ns;
				const next = layout === "pi-ai" && stringAt(draft, "apiKeyEnv") === void 0 && stringAt(fallback, "apiKeyEnv") === void 0 && keyValue.length > 0 ? (0, _deepseek_ai_dsh_client_schema_form.setPath)(draft, ["apiKeyEnv"], keyRef) : draft;
				if (props.credentialOnly !== true) {
					const failure = validateDeepSeekModels((0, _deepseek_ai_dsh_client_schema_form.getPath)(next, ["models"]));
					/* v8 ignore next 3 -- unreachable from the card: the same failure disables submit */
					if (failure !== void 0) return `${t("model")} ${String(failure.index + 1)}: ${t(failure.key)}`;
				}
				/* v8 ignore next -- apply is only reachable from the rendered card, which required a resolved node */
				if (props.credentialOnly !== true && node !== void 0 && settingsPath.length === 0) {
					const sectionError = (0, _deepseek_ai_dsh_client_schema_form.validateDraft)(node, next);
					if (sectionError !== void 0) return sectionError;
				}
				const materializesNativeProfile = layout === "pi-ai" && fallback === void 0 && committedOriginal === void 0 && Object.keys(next).length === 0;
				const ops = props.credentialOnly === true ? [] : materializesNativeProfile ? [{
					op: "set",
					path: [...settingsPath],
					value: {}
				}] : pathOps(settingsPath, committedOriginal, next);
				if (ops.length > 0) {
					const response = await api.settings.mutate({
						ns,
						ops,
						expectedRevision
					});
					if (!response.result.ok) return response.result.error.code === "settings-conflict" ? t("conflict") : response.result.error.message;
					setCommittedOriginal((0, _deepseek_ai_dsh_client_schema_form.getPath)(response.result.value.user, settingsPath));
					setExpectedRevision(response.result.value.revision);
					setDraft(next);
				}
				if (keyValue.length > 0) {
					const stored = await api.credentials.set({
						ref: keyRef,
						value: keyValue
					});
					if (!stored.result.ok) return stored.result.error.message;
				}
				setKeyDraft("");
			};
			const apply = async () => {
				setBusy(true);
				setFailure(void 0);
				try {
					const failure = await applyOnce();
					if (failure !== void 0) {
						setFailure(failure);
						return;
					}
					props.onClose(true);
				} catch (error) {
					setFailure(messageOf$1(error));
				} finally {
					setBusy(false);
				}
			};
			if (node === void 0) return (0, react_jsx_runtime.jsx)("p", {
				className: ModelsSection_module_css_default["error"],
				children: `${props.provider}: unresolvable settings path`
			});
			const keyLocked = keyState?.writable === false;
			/**
			* The catalog beneath the user layer: what the composition entry pinned, or
			* else the schema default that `resolve` would supply. The effective value
			* cannot answer this — it still carries the stored override until the unset
			* is applied, so reading it would echo that override straight back the
			* moment reset drops it, leaving the rows unchanged until a reload.
			*/
			const inheritedModels = () => {
				return (0, _deepseek_ai_dsh_client_schema_form.getPath)(namespace.base, [...settingsPath, "models"]) ?? (0, _deepseek_ai_dsh_client_schema_form.nodeAtPath)(root, [...settingsPath, "models"])?.meta.default;
			};
			/**
			* The curated fields of one known adapter family. The family arrives
			* narrowed so the per-family branches below are total: an unknown namespace
			* renders the hint instead and never reaches this body.
			*/
			const curatedFields = (family) => {
				const ownsIdentity = family === "pi-ai" && props.declared === true;
				const customModels = (0, _deepseek_ai_dsh_client_schema_form.getPath)(draft, ["models"]);
				const modelsOverridden = (0, _deepseek_ai_dsh_client_schema_form.hasPath)(draft, ["models"]);
				const models = modelDrafts(modelsOverridden ? customModels : inheritedModels());
				const defaultContextWindow = (0, _deepseek_ai_dsh_client_schema_form.getPath)(fallback, ["defaultContextWindow"]);
				const defaultMaxTokens = (0, _deepseek_ai_dsh_client_schema_form.getPath)(fallback, ["maxTokens"]);
				const keyPlaceholder = keyLocked ? t("keyEnvLocked") : keyState?.configured === true && props.credentialRequired !== true ? t("keyStored") : family === "pi-ai" ? t("keyPlaceholderNative") : t("keyPlaceholder");
				/** What both family editors take: the rows, whose layer owns them, and the two writes. */
				const catalogProps = {
					models,
					overridden: modelsOverridden,
					reasoningLevels: profileReasoning.levels,
					reasoningLevelsOnly: profileReasoning.levelsOnly,
					t,
					disabled,
					onChange: (next) => {
						setDraft((current) => (0, _deepseek_ai_dsh_client_schema_form.setPath)(current, ["models"], next));
					},
					onReset: () => {
						setDraft((current) => (0, _deepseek_ai_dsh_client_schema_form.deletePath)(current, ["models"]));
					}
				};
				return (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [(0, react_jsx_runtime.jsxs)("div", {
					className: ModelsSection_module_css_default["field"],
					children: [
						(0, react_jsx_runtime.jsx)("span", {
							className: ModelsSection_module_css_default["fieldLabel"],
							children: t("keyInput")
						}),
						(0, react_jsx_runtime.jsx)("input", {
							className: ModelsSection_module_css_default["input"],
							type: "password",
							autoComplete: "new-password",
							value: keyDraft,
							placeholder: keyPlaceholder,
							"aria-label": t("keyInput"),
							"aria-invalid": shownKeyFailure !== void 0,
							required: props.credentialRequired === true,
							autoFocus: props.autoFocusCredential === true,
							disabled: disabled || keyLocked,
							onChange: (event) => {
								setKeyDraft(event.target.value);
							}
						}),
						shownKeyFailure === void 0 ? null : (0, react_jsx_runtime.jsx)("p", {
							className: ModelsSection_module_css_default["error"],
							children: t(shownKeyFailure)
						})
					]
				}), props.credentialOnly === true ? null : (0, react_jsx_runtime.jsxs)("details", {
					className: ModelsSection_module_css_default["customized"],
					children: [(0, react_jsx_runtime.jsx)("summary", {
						className: ModelsSection_module_css_default["customizedSummary"],
						children: t("customized")
					}), (0, react_jsx_runtime.jsxs)("div", {
						className: ModelsSection_module_css_default["customizedBody"],
						children: [
							ownsIdentity ? (0, react_jsx_runtime.jsxs)("div", {
								className: ModelsSection_module_css_default["field"],
								children: [(0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["fieldLabel"],
									children: t("customDisplayName")
								}), (0, react_jsx_runtime.jsx)("input", {
									className: ModelsSection_module_css_default["input"],
									type: "text",
									value: stringAt(draft, "displayName") ?? "",
									placeholder: stringAt((0, _deepseek_ai_dsh_client_schema_form.getPath)(namespace.base, settingsPath), "displayName") ?? props.provider,
									"aria-label": t("customDisplayName"),
									disabled,
									onChange: (event) => {
										setField("displayName", event.target.value);
									}
								})]
							}) : null,
							(0, react_jsx_runtime.jsxs)("div", {
								className: ModelsSection_module_css_default["field"],
								children: [(0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["fieldLabel"],
									children: t("baseUrl")
								}), (0, react_jsx_runtime.jsx)("input", {
									className: ModelsSection_module_css_default["input"],
									type: "text",
									value: stringAt(draft, "baseURL") ?? "",
									placeholder: family === "deepseek" ? DEEPSEEK_PUBLIC_BASE_URL : stringAt(fallback, "baseURL") ?? t("baseUrlDefault"),
									"aria-label": t("baseUrl"),
									disabled,
									onChange: (event) => {
										setField("baseURL", event.target.value === "" ? void 0 : event.target.value);
									}
								})]
							}),
							ownsIdentity ? (0, react_jsx_runtime.jsxs)("div", {
								className: ModelsSection_module_css_default["field"],
								children: [(0, react_jsx_runtime.jsx)("span", {
									className: ModelsSection_module_css_default["fieldLabel"],
									children: t("customApi")
								}), (0, react_jsx_runtime.jsxs)("select", {
									className: `${ModelsSection_module_css_default["input"]} ${ModelsSection_module_css_default["selectInput"]}`,
									value: probeApi ?? "",
									"aria-label": t("customApi"),
									disabled,
									onChange: (event) => {
										setField("api", event.target.value);
									},
									children: [probeApi === void 0 ? (0, react_jsx_runtime.jsx)("option", {
										value: "",
										children: t("customApiUnset")
									}) : null, protocols.map((choice) => (0, react_jsx_runtime.jsx)("option", {
										value: choice,
										children: protocolLabel(t, choice)
									}, choice))]
								})]
							}) : null
						]
					})]
				}), props.credentialOnly === true ? null : family === "deepseek" ? (0, react_jsx_runtime.jsx)(DeepSeekModelsEditor, {
					...catalogProps,
					defaultContextWindow: typeof defaultContextWindow === "number" ? defaultContextWindow : void 0,
					defaultMaxTokens: typeof defaultMaxTokens === "number" ? defaultMaxTokens : void 0
				}) : (0, react_jsx_runtime.jsx)(ModelListEditor, {
					...catalogProps,
					probe,
					probeBlocked: keyFailure,
					api
				})] });
			};
			return (0, react_jsx_runtime.jsxs)("div", {
				className: props.credentialOnly === true ? ModelsSection_module_css_default["addBlock"] : ModelsSection_module_css_default["editor"],
				children: [
					props.hideTitle === true ? null : (0, react_jsx_runtime.jsxs)("div", {
						className: ModelsSection_module_css_default["editorHeader"],
						children: [(0, react_jsx_runtime.jsx)("span", {
							className: ModelsSection_module_css_default["editorTitle"],
							children: props.displayName
						}), props.provider !== props.displayName ? (0, react_jsx_runtime.jsx)("span", {
							className: ModelsSection_module_css_default["editorRoute"],
							children: props.provider
						}) : null]
					}),
					layout === "unknown" ? (0, react_jsx_runtime.jsx)("p", {
						className: ModelsSection_module_css_default["advancedHint"],
						children: `${t("advancedHint")} (${namespace.ns})`
					}) : curatedFields(layout),
					failure !== void 0 ? (0, react_jsx_runtime.jsx)("p", {
						className: ModelsSection_module_css_default["error"],
						children: failure
					}) : null,
					props.credentialOnly === true || modelFailure === void 0 ? null : (0, react_jsx_runtime.jsx)("p", {
						className: ModelsSection_module_css_default["advancedHint"],
						children: `${t("model")} ${String(modelFailure.index + 1)}: ${t(modelFailure.key)}`
					}),
					(0, react_jsx_runtime.jsx)(EditorFooter, {
						t,
						busy,
						submitDisabled: disabled || layout === "unknown" || props.credentialOnly !== true && modelFailure !== void 0 || shownKeyFailure !== void 0 || props.credentialRequired === true && keyValue.length === 0,
						submitLabel: props.submitLabel ?? "apply",
						submitBusyLabel: props.submitBusyLabel ?? "applying",
						...props.cancelLabel === void 0 ? {} : { cancelLabel: props.cancelLabel },
						onCancel: () => {
							props.onClose(false);
						},
						onSubmit: () => {
							apply();
						}
					})
				]
			});
		}
		//#endregion
		//#region lib/types/client/ModelsSection.js
		/**
		* Models settings section: the provider rows joined from the configurable
		* directory, settings namespaces, and credential states, with one editor
		* card at a time. Rows expose only confirmed API-key state through accessible
		* solid configured or missing dots. A whole-section provider without a
		* configured key renders as its open setup card instead of a row, but only in
		* the first-run posture — no provider on the page can serve requests yet — and
		* only until the user closes that card; the add flow is a card carrying the
		* dormant-provider select. Each card kind owns its own open state, so closing
		* one never discards a draft in another. Every mutation writes through the
		* wire, while a provider removal first requires confirmation; the page
		* re-renders from pushed invalidations or the post-apply reload.
		*/
		/** Render an editor for either the setup posture or an expanded provider row. */
		function renderProviderEditor({ target, ...props }) {
			return (0, react_jsx_runtime.jsx)(ModelEditorBoundary,{t:props.t,children:(0, react_jsx_runtime.jsx)(ProviderEditor, {
				provider: target.provider,
				displayName: target.displayName,
				settingsPath: target.settingsPath,
				...target.declared === true ? { declared: true } : {},
				...props
			})},target.provider);
		}
		/**
		* Remove one user-added provider and its page-managed credential. Credential
		* removal comes first so a second-step failure leaves the provider row visible
		* and the whole operation safely retryable; both unsets are idempotent.
		* The settings removal names the profile rather than rebuilding its whole
		* namespace from a partial view.
		* @param api - settings and credential wire faces.
		* @param controller - the page store to refresh.
		* @param target - the provider's settings address and optional managed credential.
		* @returns the failure message, or undefined once the write and reload landed.
		*/
		async function removeProviderProfile(api, controller, target) {
			try {
				if (target.credentialRef !== void 0) {
					const credential = await api.credentials.unset({ ref: target.credentialRef });
					if (!credential.result.ok) return credential.result.error.message;
				}
				const response = await api.settings.mutate({
					ns: target.settingsNs,
					ops: [{
						op: "unset",
						path: [...target.settingsPath]
					}]
				});
				if (!response.result.ok) return response.result.error.message;
			} catch (error) {
				return messageOf$1(error);
			}
			await controller.load();
		}
		/**
		* Whether a whole-section provider still needs its first key: an unconfigured
		* credential opens the setup card instead of showing a row. This is the
		* first-run posture alone — a user who can already reach some provider gets an
		* ordinary row with the missing-key dot, since nothing here is blocking them.
		* @param row - the joined provider row.
		* @param anyUsable - whether any joined row can already serve requests.
		* @returns whether to render the setup card.
		*/
		function needsSetup(row, anyUsable) {
			if (anyUsable) return false;
			if (row.entry.settingsPath.length > 0) return false;
			return row.credential?.configured !== true;
		}
		function targetOf(row) {
			const managedRef = deriveKeyRef(row.entry.provider);
			const credentialRef = row.apiKeyEnv === managedRef && row.credential?.configured === true && row.credential.writable ? managedRef : void 0;
			return {
				provider: row.entry.provider,
				displayName: row.entry.displayName,
				settingsNs: row.entry.settingsNs,
				settingsPath: row.entry.settingsPath,
				...credentialRef === void 0 ? {} : { credentialRef },
				...row.entry.declared === true ? { declared: true } : {}
			};
		}
		/** Stable visible and accessible identity for one provider target. */
		function providerTargetLabel(target) {
			return target.provider === target.displayName ? target.provider : `${target.displayName} (${target.provider})`;
		}
		/** Replace the one provider placeholder in localized destructive-action copy. */
		function providerCopy(template, target) {
			return template.replace("{provider}", () => providerTargetLabel(target));
		}
		/**
		* Render the Models section content column.
		* @param props - slot-delivered injected dependencies.
		* @returns the section, or null while the shell has not injected yet.
		*/
		function h3Legacy(t) {
			return (0, react_jsx_runtime.jsx)("h3", {
				style: { margin: "18px 0 6px", fontSize: 15, borderTop: "1px solid var(--dsw-alias-border-l2)", paddingTop: 14 },
				children: t("auxiliaryLegacy")
			});
		}
		function ModelsSection(props) {
			const { controller, useSnapshot, api, t, renderSlot, rcController, rcUseSnapshot, rcOperations, rcSchema, rcT } = props;
			if (controller === void 0 || useSnapshot === void 0 || api === void 0 || t === void 0) return null;
			return (0,react_jsx_runtime.jsx)(ModelEditorBoundary,{t,children:(0, react_jsx_runtime.jsx)(Loaded, { injected: {
				controller,
				useSnapshot,
				api,
				t, renderSlot,
				rcController,
				rcUseSnapshot,
				rcOperations,
				rcSchema,
				rcT
			} })});
		}
        async function accountRequest(action, body = {}) {
            let response;
            try { response = await fetch(`/provider-auth/${action}`, {
                method: "POST", credentials: "same-origin",
                headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
            }); } catch (cause) { const error=cause instanceof Error?cause:new Error(String(cause));error.retryable=true;throw error; }
            let value;try { value=await response.json(); } catch { const error=new Error(`HTTP ${response.status}`);error.retryable=response.status>=500;throw error; }
            if (!response.ok) { const error=new Error(value.error || `HTTP ${response.status}`);error.retryable=response.status===408||response.status===429||response.status>=500;throw error; }
            return value;
        }
        const managerCss = ".dshModelManager{border-top:1px solid var(--dsw-alias-border-l2);padding-top:10px;margin-top:10px;display:flex;flex-direction:column;gap:9px;min-width:0}.dshModelManagerHead,.dshModelToolbar,.dshModelFooter{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.dshModelManagerHead strong{font-size:12px;font-weight:500;color:var(--dsw-alias-label-secondary);margin-right:auto}.dshModelToolbar input{flex:1;min-width:160px}.dshModelCount,.dshModelHint{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}.dshModelRows{display:flex;flex-direction:column;gap:4px;max-height:360px;overflow:auto}.dshProviderToolbar input::placeholder,.dshModelToolbar input::placeholder{color:var(--dsw-alias-label-tertiary,#6b7280);opacity:1}.dshModelDelete{flex:none;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}.dshModelDelete:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}.dshModelDelete:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.dshModelDelete:disabled{opacity:.4;cursor:default}.dshModelRow{display:flex;align-items:center;gap:10px;min-height:36px;padding:5px 7px;border-radius:7px;box-sizing:border-box}.dshModelRow:hover{background:var(--dsw-alias-interactive-bg-hover)}.dshModelIdentity{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}.dshModelName{font-size:13px;line-height:18px;overflow-wrap:anywhere}.dshModelId{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;font-family:var(--ds-font-family-code)}.dshModelVisibility{position:relative;display:inline-flex;align-items:center;gap:6px;flex:none;cursor:pointer;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}.dshModelVisibility input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:inherit}.dshModelCheckBox{box-sizing:border-box;width:16px;height:16px;border:1px solid var(--dsw-alias-border-l3);border-radius:4px;display:inline-flex;align-items:center;justify-content:center;background:var(--dsw-alias-bg-base);pointer-events:none}.dshModelVisibility[data-checked=true] .dshModelCheckBox{background:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-label-primary-foreground)}.dshModelVisibility input:focus-visible+.dshModelCheckBox{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.dshModelVisibility[data-disabled=true]{opacity:.45;cursor:default}.dshModelDetails{border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:6px 8px}.dshModelDetails summary{cursor:pointer;font-size:12px;color:var(--dsw-alias-label-secondary)}.dshModelFields{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:8px}.dshModelFields label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--dsw-alias-label-tertiary)}.dshModelFooter{justify-content:flex-end}.dshModelFooter [role=status]{margin-right:auto;font-size:12px;color:var(--dsw-alias-label-tertiary)}.dshAccountEntry+.dshAccountEntry{border-top:1px solid var(--dsw-alias-border-l2);padding-top:12px;margin-top:4px}.dshModelEmpty{padding:8px 7px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}";
        if (typeof document !== "undefined") {
            let style=document.querySelector("style[data-dsh-model-manager]");
            if(!style){style=document.createElement("style");style.dataset.dshModelManager="";style.dataset.plugin="@deepseek-ai/dsh-client-ui-settings-models";style.dataset.pluginCss="@deepseek-ai/dsh-client-ui-settings-models/ModelManager.css";document.head.appendChild(style)}
            style.textContent=managerCss+'.dshProviderIndex{display:flex;flex-wrap:wrap;gap:6px}.dshProviderIndex button{font:inherit;font-size:13px;padding:7px 12px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;border-radius:8px}.dshProviderIndex button[aria-pressed=true]{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary)}.dshModelWorkspace .dshModelHint{line-height:20px}'+'\n.dshModelWorkspace{width:100%;max-width:720px;min-width:0;box-sizing:border-box}.dshModelWorkspace>[role=tabpanel]{width:100%;min-width:0;box-sizing:border-box}.dshModelWorkspace [data-task-models]{width:100%;min-width:0}.dshModelWorkspace [hidden]{display:none!important}\n.dshModelNav{display:flex;gap:6px;border-bottom:1px solid var(--dsw-alias-border-l2);padding:0 0 10px}\n.dshModelNav button{font:inherit;font-size:14px;min-height:38px;padding:8px 16px;border:0;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}\n.dshModelNav button[aria-selected=true]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);font-weight:600}\n.dshProviderToolbar{display:flex;align-items:center;gap:10px}.dshProviderToolbar input{flex:1;min-width:100px}.dshProviderToolbar button{flex:none}\n.dshProviderToolbar button[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}\ndshModelToolbar select{width:auto;max-width:150px;flex:0 1 auto}\n.dshModelManagerHead strong{font-size:13px}.dshModelName{font-size:14px;line-height:21px}.dshModelId{font-size:12px;line-height:18px}.dshModelRow{min-height:46px;padding:8px}\n.dshModelRows{max-height:480px;gap:6px}.dshModelDetails{background:var(--dsw-alias-bg-module-platform);border:0}.dshModelDetails summary{min-height:28px;display:flex;align-items:center}\n.dshModelFooter{position:sticky;bottom:0;padding:10px;background:var(--dsw-alias-bg-base);border-top:1px solid var(--dsw-alias-border-l2);z-index:1}\n.dshModelCheckBox{width:18px;height:18px}.dshModelVisibility{min-height:36px;padding:0 4px}\n.dshAccountEntry{padding:12px 0}.dshAccountDisclosure{font-size:14px;gap:8px}.dshAccountDisclosure svg{width:18px;height:18px}\n@media(max-width:600px){.dshProviderToolbar{flex-wrap:wrap}.dshModelToolbar input{flex-basis:100%}.dshModelToolbar button{flex:1}}\n';
            style.textContent+=".dshModelReasoning{display:flex;flex-direction:column;gap:6px;margin-top:6px;min-width:0}.dshReasoningHead{display:flex;align-items:center;gap:8px}.dshReasoningToggle{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--dsw-alias-label-secondary);cursor:pointer}.dshReasoningHelp{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;border:1px solid var(--dsw-alias-border-l2);font-size:11px;color:var(--dsw-alias-label-secondary);cursor:help}.dshReasoningRow{display:grid;grid-template-columns:minmax(90px,1fr) minmax(90px,1fr) auto;gap:6px;align-items:center}.dshReasoningLabels{font-size:12px;color:var(--dsw-alias-label-secondary)}.dshReasoningAdd{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;font:inherit;font-size:12px;padding:4px 8px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);border-radius:6px;cursor:pointer}.dshReasoningAdd:disabled{opacity:.5;cursor:default}";
            style.textContent+=".dshSectionHeader{display:flex;flex-direction:column;gap:4px}.dshFieldPair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:12px}.dshFieldPair select{max-width:none}@media(width<=560px){.dshFieldPair{grid-template-columns:minmax(0,1fr)}}.dshModelPanel{display:flex;flex-direction:column;gap:12px;min-width:0}.dshRowCardOpen{border-color:transparent;background:var(--dsw-alias-bg-module-platform);padding:14px 16px}.dshRowEditorBody>div{background:none;padding:0}.dshCredentialMissing{display:inline-flex;flex:none;align-items:center;gap:6px;font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary)}.dshAccountStatus{display:inline-flex;flex:none;align-items:center;gap:6px;font-size:13px;line-height:20px;color:var(--dsw-alias-state-success-primary)}.dshFailure{display:flex;flex-direction:column;gap:4px;min-width:0}.dshAddModes{display:flex;flex-direction:column;align-items:flex-start;gap:8px}.dshAddPanel{display:flex;flex-direction:column;gap:14px}.dshAddPanel[hidden]{display:none}.dshSegmented{display:inline-grid;grid-auto-flow:column;gap:2px;padding:4px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-interactive-bg-hover)}.dshSegmented button{height:28px;padding:0 16px;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:20px;font-weight:500;white-space:nowrap;cursor:pointer}.dshSegmented button[aria-selected=true]{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-soft)}.dshSegmented button:disabled{opacity:.4;cursor:default}.dshSegmented button:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}";
        }
        function ModelVisibility({checked,disabled,onChange,label,t}) {
            return (0,react_jsx_runtime.jsxs)("label",{className:"dshModelVisibility","data-checked":checked,"data-disabled":disabled||void 0,children:[
                (0,react_jsx_runtime.jsx)("input",{type:"checkbox",checked,disabled,"aria-label":label,onChange:event=>onChange(event.target.checked)}),
                (0,react_jsx_runtime.jsx)("span",{className:"dshModelCheckBox","aria-hidden":true,children:checked?(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutline14,{size:12}):null}),
                (0,react_jsx_runtime.jsx)("span",{children:t(checked?"modelShown":"modelHidden")})
            ]});
        }
        function modelCatalog(value) {
            if (!value || typeof value.accountScope!=="string" || typeof value.settingsNs!=="string" || !Array.isArray(value.preferencePath) || !value.preferencePath.every(part=>typeof part==="string") || !Array.isArray(value.models)) throw new Error("This host does not expose model preferences");
            return {...value,models:value.models.filter(model=>model&&typeof model.id==="string"&&model.id.length>0),preferences:value.preferences??{},profileModels:Array.isArray(value.profileModels)?value.profileModels:[],namespaceRevision:value.namespaceRevision};
        }
        function draftModelRows(catalog,changes,manual,removed=new Set()) {
            const known=(catalog?.models??[]).filter(model=>!removed.has(model.id)),ids=new Set(known.map(model=>model.id));
            const missing=Object.keys(changes).filter(id=>!ids.has(id)).map(id=>({id,availability:"missing"}));
            return [...known,...missing].map(model=>({...model,...Object.fromEntries(Object.entries(changes[model.id]??{}).map(([key,edit])=>[key,edit.value]))})).concat(manual.map(model=>({...model,source:"manual",enabled:model.enabled!==false})));
        }
        function manualModelFailure(catalog,manual) {
            const ids=new Set((catalog?.models??[]).map(model=>model.id));
            for(const model of manual){
                const id=typeof model.id==="string"?model.id.trim():"";
                if(!id)return{draftId:model._draftId,key:"modelIdRequired"};
                if(ids.has(id))return{draftId:model._draftId,key:"modelIdDuplicate"};
                ids.add(id);
            }
            return null;
        }
        function preferenceOps(catalog,changes,manual,removed=new Set()) {
            const ops=[];
            for (const [id,fields] of Object.entries(changes)) for (const [field,edit] of Object.entries(fields)) {
                const current=catalog.preferences[id]?.[field];
                if (JSON.stringify(current)!==JSON.stringify(edit.base) && JSON.stringify(current)!==JSON.stringify(edit.value) && !(edit.base===void 0 && JSON.stringify(current)===JSON.stringify(edit.effectiveBase))) throw new Error("modelPreferenceConflict");
                if (JSON.stringify(current)===JSON.stringify(edit.value)) continue;
                const path=[...catalog.preferencePath,id,field];
                ops.push(edit.value===void 0?{op:"unset",path}:{op:"set",path,value:edit.value});
            }
            const remainingProfileModels=catalog.profileModels.filter(model=>!removed.has(model.id));
            if (manual.length||remainingProfileModels.length!==catalog.profileModels.length) {
                if(manualModelFailure(catalog,manual))throw new Error("modelManualIdConflict");
                ops.push({op:"set",path:[...(catalog.settingsPath??catalog.preferencePath.slice(0,-2)),"models"],value:[...remainingProfileModels,...manual.map(model=>{const {_draftId,...entry}=model;if(typeof entry.name==="string"&&!entry.name.trim())delete entry.name;return{...entry,id:entry.id.trim(),source:"manual",accountScope:catalog.accountScope}})]});
            }
            for (const id of removed) {
                if (catalog.profileModels.some(model=>model.id===id)) continue;
                const current=catalog.preferences[id]?.removed;
                if(current!==true) ops.push({op:"set",path:[...catalog.preferencePath,id,"removed"],value:true});
            }
            return ops;
        }
        async function savePreferenceDraft({provider,accountScope,changes,manual,removed=new Set(),read,write}) {
            for (let attempt=0;attempt<2;attempt++) {
                const latest=modelCatalog(await read(provider));
                if (latest.accountScope!==accountScope) throw new Error("modelAccountChanged");
                if (!Number.isSafeInteger(latest.namespaceRevision)) throw new Error("This host does not expose a model-preference revision");
                const ops=preferenceOps(latest,changes,manual,removed);
                if (!ops.length) return latest;
                const response=await write({ns:latest.settingsNs,ops,expectedRevision:latest.namespaceRevision});
                if (response.result.ok) return latest;
                if (response.result.error.code!=="settings-conflict" || attempt===1) throw new Error(response.result.error.message);
            }
        }
        class ModelEditorBoundary extends react.Component {
            constructor(props){super(props);this.state={error:null};}
            static getDerivedStateFromError(error){return{error:error instanceof Error?error.message:String(error)}}
            render(){return this.state.error?(0,react_jsx_runtime.jsxs)("div",{className:ModelsSection_module_css_default.error,role:"alert",children:[this.props.t("modelEditorFailed")," ",this.state.error,(0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,onClick:()=>this.setState({error:null}),children:this.props.t("retry")})]}):this.props.children;}
        }
        function validCapacityDraft(text) { const parsed=parseCapacity(text);return text.trim()===""||Number.isSafeInteger(parsed)&&parsed>0; }
        function ProviderModelManager({provider,api,t,disabled,revision,onSaved,onDirtyChange,initialModels=[],embedded=false,reasoningLevels=[],reasoningLevelsOnly=false}) {
            const [catalog,setCatalog]=(0,react.useState)(null),[changes,setChanges]=(0,react.useState)({}),[manual,setManual]=(0,react.useState)([]),[removed,setRemoved]=(0,react.useState)(()=>new Set()),[removeTarget,setRemoveTarget]=(0,react.useState)(null);
            const [expanded,setExpanded]=(0,react.useState)(embedded),[query,setQuery]=(0,react.useState)(""),[loading,setLoading]=(0,react.useState)(false),[saving,setSaving]=(0,react.useState)(false),[error,setError]=(0,react.useState)(null),[saved,setSaved]=(0,react.useState)(false),[nextAccount,setNextAccount]=(0,react.useState)(null);
            const [capacityText,setCapacityText]=(0,react.useState)({});
            const [visibility,setVisibility]=react.useState("all"),[pageSize,setPageSize]=react.useState(100);
            const manualSequence=(0,react.useRef)(0);
            const capacityRef=(0,react.useRef)(capacityText);capacityRef.current=capacityText;
            const mounted=(0,react.useRef)(true),generation=(0,react.useRef)(0),savingRef=(0,react.useRef)(false),catalogRef=(0,react.useRef)(catalog),changesRef=(0,react.useRef)(changes),manualRef=(0,react.useRef)(manual);
            catalogRef.current=catalog;changesRef.current=changes;manualRef.current=manual;
            const dirty=Object.keys(changes).length>0||manual.length>0||removed.size>0||Object.keys(capacityText).length>0;
            (0,react.useEffect)(()=>{onDirtyChange?.(dirty);const sources=window.__DSH_DIRTY_SOURCES__??(window.__DSH_DIRTY_SOURCES__=new Set());if(dirty)sources.add(provider);else sources.delete(provider);window.__DSH_SETTINGS_DIRTY__=sources.size>0;return()=>{sources.delete(provider);window.__DSH_SETTINGS_DIRTY__=sources.size>0}},[dirty,onDirtyChange,provider]);
            const invalidCapacity=Object.values(capacityText).some(text=>!validCapacityDraft(text));
            const manualFailure=manualModelFailure(catalog,manual);
            const message=reason=>{const key=reason instanceof Error?reason.message:String(reason);return ["modelPreferenceConflict","modelManualIdConflict","modelAccountChanged"].includes(key)?t(key):key};
            const load=(0,react.useCallback)(async(action="models")=>{
                if(savingRef.current)return;
                const version=++generation.current;setLoading(true);setError(null);
                try{
                    if(action==="refresh"&&(provider==="opencode-free"||provider==="opencode-free-responses")){await freeModelRequest("refresh",{});action="models";}
                    const next=modelCatalog(await accountRequest(action,{provider}));
                    if(!mounted.current||generation.current!==version)return;
                    if(catalogRef.current&&next.accountScope!==catalogRef.current.accountScope&&(Object.keys(changesRef.current).length||manualRef.current.length||Object.keys(capacityRef.current).length)) {setNextAccount(next);setError(t("modelAccountChanged"));return;}
                    setCatalog(next);setNextAccount(null);
                }catch(reason){if(mounted.current&&generation.current===version)setError(message(reason));}
                finally{if(mounted.current&&generation.current===version)setLoading(false);}
            },[provider,t]);
            (0,react.useEffect)(()=>{mounted.current=true;load();return()=>{mounted.current=false;++generation.current}},[load,revision]);
            const edit=(id,field,value)=>{
                setSaved(false);setError(null);
                setChanges(current=>{
                    const next={...current},fields={...(current[id]??{})},base=Object.prototype.hasOwnProperty.call(fields,field)?fields[field].base:catalogRef.current?.preferences[id]?.[field];
                    const original=catalogRef.current?.models.find(model=>model.id===id);
                    const effectiveBase=Object.prototype.hasOwnProperty.call(fields,field)?fields[field].effectiveBase:field==="enabled"?original?.enabled!==false:original?.[field];
                    if(JSON.stringify(value)===JSON.stringify(effectiveBase))delete fields[field];else fields[field]={base,effectiveBase,value};
                    if(Object.keys(fields).length)next[id]=fields;else delete next[id];return next;
                });
            };
            const rows=draftModelRows(catalog??{models:initialModels},changes,manual,removed);
            const reasoningFailure=rows.map((model,index)=>{const efforts=readReasoningEfforts(model);if(efforts===void 0)return null;if(reasoningLevelsOnly&&efforts.some(([level,wire])=>outsideReasoningLevels(reasoningLevels,level,wire)))return{index,key:"modelReasoningLevelsOnly"};if(efforts.some(([level,wire])=>!acceptedReasoningValue(level,wire)))return{index,key:"modelReasoningValueRequired"};if(!efforts.some(([level])=>level!=="off"))return{index,key:"modelReasoningNeedsLevel"};return null;}).find(Boolean)??null;
            const filter=query.trim().toLocaleLowerCase();
            const visible=rows.filter(model=>model._draftId||((!filter||(model.id+" "+(model.name??"")).toLocaleLowerCase().includes(filter))&&(visibility==="all"||(model.enabled!==false)===(visibility==="shown"))));
            const shown=expanded?[...visible.filter(model=>!model._draftId).slice(0,pageSize),...visible.filter(model=>model._draftId)]:[...visible.filter(model=>!model._draftId).slice(0,6),...visible.filter(model=>model._draftId)];
            const editable=!disabled&&!saving&&catalog!==null&&nextAccount===null;
            const update=(model,field,value)=>{
                const manualIndex=model._draftId?manual.findIndex(candidate=>candidate._draftId===model._draftId):-1;
                if(manualIndex>=0){setManual(current=>current.map((row,index)=>index===manualIndex?{...row,[field]:value}:row));setSaved(false);return;}
                edit(model.id,field,value);
            };
            const save=async()=>{
                if(savingRef.current||!editable||!dirty||invalidCapacity||manualFailure||reasoningFailure)return;
                savingRef.current=true;setSaving(true);setSaved(false);setError(null);++generation.current;
                try{
                    await savePreferenceDraft({provider,accountScope:catalog.accountScope,changes,manual,removed,read:id=>accountRequest("models",{provider:id}),write:payload=>api.settings.mutate(payload)});
                    if(!mounted.current)return;
                    setChanges({});changesRef.current={};setManual([]);manualRef.current=[];setRemoved(new Set());setCapacityText({});setSaved(true);
                    try{setCatalog(modelCatalog(await accountRequest("models",{provider})))}catch(reason){setError(message(reason))}
                    if(onSaved)await onSaved();
                }catch(reason){if(mounted.current)setError(message(reason));}
                finally{savingRef.current=false;if(mounted.current)setSaving(false);}
            };
            const cancel=()=>{setChanges({});changesRef.current={};setManual([]);manualRef.current=[];setRemoved(new Set());setCapacityText({});setError(null);setSaved(false);if(nextAccount){setCatalog(nextAccount);setNextAccount(null)}else load();};
            const button=(label,action,extra={})=>(0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,onClick:action,disabled:disabled||saving,...extra,children:label});
            const modelField=(model,index,field)=>{
                const capacity=field==="contextWindow"||field==="maxTokens",key=`${model._draftId??model.id}:${field}`;
                const value=capacity?(capacityText[key]??(typeof model[field]==="number"?formatCapacity(model[field]):"")):model[field]??"";
                const label=field==="id"?t("modelId"):field==="name"?t("modelName"):t(field==="contextWindow"?"modelContextWindow":"modelMaxTokens");
                return (0,react_jsx_runtime.jsxs)("label",{children:[label,(0,react_jsx_runtime.jsx)("input",{type:"text",className:ModelsSection_module_css_default.input,value,disabled:!editable,required:field==="id",autoFocus:field==="id",placeholder:field==="name"?t("modelNamePlaceholder"):void 0,"aria-label":field==="id"||model._draftId&&field==="name"?`${label} ${index+1}`:`${model.id||index+1} ${field}`,"aria-invalid":capacity?!validCapacityDraft(value):field==="id"&&manualFailure?.draftId===model._draftId,onChange:event=>{const text=event.target.value;if(capacity){setCapacityText(current=>({...current,[key]:text}));const parsed=parseCapacity(text);if(validCapacityDraft(text))update(model,field,parsed)}else update(model,field,field==="id"?text:text||void 0)}})]},field);
            };
             const removeManual=model=>{setManual(current=>current.filter(row=>row._draftId!==model._draftId));setCapacityText(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(model._draftId+":"))));setSaved(false);setError(null);};
             const removeModelNow=model=>{setRemoved(current=>{const next=new Set(current);next.add(model.id);return next});setRemoveTarget(null);setSaved(false);setError(null);};
             const removeModel=model=>setRemoveTarget(model);
            return (0,react_jsx_runtime.jsxs)("section",{className:"dshModelManager","data-model-manager":provider,"aria-label":t("models"),children:[
                (0,react_jsx_runtime.jsxs)("div",{className:"dshModelManagerHead",children:[(0,react_jsx_runtime.jsx)("strong",{children:`${t("models")} · ${rows.filter(model=>model.enabled!==false).length} / ${rows.length} ${t("modelShown")}`}),!embedded&&button(t(expanded?"modelCollapse":"modelManage"),()=>setExpanded(value=>!value),{"aria-expanded":expanded}),button(t("modelRefresh"),()=>load("refresh"),{disabled:disabled||saving||loading})]}),
                expanded&&(0,react_jsx_runtime.jsxs)("div",{className:"dshModelToolbar",children:[(0,react_jsx_runtime.jsx)("input",{type:"search",className:ModelsSection_module_css_default.input,value:query,"aria-label":t("modelSearch"),placeholder:t("modelSearch"),onChange:event=>{setQuery(event.target.value);setPageSize(100)}}),(0,react_jsx_runtime.jsx)("select",{className:ModelsSection_module_css_default.input,value:visibility,"aria-label":t("modelVisibilityFilter"),onChange:event=>{setVisibility(event.target.value);setPageSize(100)},children:["all","shown","hidden"].map(value=>(0,react_jsx_runtime.jsx)("option",{value,children:t(value==="all"?"modelAll":value==="shown"?"modelShown":"modelHidden")},value))}),button(t("modelShowFiltered"),()=>visible.forEach(model=>update(model,"enabled",true)),{disabled:!editable||visible.length===0}),button(t("modelHideFiltered"),()=>visible.forEach(model=>update(model,"enabled",false)),{disabled:!editable||visible.length===0})]}),
                loading&&(0,react_jsx_runtime.jsx)("div",{className:"dshModelHint",role:"status",children:t("loading")}),
                (0,react_jsx_runtime.jsx)("div",{className:"dshModelRows",children:shown.map((model,index)=>(0,react_jsx_runtime.jsxs)("div",{"data-model-id":model.id,"data-model-draft":model._draftId,className:model._draftId?ModelsSection_module_css_default.modelEntry:void 0,children:[
                    (0,react_jsx_runtime.jsxs)("div",{className:"dshModelRow",children:[(0,react_jsx_runtime.jsxs)("div",{className:"dshModelIdentity",children:[(0,react_jsx_runtime.jsx)("span",{className:"dshModelName",children:model._draftId?t("modelManualNew"):model.name||model.id}), !model._draftId&&(0,react_jsx_runtime.jsx)("span",{className:"dshModelId",children:model.id})]}),!model._draftId&&button((0,react_jsx_runtime.jsx)("svg",{width:16,height:16,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.6,"aria-hidden":true,children:(0,react_jsx_runtime.jsx)("path",{d:"M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6",strokeLinecap:"round",strokeLinejoin:"round"})}),()=>removeModel(model),{"aria-label":`${t("modelDelete")} ${model.name||model.id}`,title:t("modelDelete"),disabled:!editable,className:"dshModelDelete"})]}),
                    model._draftId&&(0,react_jsx_runtime.jsx)("div",{className:"dshModelFields",children:[modelField(model,index,"id"),modelField(model,index,"name")]}),
                    expanded&&(0,react_jsx_runtime.jsxs)("details",{className:"dshModelDetails",children:[(0,react_jsx_runtime.jsx)("summary",{children:t("modelAdvanced")}), (0,react_jsx_runtime.jsx)("div",{className:"dshModelFields",children:[...(!model._draftId?["name"]:[]),"contextWindow","maxTokens"].map(field=>modelField(model,index,field))}),(0,react_jsx_runtime.jsx)(ModelReasoningEfforts,{model,levels:reasoningLevels,levelsOnly:reasoningLevelsOnly,position:index+1,disabled:!editable,t,onChange:next=>{const value=next.reasoningEfforts;if(model._draftId){update(model,"reasoningEfforts",value);return}const original=catalogRef.current?.models.find(row=>row.id===model.id);const offValue=original?.reasoningEfforts===void 0||original.reasoningEfforts===false?void 0:false;update(model,"reasoningEfforts",value===void 0?offValue:value)}})]}),
                     model._draftId&&button(t("modelManualRemove"),()=>removeManual(model),{"aria-label":`${t("modelManualRemove")} ${index+1}`,disabled:!editable}),
                ]},model._draftId??model.id??`new-${index}`))}),
                expanded&&visible.length>shown.length&&button(t("modelLoadMore"),()=>setPageSize(value=>value+100)),
                !shown.length&&(0,react_jsx_runtime.jsx)("div",{className:"dshModelEmpty",children:t(catalog?"modelNoMatches":"modelCatalogUnavailable")}),
                !expanded&&rows.length>shown.length&&(0,react_jsx_runtime.jsx)("div",{className:"dshModelCount",children:t("modelMoreCount").replace("{count}",String(rows.length-shown.length))}),
                expanded&&button(t("modelManualAdd"),()=>{const id=`manual-${++manualSequence.current}`;setManual(current=>[...current,{_draftId:id,id:"",enabled:true}]);setSaved(false);setError(null)},{disabled:!editable}),
                (0,react_jsx_runtime.jsx)("div",{className:"dshModelHint",children:t("modelPreferencesHint")}),
                error&&(0,react_jsx_runtime.jsx)("p",{className:ModelsSection_module_css_default.error,role:"alert",children:error}),
                invalidCapacity&&(0,react_jsx_runtime.jsx)("p",{className:ModelsSection_module_css_default.error,role:"alert",children:t("modelCapacityDraftInvalid")}),
                manualFailure&&(0,react_jsx_runtime.jsx)("p",{className:ModelsSection_module_css_default.error,role:"alert",children:t(manualFailure.key)}),
                reasoningFailure&&(0,react_jsx_runtime.jsx)("p",{className:ModelsSection_module_css_default.error,role:"alert",children:t(reasoningFailure.key)}),
                 (dirty||saved)&&(0,react_jsx_runtime.jsxs)("div",{className:"dshModelFooter",children:[(0,react_jsx_runtime.jsx)("span",{role:"status",children:t(saved?"modelPreferencesSaved":"modelUnsaved")}),dirty&&button(t("cancel"),cancel),dirty&&(0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.primaryButton,disabled:!editable||invalidCapacity||manualFailure!==null||reasoningFailure!==null,onClick:save,children:t(saving?"applying":"apply")})]}),
                 (0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal,{open:removeTarget!==null,onClose:()=>setRemoveTarget(null),title:t("modelRemoveTitle"),closeLabel:t("cancel"),description:removeTarget?`${t(removeTarget.source==="manual"?"modelDeleteDescription":"modelRemoveDescription")} ${removeTarget.name||removeTarget.id}`:"",footer:(0,react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment,{children:[(0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button,{variant:"outline",autoFocus:true,onClick:()=>setRemoveTarget(null),children:t("cancel")}), (0,react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button,{variant:"outline",className:ModelsSection_module_css_default.deleteConfirm,onClick:()=>removeModelNow(removeTarget),children:t(removeTarget?.source==="manual"?"modelDeleteConfirm":"modelRemoveConfirm")})]})})
            ]});
        }

        async function freeModelRequest(action="models",body) {
            const response=await fetch(`/__dsh-free/${action}`,{method:body===void 0?"GET":"POST",credentials:"same-origin",...(body===void 0?{}:{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})});
            const value=await response.json();if(!response.ok)throw new Error(value.error||`HTTP ${response.status}`);return value;
        }
        function FreeModelsSection({controller,t}) {
            const [report,setReport]=(0,react.useState)(null),[error,setError]=(0,react.useState)(null),[busy,setBusy]=(0,react.useState)(false),[query,setQuery]=(0,react.useState)(""),[notice,setNotice]=(0,react.useState)(null);
            const mounted=(0,react.useRef)(true),busyRef=(0,react.useRef)(false),generation=(0,react.useRef)(0);
            const load=(0,react.useCallback)(async()=>{const version=++generation.current;try{const next=await freeModelRequest();if(mounted.current&&version===generation.current){setReport(next);setError(next.error||null)}}catch(reason){if(mounted.current&&version===generation.current)setError(messageOf$1(reason))}},[]);
            (0,react.useEffect)(()=>{mounted.current=true;load();return()=>{mounted.current=false;++generation.current}},[load]);
            (0,react.useEffect)(()=>{if(!report?.refreshing&&!report?.models?.some(row=>row.status==="testing"))return;const timer=setTimeout(load,1500);return()=>clearTimeout(timer)},[report,load]);
            const act=async(action,body)=>{if(busyRef.current)return;busyRef.current=true;setBusy(true);setError(null);setNotice(null);try{await freeModelRequest(action,body);if(action==="enable"){await controller.load();if(mounted.current)setNotice(t("freeEnabled"))}await load()}catch(reason){if(mounted.current)setError(messageOf$1(reason))}finally{busyRef.current=false;if(mounted.current)setBusy(false)}};
            const filter=query.trim().toLocaleLowerCase(),rows=(report?.models??[]).filter(row=>!filter||`${row.model} ${row.name||""} ${row.provider}`.toLocaleLowerCase().includes(filter));
            const stamp=value=>{if(value===void 0||value===null)return t("freeNeverVerified");const date=new Date(value);return Number.isNaN(date.getTime())?t("freeNeverVerified"):date.toLocaleString()};
            const status=row=>t(({available:"freeAvailable",testing:"freeTesting",pending:"freePending",unavailable:"freeUnavailable",rate_limited:"freeRateLimited",retired:"freeRetired"})[row.status]||"freePending");
            return (0,react_jsx_runtime.jsxs)("div",{className:ModelsSection_module_css_default.section,"data-free-models":true,children:[
                (0,react_jsx_runtime.jsx)("h2",{className:ModelsSection_module_css_default.title,children:t("freeTitle")}),
                (0,react_jsx_runtime.jsx)("p",{className:ModelsSection_module_css_default.intro,children:t("freeIntro")}),
                (0,react_jsx_runtime.jsxs)("div",{className:"dshModelToolbar",children:[(0,react_jsx_runtime.jsx)("input",{type:"search",className:ModelsSection_module_css_default.input,"aria-label":t("modelSearch"),placeholder:t("modelSearch"),value:query,onChange:event=>setQuery(event.target.value)}),(0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:busy||report?.refreshing,onClick:()=>act("refresh",{}),children:t(report?.refreshing?"freeRefreshing":"freeRefresh")})]}),
                (0,react_jsx_runtime.jsx)("p",{className:"dshModelHint",children:t("freeTestHint")}),
                !report&&(0,react_jsx_runtime.jsx)("p",{role:"status",className:"dshModelHint",children:t("freeReading")}),
                rows.map(row=>(0,react_jsx_runtime.jsxs)("article",{className:ModelsSection_module_css_default.rowCard,"data-free-model":row.model,children:[
                    (0,react_jsx_runtime.jsxs)("div",{className:ModelsSection_module_css_default.rowHead,children:[(0,react_jsx_runtime.jsx)("strong",{className:ModelsSection_module_css_default.rowName,children:row.name||row.model}),(0,react_jsx_runtime.jsx)("span",{className:ModelsSection_module_css_default.rowTag,children:status(row)})]}),
                    (0,react_jsx_runtime.jsx)("div",{className:"dshModelId",children:`${row.provider||"OpenCode Zen"} / ${row.model} · ${row.api||t("freeProtocolPending")}`}),
                    (0,react_jsx_runtime.jsxs)("div",{className:"dshModelHint",children:[`${t("freeVerifiedAt")}: ${stamp(row.verifiedAt)}`,row.reason?` · ${row.reason}`:""]}),
                    (0,react_jsx_runtime.jsxs)("div",{className:ModelsSection_module_css_default.rowActions,children:[
                        (0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:busy||row.status==="testing"||row.status==="retired"||!row.freePricingVerified,onClick:()=>act("test",{model:row.model}),children:t(row.status==="testing"?"freeTesting":"freeTest")}),
                        (0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.primaryButton,disabled:busy||row.status!=="available"||row.available!==true||row.freePricingVerified!==true,onClick:()=>act("enable",{model:row.model}),children:t("freeEnable")})
                    ]})
                ]},row.provider+"/"+row.model)),
                report&&!rows.length&&(0,react_jsx_runtime.jsx)("p",{className:"dshModelHint",role:report.refreshing&&!report.models?.length?"status":void 0,children:t(report.refreshing&&!report.models?.length?"freeReading":"modelNoMatches")}),
                notice&&(0,react_jsx_runtime.jsx)("p",{role:"status",className:ModelsSection_module_css_default.savedNotice,children:notice}),
                error&&(0,react_jsx_runtime.jsx)("p",{role:"alert",className:ModelsSection_module_css_default.error,children:error})
            ]});
        }


        if(typeof document!=="undefined"&&!document.querySelector("style[data-account-navigation]")){const style=document.createElement("style");style.dataset.accountNavigation="";style.textContent=".dshSidebarAccount{width:100%;min-width:0;max-width:100%;box-sizing:border-box;display:flex;align-items:stretch}.dshSidebarAccount>div{width:100%;min-width:0;max-width:100%;display:flex}.dshAccountBadges{flex:1;min-width:0;max-width:100%;overflow-x:hidden}.dshAccountBadge{display:flex;width:100%;max-width:100%;min-width:0;box-sizing:border-box;align-items:center;align-self:stretch;justify-content:flex-start;padding:8px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;flex-shrink:0}.dshAccountBadge svg{flex-shrink:0}.dshAccountBadge[data-rail]{justify-content:center}.dshAccountBadge:hover{background:var(--dsw-alias-interactive-bg-hover)}.dshAccountBadge>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;text-align:left}.dshAccountDisclosure{display:inline-flex;align-items:center;gap:8px;padding:6px 0;border:0;background:none;color:inherit;font:inherit;font-weight:500;cursor:pointer;min-width:0;text-align:left}.dshAccountEntry[hidden],.dshAccountEntry [hidden]{display:none!important}.dshAccountDialog{width:min(560px,calc(100vw - 32px))}.dshAccountSwitcher{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.dshAccountSwitcher>button{flex:1 1 160px;min-width:0;min-height:38px;padding:8px 14px;border:1px solid var(--dsw-alias-border-l2,#dedede);border-radius:10px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-secondary);font:inherit;line-height:20px;white-space:normal;overflow-wrap:anywhere;cursor:pointer}.dshAccountSwitcher>button[aria-pressed=true]{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5);border-color:var(--dsw-alias-label-primary,#202124);color:var(--dsw-alias-label-primary);font-weight:600}.dshAccountSwitcher>button:disabled{opacity:.5;cursor:default}.dshAccountSwitcher>button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d6bfe);outline-offset:2px}.dshAccountDialog button,.dshAccountDialog input{font:inherit}.dshAccountSessionList{display:grid;gap:8px;margin:12px 0}.dshAccountSessionRow{display:flex;gap:8px;align-items:center;padding:10px 0;border-bottom:1px solid var(--border-subtle,#8883);flex-wrap:wrap}.dshAccountSessionIdentity{flex:1;min-width:120px;overflow-wrap:anywhere}.dshAccountSessionIdentity small{display:block;opacity:.65;margin-top:4px}";document.head.appendChild(style)}
        function createAccountDirectory() {
            const store=(0,_deepseek_ai_dsh_client_runtime_client.createSnapshotStore)({accounts:[],status:"idle",error:null});
            let flight=null,updated=0,disposed=false,generation=0;
            return {store,dispose(){disposed=true;generation++},invalidate(){updated=0;generation++},async load(force=false){
                if(disposed)return;
                if(flight)return flight;
                if(!force&&updated&&Date.now()-updated<60000)return store.getSnapshot();
                store.update(value=>{value.status="loading";value.error=null});
                flight=(async()=>{
                    while(!disposed){
                        const version=generation;
                        try {
                            const value=await accountRequest("providers");
                            if(disposed)break;
                            if(version!==generation)continue;
                            updated=Date.now();store.set({accounts:Array.isArray(value.providers)?value.providers:[],status:"ready",error:null});
                            break;
                        } catch(error){
                            if(disposed)break;
                            if(version!==generation)continue;
                            store.update(value=>{value.status="error";value.error=messageOf$1(error)});throw error;
                        }
                    }
                    return store.getSnapshot();
                })().finally(()=>{flight=null});
                return flight;
            }};
        }
        function AccountSessionList({account,t,disabled,onSwitch,onLogout}) {
            const h=react.createElement,rows=account.accounts??[];
            return h("div",{className:"dshAccountSessionList","aria-label":t("accountSaved")},...rows.map((item,index)=>h("div",{key:item.accountScope,className:"dshAccountSessionRow","data-account-scope":item.accountScope},
                h("div",{className:"dshAccountSessionIdentity"},h("strong",null,item.label||item.accountId||`${t("accountLabel")} ${index+1}`),h("small",null,item.active?t("accountCurrent"):item.needsLogin?t("accountNeedsLogin"):t("accountSavedLogin"))),
                h("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:disabled||item.active||item.needsLogin,"aria-pressed":item.active===true,onClick:()=>onSwitch(item.accountScope)},t(item.active?"accountCurrent":"accountSwitch")),
                onLogout&&h("button",{type:"button",className:ModelsSection_module_css_default.dangerButton,disabled,onClick:()=>onLogout(item.accountScope)},t("accountRemove")))));
        }
        async function taskModelRequest(action,body={}) {
            const response=await fetch(`/task-models/${action}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
            const value=await response.json();if(!response.ok)throw new Error(value.error||`HTTP ${response.status}`);return value;
        }
        function NativeCapabilityDetails({data,t}) {
            const h=react.createElement;if(!data)return null;
            const label=value=>t(`nativeState.${value||"unverified"}`);
            return h("div",{"data-native-lifecycle":data.state,style:{gridColumn:"1/-1",fontSize:12,overflowWrap:"anywhere"}},
                h("div",null,[t(data.registered?"nativeRegistered":"nativeUnregistered"),label(data.authorization),label(data.state)].join(" · ")),
                h("div",null,t("nativeScope")),
                ...(data.observations||[]).map((row,i)=>h("div",{key:i,"data-native-observation":row.model},`${row.model} / ${row.operation}${row.driverModel?` · ${t("nativeDriver")} ${row.driverModel}`:""} · ${label(row.expiresAt*1000<=Date.now()?"unverified":row.state)}${row.expired?` · ${t("nativeExpired")}`:""}`)));
        }

        const AUXILIARY_LABELS = {
            "session-title": { en: "Titles", zh: "标题" },
            "timeline-report": { en: "Reports", zh: "报告" },
            "auto-review": { en: "Review", zh: "自动审查" },
            "translation": { en: "Translation", zh: "翻译" }
        };
        function auxiliaryRouteValue(selection) {
            if (selection === "automatic" || selection === "auxiliary" || selection === "primary" || !selection) return selection || "";
            if (typeof selection === "object" && selection.provider && selection.model) return `route::${selection.provider}::${selection.model}`;
            return "";
        }
        function auxiliaryDecode(encoded) {
            if (encoded.startsWith("route::")) {
                const parts = encoded.split("::");
                if (parts.length === 3) return { provider: parts[1], model: parts[2] };
                return "";
            }
            return encoded;
        }
        function auxiliaryEncode(encoded) {
            const value = auxiliaryDecode(encoded);
            if (typeof value === "object" && value.provider && value.model) return { provider: value.provider, model: value.model };
            return value;
        }
        function AuxiliaryModelsPanel({ api, t, disabled }) {
            const h = react.createElement;
            const [catalog, setCatalog] = react.useState(null);
            const [views, setViews] = react.useState(new Map());
            const [sharedModel, setSharedModel] = react.useState("automatic");
            const [sharedEffort, setSharedEffort] = react.useState("");
            const [slots, setSlots] = react.useState([]);
            const [drafts, setDrafts] = react.useState({});
            const [initial, setInitial] = react.useState("{}");
            const [loading, setLoading] = react.useState(true);
            const [busy, setBusy] = react.useState(false);
            const [error, setError] = react.useState("");
            const [status, setStatus] = react.useState("");
            const alive = react.useRef(true);
            const load = react.useCallback(async () => {
                setLoading(true); setError("");
                try {
                    const [catalogResponse, settingsResponse] = await Promise.all([api.models.catalog({}), api.settings.describe({})]);
                    if (!catalogResponse.result.ok) throw new Error(catalogResponse.result.error?.message || t("auxiliarySettingsFailed"));
                    if (!settingsResponse.result.ok) throw new Error(settingsResponse.result.error?.message || t("auxiliarySettingsFailed"));
                    const nextCatalog = catalogResponse.result.value;
                    const namespaceViews = new Map((settingsResponse.result.value.namespaces || []).map((item) => [item.ns, item]));
                    const readValue = (ns) => namespaceViews.get(ns)?.value || {};
                    const shared = readValue("auxiliary-model");
                    const nextSharedModel = auxiliaryRouteValue(shared.model || "automatic") || "automatic";
                    const nextSharedEffort = shared.reasoningEffort || "";
                    const nextSlots = nextCatalog.auxiliarySlots || [];
                    const nextDrafts = {};
                    for (const slot of nextSlots) {
                        const value = readValue(slot.settingsNs);
                        nextDrafts[slot.id] = { model: auxiliaryRouteValue(value.model || ""), effort: value.reasoningEffort || "" };
                    }
                    if (!alive.current) return;
                    setCatalog(nextCatalog); setViews(namespaceViews);
                    setSharedModel(nextSharedModel); setSharedEffort(nextSharedEffort);
                    setSlots(nextSlots); setDrafts(nextDrafts);
                    setInitial(JSON.stringify({ sharedModel: nextSharedModel, sharedEffort: nextSharedEffort, drafts: nextDrafts }));
                } catch (reason) {
                    if (alive.current) setError(reason instanceof Error ? reason.message : String(reason));
                } finally {
                    if (alive.current) setLoading(false);
                }
            }, [api, t]);
            react.useEffect(() => { alive.current = true; load(); return () => { alive.current = false; }; }, [load]);
            const labelFor = (slot) => {
                const zh = String(t("auxiliaryModels") || "").indexOf("辅助") === 0;
                return (AUXILIARY_LABELS[slot.id] && AUXILIARY_LABELS[slot.id][zh ? "zh" : "en"]) || slot.id;
            };
            const groups = catalog?.groups || [];
            const modelOptions = (includeAutomatic, defaultLabel) => {
                const options = [];
                if (includeAutomatic) {
                    options.push(h("option", { key: "automatic", value: "automatic" }, t("auxiliaryAutomatic")));
                } else {
                    options.push(h("option", { key: "default", value: "" }, defaultLabel));
                    options.push(h("option", { key: "auxiliary", value: "auxiliary" }, t("auxiliaryUseDefault")));
                    options.push(h("option", { key: "primary", value: "primary" }, t("auxiliaryPrimary")));
                }
                for (const group of groups) {
                    options.push(h("optgroup", { key: group.id, label: group.name },
                        ...(group.models || []).map((model) => h("option", { key: `${group.id}/${model.id}`, value: `route::${group.id}::${model.id}` }, model.name || model.id))));
                }
                return options;
            };
            const effortsFor = (provider, model) => {
                if (!provider || !model) return [];
                const group = groups.find((item) => item.id === provider);
                const entry = group?.models?.find((item) => item.id === model);
                return entry?.reasoning?.efforts || [];
            };
            const resolvedFor = (encoded, slot) => {
                const value = auxiliaryDecode(encoded);
                if (typeof value === "object") return value;
                const sharedValue = auxiliaryDecode(sharedModel);
                if (typeof sharedValue === "object") return sharedValue;
                const automatic = catalog?.auxiliaryAutomatic;
                if (value === "primary" || (slot && slot.defaultModel === "primary" && value === "")) return catalog?.default || null;
                if (automatic && typeof automatic === "object") return automatic;
                return catalog?.default || null;
            };
            const effortOptions = (encoded, slot) => {
                const route = resolvedFor(encoded, slot);
                return [h("option", { key: "default", value: "" }, t("auxiliaryDefault")), ...effortsFor(route?.provider, route?.model).map((effort) => h("option", { key: effort.id, value: effort.id }, effort.name || effort.id))];
            };
            const updateDraft = (slotId, patch) => setDrafts((old) => ({ ...old, [slotId]: { ...old[slotId], ...patch } }));
            const save = async () => {
                if (busy || disabled) return;
                setBusy(true); setError(""); setStatus("");
                try {
                    const current = JSON.parse(initial || "{}");
                    const beforeDrafts = current.drafts || {};
                    const writes = [];
                    if (current.sharedModel !== sharedModel || current.sharedEffort !== sharedEffort) {
                        const view = views.get("auxiliary-model");
                        writes.push({ ns: "auxiliary-model", revision: view?.revision, ops: [
                            { op: "set", path: ["model"], value: auxiliaryEncode(sharedModel) },
                            sharedEffort ? { op: "set", path: ["reasoningEffort"], value: sharedEffort } : { op: "unset", path: ["reasoningEffort"] }
                        ] });
                    }
                    for (const slot of slots) {
                        const before = beforeDrafts[slot.id] || {};
                        const after = drafts[slot.id] || {};
                        if (before.model === after.model && before.effort === after.effort) continue;
                        const view = views.get(slot.settingsNs);
                        const ops = [];
                        if (after.model) ops.push({ op: "set", path: ["model"], value: auxiliaryEncode(after.model) });
                        else ops.push({ op: "unset", path: ["model"] });
                        if (after.effort) ops.push({ op: "set", path: ["reasoningEffort"], value: after.effort });
                        else ops.push({ op: "unset", path: ["reasoningEffort"] });
                        writes.push({ ns: slot.settingsNs, revision: view?.revision, ops });
                    }
                    for (const write of writes) {
                        const response = await api.settings.mutate({ ns: write.ns, ops: write.ops, expectedRevision: write.revision });
                        if (!response.result.ok) throw new Error(response.result.error?.message || t("auxiliarySettingsFailed"));
                    }
                    setStatus(t("auxiliarySaved"));
                    await load();
                } catch (reason) {
                    setError(reason instanceof Error ? reason.message : String(reason));
                } finally {
                    setBusy(false);
                }
            };
            const rowStyle = { display: "grid", gridTemplateColumns: "minmax(110px,1fr) minmax(180px,1.4fr) minmax(140px,1fr)", gap: 8, alignItems: "center", marginBottom: 10 };
            const selectStyle = { padding: "7px 10px", border: "1px solid var(--dsw-alias-border-l2)", borderRadius: 8, background: "var(--dsw-alias-bg-base)", color: "inherit", font: "inherit", minWidth: 0 };
            const notices = { sessionLog: t("titlePrivacy"), history: t("timelinePrivacy"), fullAccess: t("reviewPermission") };
            return h("section", { "data-auxiliary-models": true, style: { marginBottom: 18 } },
                h("style", null, "[data-auxiliary-models] select{padding:7px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:inherit;font:inherit;min-width:0}[data-auxiliary-models] [data-auxiliary-notice]{margin:-6px 0 10px;font-size:12px;color:var(--dsw-alias-label-secondary)}[data-auxiliary-models] button{font:inherit;cursor:pointer;min-height:36px;padding:6px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:18px;background:transparent;color:inherit}[data-auxiliary-models] :disabled{opacity:.45;cursor:default}[data-auxiliary-models] [role=alert]{color:var(--dsw-alias-state-error-primary)}[data-auxiliary-models] [role=status]{font-size:13px;color:var(--dsw-alias-state-success-primary)}"),
                h("h3", { style: { margin: "14px 0 6px", fontSize: 15 } }, t("auxiliaryModels")),
                h("p", { style: { color: "var(--dsw-alias-label-secondary)", margin: "0 0 12px" } }, t("auxiliaryHint")),
                error && h("p", { role: "alert" }, error),
                loading ? h("p", { role: "status" }, t("auxiliarySaving")) : h(react.Fragment, null,
                    h("div", { "data-auxiliary-shared": true, style: rowStyle },
                        h("strong", null, t("auxiliaryDefaultModel")),
                        h("select", { "aria-label": `${t("auxiliaryDefaultModel")} ${t("auxiliaryModel")}`, value: sharedModel, disabled: busy || disabled, onChange: (event) => { setSharedModel(event.target.value); setSharedEffort(""); setStatus(""); }, style: selectStyle }, modelOptions(true)),
                        h("select", { "aria-label": `${t("auxiliaryDefaultModel")} ${t("auxiliaryReasoning")}`, value: sharedEffort, disabled: busy || disabled, onChange: (event) => { setSharedEffort(event.target.value); setStatus(""); }, style: selectStyle }, effortOptions(sharedModel, null))),
                    h("p", { style: { color: "var(--dsw-alias-label-secondary)", fontSize: 12, margin: "-4px 0 12px" } }, t("auxiliaryAutomaticHint")),
                    ...slots.map((slot) => {
                        const label = labelFor(slot);
                        const draft = drafts[slot.id] || { model: "", effort: "" };
                        const defaultLabel = slot.defaultModel === "primary" ? `${t("auxiliaryPrimary")}（${t("auxiliaryDefault")}）` : `${t("auxiliaryUseDefault")}（${t("auxiliaryDefault")}）`;
                        return h(react.Fragment, { key: slot.id },
                            h("div", { "data-auxiliary-slot": slot.id, style: rowStyle },
                                h("strong", null, label),
                                h("select", { "aria-label": `${label} ${t("auxiliaryModel")}`, value: draft.model, disabled: busy || disabled, onChange: (event) => { updateDraft(slot.id, { model: event.target.value, effort: "" }); setStatus(""); }, style: selectStyle }, modelOptions(false, defaultLabel)),
                                h("select", { "aria-label": `${label} ${t("auxiliaryReasoning")}`, value: draft.effort, disabled: busy || disabled, onChange: (event) => { updateDraft(slot.id, { effort: event.target.value }); setStatus(""); }, style: selectStyle }, effortOptions(draft.model, slot))),
                            slot.notice && notices[slot.notice] && h("p", { "data-auxiliary-notice": slot.notice }, notices[slot.notice]));
                    }),
                    h("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
                        h("button", { type: "button", disabled: busy || disabled, onClick: save }, busy ? t("auxiliarySaving") : t("auxiliarySave")),
                        status && h("span", { role: "status" }, status))));
        }
        function TaskModelsPanel({t}) {
            const h=react.createElement,[state,setState]=react.useState(null),[routes,setRoutes]=react.useState({}),[main,setMain]=react.useState({}),[busy,setBusy]=react.useState(false),[error,setError]=react.useState(""),[saved,setSaved]=react.useState(false);
            const alive=react.useRef(true);
            react.useEffect(()=>{alive.current=true;taskModelRequest("describe").then(value=>{if(alive.current){setState(value);setRoutes(value.routes||{});setMain(value.main||{})}}).catch(e=>{if(alive.current)setError(e.message)});return()=>{alive.current=false}},[]);
            const unsupported=(role,value)=>!!value?.provider&&state?.providers?.find(p=>p.id===value.provider)?.nativeTools?.[role]==="unsupported";
            const invalidRoles=["image","search"].filter(role=>unsupported(role,routes[role]));
            const save=async(kind)=>{if(busy)return;if(kind!=="main"&&invalidRoles.length){setError(t("taskRouteUnsupported"));return;}setBusy(true);setError("");setSaved(false);try{const value=await taskModelRequest("save",kind==="main"?{main,mainRevision:state.mainRevision}:{routes,revision:state.revision});if(alive.current){setState(value);setSaved(true)}}catch(e){if(alive.current)setError(e.message)}finally{if(alive.current)setBusy(false)}};
            const row=(role,value,set)=>h("div",{key:role,"data-task-role":role,style:{display:"grid",gridTemplateColumns:"110px minmax(130px,1fr) minmax(150px,1.4fr) 100px",gap:8,alignItems:"center",marginBottom:12}},
                h("strong",null,t(`taskRole.${role}`)),
                h("select",{"aria-label":`${t(`taskRole.${role}`)} ${t("taskProvider")}`,value:value.provider||"",disabled:busy,onChange:e=>{set({...value,provider:e.target.value,model:"",reasoningEffort:"",...(role==="main"?{executionMode:"standard"}:{})});setSaved(false)}},h("option",{value:""},t("taskUnset")),...(state?.providers||[]).map(p=>h("option",{key:p.id,value:p.id,disabled:p.nativeTools?.[role]==="unsupported"},p.name+(p.nativeTools?.[role]==="unsupported"?` · ${t("taskUnsupported")}`:""))),value.provider&&!state?.providers?.some(p=>p.id===value.provider)&&h("option",{value:value.provider},value.provider)),
                h("div",null,h("input",{"aria-label":`${t(`taskRole.${role}`)} ${t("taskModel")}`,list:`task-models-${role}`,value:value.model||"",disabled:busy,placeholder:role==="image"?"gpt-image-2.5-sunburst":t("taskModel"),onChange:e=>{set({...value,model:e.target.value});setSaved(false)},style:{width:"100%",boxSizing:"border-box"}}),h("datalist",{id:`task-models-${role}`},...(state?.providers?.find(p=>p.id===value.provider)?.models||[]).map(m=>h("option",{key:m.id,value:m.id},m.name)),role==="image"&&["gpt-image-2.5-sunburst","gpt-image-2.5-flare"].map(id=>h("option",{key:id,value:id},id)))),
                role!=="image"?h("select",{"aria-label":`${t(`taskRole.${role}`)} ${t("taskReasoning")}`,value:value.reasoningEffort||"",disabled:busy,onChange:e=>set({...value,reasoningEffort:e.target.value||undefined})},...[["",t("taskAuto")],...["low","medium","high","xhigh","max"].map(v=>[v,v])].map(([value,label])=>h("option",{key:value,value},label))):h("span",null,t("taskImageMode")),
                ["image","search"].includes(role)&&h("p",{"data-native-tool-status":unsupported(role,value)?"unsupported":value.provider?(state?.providers?.find(p=>p.id===value.provider)?.nativeTools?.[role]||"unknown"):"inherited",role:unsupported(role,value)?"alert":void 0,style:{gridColumn:"1/-1",margin:"0 0 4px",fontSize:13}},t(unsupported(role,value)?"taskRouteUnsupported":value.provider?(state?.providers?.find(p=>p.id===value.provider)?.nativeTools?.[role]==="compatible"?"taskRouteCompatibilityHint":"taskRouteUnknownHint"):"taskRouteInheritedHint")),["image","search"].includes(role)&&h(NativeCapabilityDetails,{data:state?.providers?.find(p=>p.id===value.provider)?.nativeCapabilities?.[role],t}));
            return h("section",{"data-task-models":true},h("style",null,"[data-task-models]{font-size:14px;line-height:1.6;color:var(--dsw-alias-label-primary)}[data-task-models]>p{color:var(--dsw-alias-label-secondary);margin:16px 0}[data-task-models] input,[data-task-models] select{min-width:0;max-width:100%;box-sizing:border-box;padding:7px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:inherit;font:inherit}[data-task-models] button{font:inherit;cursor:pointer;min-height:36px;padding:6px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:18px;background:transparent;color:inherit}[data-task-models] button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}[data-task-models] :disabled{opacity:.45;cursor:default}[data-task-models] :focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}[data-task-models] [role=alert]{color:var(--dsw-alias-state-error-primary)}[data-task-models] [role=status]{font-size:13px;color:var(--dsw-alias-state-success-primary)}@media(max-width:900px){[data-task-role]{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}[data-task-role]>strong{grid-column:1/-1}}"),h("p",null,t("taskModelsHint")),error&&h("p",{role:"alert"},error),!state?h("p",{role:"status"},t("taskLoading")):h(react.Fragment,null,
                row("main",main,setMain),h("button",{type:"button",disabled:busy,onClick:()=>save("main")},t("taskSaveMain")),h("p",null,t("taskMainHint")),
                ...["diagnose","optimize","vision","image","search"].map(role=>row(role,routes[role]||{},value=>setRoutes(old=>({...old,[role]:value})))),
                h("p",null,t("taskAssistHint")),h("p",null,t("taskImageHint")),h("button",{type:"button",disabled:busy,onClick:async()=>{setBusy(true);try{const value=await taskModelRequest("describe");if(alive.current){setState(value);setError("")}}catch(e){if(alive.current)setError(e.message)}finally{if(alive.current)setBusy(false)}}},t("nativeRefresh")),h("button",{type:"button",disabled:busy||invalidRoles.length>0,onClick:()=>save("routes")},t("taskSave")),saved&&h("span",{role:"status",style:{marginLeft:12}},t("taskSaved"))));
        }
        function AccountAuthorizationBrowser({attempt,t}) {
            const h=react.createElement;
            const [view,setView]=react.useState(null),[imageUrl,setImageUrl]=react.useState(""),[failure,setFailure]=react.useState(""),[working,setWorking]=react.useState(false),[text,setText]=react.useState("");
            const alive=react.useRef(false),pending=react.useRef(false),sequence=react.useRef(0),input=react.useRef(null),activeRequest=react.useRef(null),userPending=react.useRef(false);
            const run=async(action,extra={},quiet=false)=>{
                if(quiet&&pending.current)return;
                if(!quiet){if(userPending.current)return;userPending.current=true;setWorking(true);await activeRequest.current;if(!alive.current){userPending.current=false;return}}
                pending.current=true;const token=++sequence.current;
                let finish;activeRequest.current=new Promise(resolve=>{finish=resolve});
                try{const value=await accountRequest("browser",{attempt:attempt.attempt,action,...extra});if(alive.current&&sequence.current===token){setView(value);setFailure("")}return value}
                catch(error){if(alive.current&&sequence.current===token)setFailure(messageOf$1(error))}
                finally{pending.current=false;if(!quiet)userPending.current=false;finish();if(alive.current&&!quiet)setWorking(false)}
            };
            react.useEffect(()=>{
                alive.current=true;void run("start");
                const timer=setInterval(()=>{if(document.visibilityState!=="hidden")void run("capture",{},true)},1500);
                return()=>{alive.current=false;sequence.current++;clearInterval(timer)};
            },[attempt.attempt]);
            const send=()=>{if(!text||userPending.current)return;const value=text;setText("");void run("type",{text:value})};
            const point=event=>{if(userPending.current||!view?.state?.viewport)return;const rect=event.currentTarget.getBoundingClientRect(),viewport=view.state.viewport;void run("click",{x:(event.clientX-rect.left)*viewport.width/rect.width,y:(event.clientY-rect.top)*viewport.height/rect.height}).then(()=>{if(alive.current)input.current?.focus()})};
            const picture=view?.screenshot;
            react.useEffect(()=>{
                if(!picture?.base64){setImageUrl("");return}
                const bytes=Uint8Array.from(window.atob(picture.base64),character=>character.charCodeAt(0));
                const url=window.URL.createObjectURL(new window.Blob([bytes],{type:picture.mediaType}));setImageUrl(url);
                return()=>window.URL.revokeObjectURL(url);
            },[picture]);
            return h("section",{"aria-label":t("accountEmbeddedTitle"),style:{width:"100%",maxWidth:900,marginTop:12}},
                h("p",null,t("accountEmbeddedHint")),
                view?.state?.url&&h("div",{style:{overflowWrap:"anywhere",fontSize:12}},view.state.url),
                imageUrl?h("img",{src:imageUrl,alt:t("accountEmbeddedTitle"),onClick:point,onWheel:event=>{if(!pending.current)void run("scroll",{deltaY:event.deltaY,x:550,y:380},true)},style:{display:"block",width:"100%",border:"1px solid #8885",borderRadius:6,cursor:working?"wait":"pointer"}}):h("p",{role:"status"},t("accountBrowserStarting")),
                h("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:8}},
                h("input",{ref:input,type:"password",maxLength:2048,autoComplete:"off","aria-label":t("accountBrowserInput"),placeholder:t("accountBrowserInput"),value:text,onChange:e=>setText(e.target.value),onKeyDown:e=>{if(e.key==="Enter"){e.preventDefault();send()}},style:{flex:1,minWidth:120}}),
                    h("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:working||!text,onClick:send},t("accountBrowserType")),
                    ...["Tab","Enter","Backspace"].map(key=>h("button",{key,type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:working,onClick:()=>void run("key",{key})},key)),
                    h("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:working,onClick:()=>void run(view?"capture":"start")},t("accountRefresh"))),
                failure&&h("p",{role:"alert"},failure));
        }
        function AccountLoginPrompt({attempt,t,busy,onCancel}) {
            const h=react.createElement;
            return attempt&&h("div",{className:ModelsSection_module_css_default.editor,role:"status"},
                h("p",{className:ModelsSection_module_css_default.advancedHint},t("accountAddHint")),
                h("p",null,t(attempt.embeddedBrowser?"accountEmbeddedVerify":attempt.flow==="browser"?"accountBrowserVerify":attempt.mode==="cli"?"accountCliVerify":"accountVerify")),
                attempt.userCode&&h("code",null,attempt.userCode),
                attempt.embeddedBrowser&&h(AccountAuthorizationBrowser,{attempt,t}),
                attempt.verificationUri&&h("a",{className:ModelsSection_module_css_default.secondaryButton,href:attempt.verificationUri,target:"_blank",rel:"noopener noreferrer"},t("accountOpenExternal")),
                h("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:busy,onClick:onCancel},t("cancel")));
        }
        function logoutTarget(account,accountScope=account.accountScope) {
            const saved=account.accounts?.find(item=>item.accountScope===accountScope);
            return {provider:account.id,accountScope,label:saved?.label||saved?.accountId||account.name};
        }
        function AccountLogoutDialog({target,t,onClose,onComplete}) {
            const h=react.createElement,[impact,setImpact]=react.useState(null),[working,setWorking]=react.useState(false),[error,setError]=react.useState(null);
            const mounted=react.useRef(false),running=react.useRef(false),identity=react.useRef({provider:target.provider,accountScope:target.accountScope});
            const read=async()=>{
                if(running.current)return;running.current=true;setWorking(true);setImpact(null);setError(null);
                try {
                    const requested=identity.current;
                    if(typeof requested.provider!=="string"||!requested.provider.trim()||(requested.accountScope!==undefined&&(typeof requested.accountScope!=="string"||!requested.accountScope.trim())))throw new Error(t("accountLogoutInvalid"));
                    const value=await accountRequest("logout-impact",requested);
                    if(!value||value.provider!==requested.provider||typeof value.accountScope!=="string"||!value.accountScope.trim()||(requested.accountScope!==undefined&&value.accountScope!==requested.accountScope)||typeof value.loginGeneration!=="string"||!value.loginGeneration.trim()||!Number.isSafeInteger(value.taskCount)||value.taskCount<0||value.reason!=="account-signed-out")throw new Error(t("accountLogoutInvalid"));
                    if(mounted.current){identity.current={provider:value.provider,accountScope:value.accountScope};setImpact(Object.freeze({provider:value.provider,accountScope:value.accountScope,loginGeneration:value.loginGeneration,taskCount:value.taskCount}));}
                } catch(e){if(mounted.current)setError(messageOf$1(e))}
                finally{running.current=false;if(mounted.current)setWorking(false)}
            };
            react.useEffect(()=>{mounted.current=true;void read();return()=>{mounted.current=false}},[]);
            const confirm=async()=>{
                if(running.current||!impact)return;
                const captured=impact;running.current=true;setWorking(true);setError(null);
                try {
                    const value=await accountRequest("logout",{provider:captured.provider,accountScope:captured.accountScope,loginGeneration:captured.loginGeneration});
                    if(value.status!=="signedOut"||(value.provider!==undefined&&value.provider!==captured.provider)||value.removedAccountScope!==captured.accountScope||value.loginGeneration!==captured.loginGeneration||value.reason!=="account-signed-out"||!Number.isSafeInteger(value.cancelledTaskCount)||value.cancelledTaskCount<0||(value.warning!=null&&typeof value.warning!=="string"))throw new Error(t("accountLogoutRecheck"));
                    if(mounted.current)onComplete(value);
                } catch(e){if(mounted.current){setImpact(null);setError(`${messageOf$1(e)} · ${t("accountLogoutRecheck")}`)}}
                finally{running.current=false;if(mounted.current)setWorking(false)}
            };
            return h(_deepseek_ai_dsh_client_ui_primitives.Modal,{open:true,onClose:()=>{if(!running.current)onClose()},title:t("accountLogoutTitle"),closeLabel:t("cancel"),className:"dshAccountDialog",footer:h(react.Fragment,null,
                h(_deepseek_ai_dsh_client_ui_primitives.Button,{variant:"outline",disabled:working,onClick:onClose},t("cancel")),
                !impact&&h(_deepseek_ai_dsh_client_ui_primitives.Button,{variant:"outline",disabled:working,onClick:read},t("accountLogoutRetry")),
                h(_deepseek_ai_dsh_client_ui_primitives.Button,{disabled:working||!impact,onClick:confirm},t("accountLogoutConfirm")))},
                h("p",null,target.label||target.provider),
                h("p",{role:impact?undefined:"status"},impact?t("accountLogoutImpact").replace("{count}",String(impact.taskCount)):t(working?"accountLogoutReading":"accountLogoutUnknown")),
                h("p",null,t("accountLogoutQueue")),
                error&&h("p",{role:"alert",className:ModelsSection_module_css_default.error},t("accountLogoutUnknown")," · ",error));
        }
        function SidebarAccount({controller,t,wide}) {
            const h=react.createElement,service=controller.accounts;
            const state=(0,react.useSyncExternalStore)(service.store.subscribe,service.store.getSnapshot,service.store.getSnapshot);
            const [open,setOpen]=react.useState(false),[selected,setSelected]=react.useState(null),[switching,setSwitching]=react.useState(false),[failure,setFailure]=react.useState(null),[attempt,setAttempt]=react.useState(null);
            const [logoutSelection,setLogoutSelection]=react.useState(null),[logoutNotice,setLogoutNotice]=react.useState(null);
            const busy=react.useRef(false),mounted=react.useRef(true),attemptRef=react.useRef(null),opened=react.useRef(false);
            react.useEffect(()=>{service.load().catch(()=>{})},[service]);
            react.useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;const id=attemptRef.current;attemptRef.current=null;if(id)accountRequest("cancel",{attempt:id}).catch(()=>{})}},[]);
            const signed=state.accounts.filter(account=>(account.signedIn||account.accounts?.length)&&account.scope!=="subagent");
            const account=signed.find(item=>item.id===selected)??signed[0];
            const refresh=react.useCallback(async()=>{service.invalidate();await Promise.all([service.load(true),controller.load()])},[service,controller]);
            const run=async task=>{if(busy.current)return;busy.current=true;setSwitching(true);setFailure(null);try{await task()}catch(error){if(mounted.current)setFailure(messageOf$1(error))}finally{busy.current=false;if(mounted.current)setSwitching(false)}};
            const cancel=async()=>{const id=attemptRef.current;if(!id)return;const value=await accountRequest("cancel",{attempt:id});attemptRef.current=null;if(mounted.current)setAttempt(null);if(value.status==="complete")await refresh()};
            const close=()=>{if(!logoutSelection)run(async()=>{await cancel();opened.current=false;setOpen(false)})};
            const manage=()=>run(async()=>{await cancel();opened.current=false;setOpen(false);window.dispatchEvent(new CustomEvent("dsh-open-settings",{detail:{section:"models"}}))});
            const switchAccount=scope=>run(async()=>{await accountRequest("switch",{provider:account.id,accountScope:scope});await refresh();await accountRequest("refresh",{provider:account.id});await refresh()});
            const logout=scope=>{if(!busy.current&&!attemptRef.current&&!logoutSelection){setLogoutNotice(null);setLogoutSelection(logoutTarget(account,typeof scope==="string"?scope:""))}};
            const addAccount=()=>run(async()=>{if(attemptRef.current)return;const value=await accountRequest("start",{provider:account.id});if(!mounted.current||!opened.current){if(value.attempt)await accountRequest("cancel",{attempt:value.attempt});return}attemptRef.current=value.attempt;setAttempt(value)});
            react.useEffect(()=>{if(!attempt)return;const id=attempt.attempt;let stale=false,timer;const poll=async()=>{try{const value=await accountRequest("poll",{attempt:id});if(stale||!mounted.current||attemptRef.current!==id)return;setFailure(value.retryable?t("accountRetrying"):null);if(value.status==="complete"||value.status==="cancelled"){attemptRef.current=null;setAttempt(null);try{await refresh()}catch(error){if(mounted.current&&!attemptRef.current)setFailure(messageOf$1(error))}}else timer=setTimeout(poll,Math.max(3,value.interval||attempt.interval||3)*1000)}catch(error){if(!stale&&mounted.current&&attemptRef.current===id){setFailure(error.retryable?t("accountRetrying"):messageOf$1(error));if(error.retryable&&(!attempt.expiresAt||Date.now()<attempt.expiresAt*1000)){timer=setTimeout(poll,Math.max(5,attempt.interval||5)*1000)}else{attemptRef.current=null;setAttempt(null);accountRequest("cancel",{attempt:id}).catch(()=>{})}}}};timer=setTimeout(poll,Math.max(3,attempt.interval||3)*1000);return()=>{stale=true;clearTimeout(timer)}},[attempt,refresh]);
            if(!account&&!logoutSelection&&!logoutNotice)return null;
            return h(react.Fragment,null,
                logoutSelection&&h(AccountLogoutDialog,{target:logoutSelection,t,onClose:()=>setLogoutSelection(null),onComplete:value=>{setLogoutSelection(null);setLogoutNotice(t("accountLogoutDone")+(value.warning?` ${value.warning}`:""));void run(refresh)}}),
                logoutNotice&&h("p",{role:"status"},logoutNotice),
                h("div",{className:"dshAccountBadges",style:{display:"flex",flexDirection:"column",width:"100%",minWidth:0,maxHeight:180,overflowY:"auto",overflowX:"hidden"}},...signed.map(item=>h("button",{key:item.id,type:"button",className:"dshSidebarAction dshAccountBadge","data-provider":item.id,"data-rail":!wide||undefined,title:item.name+" · "+t("accountSignedIn"),"aria-label":`${item.name} · ${t("accountTitle")}`,"aria-haspopup":"dialog",disabled:switching||!!attempt,onClick:()=>{setSelected(item.id);opened.current=true;setOpen(true);service.load().catch(()=>{})}},
					 h(_deepseek_ai_dsh_client_ui_primitives.IconAgentPresetOutline16,{size:16}),wide&&h("span",null,item.name+(item.accounts?.length>1?` · ${item.accounts.length}`:""))))),
                account&&h(_deepseek_ai_dsh_client_ui_primitives.Modal,{open:open&&!logoutSelection,onClose:close,title:t("accountTitle"),closeLabel:t("close"),className:"dshAccountDialog",footer:h(_deepseek_ai_dsh_client_ui_primitives.Button,{variant:"outline",disabled:switching||!!logoutSelection,onClick:manage},t("accountManage"))},
                    state.error&&h("p",{role:"alert"},state.error),
                    failure&&h("p",{role:"alert",className:ModelsSection_module_css_default.error},failure),
                    signed.length>1&&h("nav",{className:"dshAccountSwitcher","aria-label":t("accountProviders")},...signed.map(item=>h("button",{key:item.id,type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:switching||!!attempt,"aria-pressed":item.id===account.id,onClick:()=>setSelected(item.id)},item.name))),
                    h("p",{className:ModelsSection_module_css_default.modelCatalogMeta},account.name),
                    h(AccountSessionList,{account,t,disabled:switching||!!attempt||!!logoutSelection,onSwitch:switchAccount,onLogout:logout}),
                    h("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:switching||!!attempt,onClick:addAccount},t("accountAdd")),
                    h(AccountLoginPrompt,{attempt,t,busy:switching,onCancel:()=>run(cancel)}),
                    open&&!logoutSelection&&!switching&&!attempt&&(account.signedIn&&account.id==="openai-codex"?h(CodexUsagePanel,{key:account.accountScope,account,disabled:false}):h("p",null,t("accountUsageUnavailable")))));
        }
        function CodexUsagePanel({account,disabled}) {
            const h=react.createElement;
            const [snapshot,setSnapshot]=react.useState(null),[history,setHistory]=react.useState(null),[busy,setBusy]=react.useState(false),[error,setError]=react.useState(null);
            const mounted=react.useRef(true),generation=react.useRef(0),running=react.useRef(false);
            const call=(action,body={})=>accountRequest(action,{provider:"openai-codex",accountScope:account.accountScope,...body});
            const load=react.useCallback(async(force=false)=>{
                const seq=++generation.current;
                try {const value=await call("usage",{refresh:force});if(mounted.current&&seq===generation.current){setSnapshot(value);setError(value.error??null);}}
                catch(e){if(mounted.current&&seq===generation.current)setError(messageOf$1(e));}
            },[account.accountScope]);
            react.useEffect(()=>{mounted.current=true;setSnapshot(null);setHistory(null);load();const timer=setInterval(()=>{if(document.visibilityState!=="hidden"&&!running.current)load();},30000);return()=>{mounted.current=false;++generation.current;clearInterval(timer);};},[load]);
            const run=async(fn)=>{if(running.current||disabled)return;running.current=true;setBusy(true);setError(null);try{await fn();}catch(e){if(mounted.current)setError(messageOf$1(e));}finally{running.current=false;if(mounted.current)setBusy(false);}};
            const [confirmReset,setConfirmReset]=react.useState(false);
            const operation=snapshot?.operation;
            const pending=operation&&["prepared","sending","unknown"].includes(operation.state);
            const reset=()=>run(async()=>{
                setConfirmReset(false);
                const prepared=pending?{operation}:await call("reset-prepare");
                const value=await call("reset-consume",{operationId:prepared.operation.operationId,confirmed:true});
                if(!mounted.current)return;
                setSnapshot(old=>({...old,...value.usage,operation:value.operation}));setError(value.error??null);
            });
            const windows=snapshot?.rateLimitsByLimitId??(snapshot?.rateLimits?{[snapshot.rateLimits.limitId??"codex"]:snapshot.rateLimits}:{});
            const count=snapshot?.rateLimitResetCredits?.availableCount;
            const fmtTime=v=>typeof v==="number"?new Date(v*1000).toLocaleString():"未提供";
            const outcomes={reset:"已使用 1 张重置卡",alreadyRedeemed:"该次重置此前已完成",noCredit:"没有可用重置卡",nothingToReset:"当前没有可重置窗口"};
            return h("section",{className:"dshCodexUsage "+ModelsSection_module_css_default.modelCatalog,"aria-label":"Codex 账户用量"},
                h("strong",null,"Codex 账户用量"),
                h("p",{className:ModelsSection_module_css_default.modelCatalogMeta},"账户共享额度 · ",snapshot?.status==="stale"?"数据待刷新":snapshot?.updatedAt?"更新于 "+fmtTime(snapshot.updatedAt):"等待账号核验"),
                ...Object.entries(windows).flatMap(([id,bucket])=>["primary","secondary"].filter(key=>bucket[key]).map(key=>{const window=bucket[key],used=window.usedPercent,remaining=typeof used==="number"?Math.max(0,Math.min(100,100-used)):null;return h("div",{key:id+key,style:{margin:"8px 0"}},h("div",null,bucket.limitName??id," · ",typeof window.windowDurationMins==="number"?window.windowDurationMins+" 分钟窗口":key),h("div",null,remaining===null?"额度未提供":`已用 ${used}% · 剩余 ${remaining}%`),remaining!==null&&h("progress",{value:remaining,max:100,"aria-label":"剩余额度",style:{width:"100%"}}),h("small",null,"恢复时间：",fmtTime(window.resetsAt)));})),
                h("p",null,"可用重置卡：",typeof count==="number"?count:"未提供"),
                ...(snapshot?.rateLimitResetCredits?.credits??[]).map(card=>h("div",{key:card.id},card.title??"重置卡"," · 有效期：",card.expiresAt==null?"未提供":fmtTime(card.expiresAt))),
                h("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},
                    h("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:busy||disabled,onClick:()=>run(()=>load(true))},"刷新用量"),
                    h("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:busy||disabled,onClick:()=>run(async()=>{const seq=++generation.current,value=await call("usage-login");if(mounted.current&&seq===generation.current){setSnapshot(value);setError(value.error??null);}})},"同步用量账号"),
                    h("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:busy||disabled||snapshot?.status!=="fresh",onClick:()=>run(async()=>{const value=await call("usage-history");if(mounted.current)setHistory(value);})},"Token 统计"),
                    h("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:busy||disabled||snapshot?.status!=="fresh"||(!pending&&!(count>0)),onClick:()=>setConfirmReset(true)},pending?"核对该次重置":"使用 1 张重置卡")),
                h(_deepseek_ai_dsh_client_ui_primitives.Modal,{open:confirmReset,onClose:()=>{if(!busy)setConfirmReset(false)},title:pending?"确认核对重置操作":"确认使用重置卡",closeLabel:"取消",footer:h(react.Fragment,null,
                    h(_deepseek_ai_dsh_client_ui_primitives.Button,{variant:"outline",disabled:busy,onClick:()=>setConfirmReset(false)},"取消"),
                    h(_deepseek_ai_dsh_client_ui_primitives.Button,{disabled:busy,onClick:reset},pending?"确认核对":"确认使用 1 张"))},
                    h("p",null,account.name," · ",snapshot?.account?.email??"当前登录账号"),
                    h("p",null,pending?"核对将沿用上一次操作编号；如果之前未完成，可能会使用一张重置卡。":"该操作可能消耗 1 张重置卡，成功后无法撤销。是否继续？")),
                operation&&h("p",{role:"status"},outcomes[operation.outcome]??(operation.state==="unknown"?"兑换结果未确认，请核对该次操作":operation.state==="prepared"?"等待使用该次重置":"正在核对重置状态")),
                history&&h("div",null,h("p",null,"累计 Token：",history.summary?.lifetimeTokens??"未提供"),...(history.dailyUsageBuckets??[]).map(row=>h("div",{key:row.startDate},row.startDate,"：",row.tokens??"未提供"))),
                error&&h("p",{role:"alert",className:ModelsSection_module_css_default.error},error));
        }

        function AccountConnections({controller,api,namespaces,t,disabled,onManagedProvidersChange,standalone=false}) {
            const service=controller.accounts;
            const directory=(0,react.useSyncExternalStore)(service.store.subscribe,service.store.getSnapshot,service.store.getSnapshot),accounts=directory.accounts;
            const [attempt,setAttempt]=(0,react.useState)(null),[busy,setBusy]=(0,react.useState)(false),[failure,setFailure]=(0,react.useState)(null);
            const [logoutSelection,setLogoutSelection]=react.useState(null),[logoutNotice,setLogoutNotice]=react.useState(null);
            const [accountsOpen,setAccountsOpen]=react.useState(standalone),[activeAccount,setActiveAccount]=react.useState(null),[dirtyAccounts,setDirtyAccounts]=react.useState(()=>new Set());
            const dirtyCallbacks=react.useRef(new Map());
            const dirtyCallback=id=>{if(!dirtyCallbacks.current.has(id))dirtyCallbacks.current.set(id,dirty=>setDirtyAccounts(old=>{if(old.has(id)===dirty)return old;const next=new Set(old);if(dirty)next.add(id);else next.delete(id);return next}));return dirtyCallbacks.current.get(id)};
            const managedProviders=(0,react.useMemo)(()=>[...new Set(accounts.filter(account=>account.signedIn&&account.scope!=="subagent").map(account=>account.provider||account.id))],[accounts]);
            (0,react.useEffect)(()=>{onManagedProvidersChange?.(managedProviders)},[managedProviders,onManagedProvidersChange]);
            const attemptRef=(0,react.useRef)(null),busyRef=(0,react.useRef)(false),mounted=(0,react.useRef)(true),generation=(0,react.useRef)(0);
            const refresh=(0,react.useCallback)(async()=>{
                ++generation.current;
                service.invalidate();
                await service.load(true);
            },[service]);
            (0,react.useEffect)(()=>{
                mounted.current=true;refresh().catch(error=>{if(mounted.current)setFailure(messageOf$1(error))});
                return()=>{mounted.current=false;++generation.current;const id=attemptRef.current;attemptRef.current=null;if(id)accountRequest("cancel",{attempt:id}).catch(()=>{})};
            },[refresh]);
            (0,react.useEffect)(()=>{
                if(!attempt)return;
                const id=attempt.attempt;let stale=false,timer;
                const current=()=>!stale&&mounted.current&&attemptRef.current===id;
                const poll=async()=>{
                    try{
                        const value=await accountRequest("poll",{attempt:id});
                        if(!current())return;
                        setFailure(value.retryable?t("accountRetrying"):null);
                        if(value.status==="cancelled"||value.status==="complete"){
                            attemptRef.current=null;setAttempt(null);
                            if(value.status==="complete"){try{await Promise.all([refresh(),controller.load()])}catch(error){if(mounted.current&&!attemptRef.current)setFailure(messageOf$1(error))}}
                        }else timer=setTimeout(poll,Math.max(3,value.interval||attempt.interval||3)*1000);
                    }catch(error){if(current()){setFailure(error.retryable?t("accountRetrying"):messageOf$1(error));if(error.retryable&&(!attempt.expiresAt||Date.now()<attempt.expiresAt*1000)){timer=setTimeout(poll,Math.max(5,attempt.interval||5)*1000)}else{attemptRef.current=null;setAttempt(null);accountRequest("cancel",{attempt:id}).catch(()=>{})}}}
                };
                timer=setTimeout(poll,Math.max(3,attempt.interval||3)*1000);
                return()=>{stale=true;clearTimeout(timer)};
            },[attempt,refresh,controller]);
            const run=async(action)=>{
                if(busyRef.current||disabled)return;
                busyRef.current=true;setBusy(true);setFailure(null);
                try{await action()}catch(error){if(mounted.current)setFailure(messageOf$1(error))}
                finally{busyRef.current=false;if(mounted.current)setBusy(false)}
            };
            const start=(provider,signedIn)=>run(async()=>{
                if(attemptRef.current)return;
                if(signedIn){await accountRequest("connect",{provider});await Promise.all([refresh(),controller.load()]);return}
                const value=await accountRequest("start",{provider});
                if(!mounted.current){if(value.attempt)await accountRequest("cancel",{attempt:value.attempt});return}
                attemptRef.current=value.attempt;setAttempt(value);
            });
            const logout=(account,accountScope=account.accountScope)=>{if(!disabled&&!busyRef.current&&!attemptRef.current&&!logoutSelection){setLogoutNotice(null);setLogoutSelection(logoutTarget(account,accountScope))}};
            const switchAccount=(provider,accountScope)=>run(async()=>{if(attemptRef.current)return;await accountRequest("switch",{provider,accountScope});await Promise.all([refresh(),controller.load()]);await accountRequest("refresh",{provider});await Promise.all([refresh(),controller.load()])});
            const cancel=()=>run(async()=>{
                const pending=attempt,id=attemptRef.current;if(!id)return;
                attemptRef.current=null;setAttempt(null);
                try{const value=await accountRequest("cancel",{attempt:id});if(value.status==="complete")await Promise.all([refresh(),controller.load()])}
                catch(error){if(mounted.current){attemptRef.current=id;setAttempt({...pending})}throw error}
            });
            return (0,react_jsx_runtime.jsxs)("div",{className:ModelsSection_module_css_default.rowCard,children:[
                logoutSelection&&(0,react_jsx_runtime.jsx)(AccountLogoutDialog,{target:logoutSelection,t,onClose:()=>setLogoutSelection(null),onComplete:value=>{setLogoutSelection(null);setLogoutNotice(t("accountLogoutDone")+(value.warning?` ${value.warning}`:""));void run(async()=>{await Promise.all([refresh(),controller.load()])})}}),
                logoutNotice&&(0,react_jsx_runtime.jsx)("p",{role:"status",children:logoutNotice}),
                (0,react_jsx_runtime.jsxs)("div",{className:ModelsSection_module_css_default.rowHead,children:[(0,react_jsx_runtime.jsxs)("button",{type:"button",className:"dshAccountDisclosure",onClick:()=>setAccountsOpen(value=>!value),"aria-expanded":accountsOpen,children:[(0,react_jsx_runtime.jsx)(IconChevron,{open:accountsOpen}),t("accountTitle"),(0,react_jsx_runtime.jsx)("span",{className:ModelsSection_module_css_default.rowTag,children:accounts.filter(item=>item.signedIn).length+" / "+accounts.length})]}), (0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:busy||!!attempt,onClick:()=>run(refresh),children:t("accountRefresh")})]}),
                (0,react_jsx_runtime.jsx)("p",{className:ModelsSection_module_css_default.advancedHint,children:t("accountHint")}),
                ...accounts.map(account=>(0,react_jsx_runtime.jsxs)("div",{className:"dshAccountEntry",hidden:!accountsOpen,children:[
                    (0,react_jsx_runtime.jsxs)("div",{className:ModelsSection_module_css_default.rowHead,children:[
                        (0,react_jsx_runtime.jsxs)("button",{type:"button",className:"dshAccountDisclosure",onClick:()=>setActiveAccount(value=>value===account.id?null:account.id),"aria-expanded":activeAccount===account.id,children:[(0,react_jsx_runtime.jsx)(IconChevron,{open:activeAccount===account.id}),account.name]}),
                        (0,react_jsx_runtime.jsx)("span",{className:ModelsSection_module_css_default.rowTag,children:`${t(account.signedIn?"accountSignedIn":"accountSignedOut")}${account.scope==="subagent"?` · ${t("accountSubagent")}`:""}`}),
                        (0,react_jsx_runtime.jsxs)("div",{className:ModelsSection_module_css_default.rowActions,hidden:activeAccount!==account.id,children:[
                            account.installed===false?(0,react_jsx_runtime.jsx)("a",{className:ModelsSection_module_css_default.secondaryButton,href:account.installUrl,target:"_blank",rel:"noopener noreferrer",children:t("accountInstallCli")}):(0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:disabled||busy||!!attempt,onClick:()=>start(account.id,account.signedIn),children:t(account.signedIn?account.scope==="subagent"?"accountRefresh":"accountReconnect":"accountLogin")}),
                            account.scope!=="subagent"&&(account.signedIn||account.accounts?.length>0)&&(0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.secondaryButton,disabled:disabled||busy||!!attempt||dirtyAccounts.has(account.id),onClick:()=>start(account.id,false),children:t("accountAdd")}),
                            account.signedIn&&account.scope!=="subagent"&&(0,react_jsx_runtime.jsx)("button",{type:"button",className:ModelsSection_module_css_default.dangerButton,disabled:disabled||busy||!!attempt||!!logoutSelection,onClick:()=>logout(account),children:t("accountLogout")})
                        ]})
                    ]}),
                    account.error&&(0,react_jsx_runtime.jsx)("p",{role:"alert",className:ModelsSection_module_css_default.error,children:account.error}),
                    accountsOpen&&activeAccount===account.id&&account.scope!=="subagent"&&(0,react_jsx_runtime.jsx)(AccountSessionList,{account,t,disabled:disabled||busy||!!attempt||!!logoutSelection||dirtyAccounts.has(account.id),onSwitch:scope=>switchAccount(account.id,scope),onLogout:scope=>logout(account,typeof scope==="string"?scope:"")}),
                    accountsOpen&&activeAccount===account.id&&account.id==="openai-codex"&&account.signedIn&&!busy&&!attempt&&(0,react_jsx_runtime.jsx)(CodexUsagePanel,{account,disabled},account.accountScope),
                    account.signedIn&&account.scope!=="subagent"&&((accountsOpen&&activeAccount===account.id)||dirtyAccounts.has(account.id))&&(0,react_jsx_runtime.jsx)("div",{hidden:!accountsOpen||activeAccount!==account.id,children:(0,react_jsx_runtime.jsx)(ModelEditorBoundary,{t,children:(0,react_jsx_runtime.jsx)(ProviderModelManager,{provider:account.provider||account.id,api,t,embedded:standalone,disabled:disabled||busy||!!attempt,revision:namespaces?.get(account.settingsNs)?.revision??account.catalog?.updatedAt,...(()=>{const ns=namespaces?.get(account.settingsNs);const r=reasoningLevelsFor(ns,["providers",account.provider||account.id],account.api);return{reasoningLevels:r.levels,reasoningLevelsOnly:r.levelsOnly}})(),onDirtyChange:dirtyCallback(account.id),onSaved:async()=>{await Promise.all([refresh(),controller.load()])}})})})
                ]},account.id)),
                (0,react_jsx_runtime.jsx)(AccountLoginPrompt,{attempt,t,busy,onCancel:cancel}),
                failure&&(0,react_jsx_runtime.jsx)("p",{className:ModelsSection_module_css_default.error,role:"alert",children:failure})
            ]});
        }


		/**
		* Two-mode switch shown at the top of the add-provider card. Mirrors the
		* official SegmentedControl: a tablist whose segments select the add mode.
		*/
		function ModelAddSegmented({ id, label, value, options, onChange, disabled }) {
			const walk = (from, step) => {
				const count = options.length;
				for (let offset = 1; offset <= count; offset += 1) {
					const candidate = options[((from + step * offset) % count + count) % count];
					if (candidate !== undefined && candidate.disabled !== true) return candidate;
				}
				return undefined;
			};
			const onKeyDown = (event, index) => {
				let next;
				if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = walk(index, -1);
				else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = walk(index, 1);
				else if (event.key === "Home") next = options.find((option) => option.disabled !== true);
				else if (event.key === "End") next = [...options].reverse().find((option) => option.disabled !== true);
				else return;
				event.preventDefault();
				if (next !== undefined && next.value !== value) onChange(next.value);
				const target = document.getElementById(`${id}-${next?.value}`);
				target?.focus();
			};
			return (0, react_jsx_runtime.jsx)("div", {
				className: "dshSegmented",
				role: "tablist",
				"aria-label": label,
				children: options.map((option, index) => (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					id: `${id}-${option.value}`,
					"aria-controls": `${id}-${option.value}-panel`,
					"aria-selected": value === option.value,
					tabIndex: value === option.value ? 0 : -1,
					disabled: disabled || option.disabled === true,
					title: option.title,
					onClick: () => {
						if (option.disabled !== true && value !== option.value) onChange(option.value);
					},
					onKeyDown: (event) => {
						onKeyDown(event, index);
					},
					children: option.label
				}, option.value))
			});
		}
		function Loaded({ injected }) {
			const { controller, api, t, renderSlot, rcController, rcUseSnapshot, rcOperations, rcSchema, rcT } = injected;
			const state = injected.useSnapshot((snapshot) => snapshot);
			const [accountManagedProviders, setAccountManagedProviders] = (0, react.useState)([]);
			const [managementTab, setManagementTab] = (0, react.useState)("api");
			if (state.status === "idle") controller.load();
			const tabs = ["api", "accounts", "tasks"];
			return (0, react_jsx_runtime.jsxs)("div", {
				className: "dshModelWorkspace",
				children: [
					(0, react_jsx_runtime.jsxs)("div", {
						className: "dshSectionHeader",
						children: [(0, react_jsx_runtime.jsx)("h2", {
							className: "tUAPGa_title",
							children: t("title")
						}), (0, react_jsx_runtime.jsx)("p", {
							className: "tUAPGa_intro",
							children: t("intro")
						})]
					}),
					!state.writable && state.status === "ready" ? (0, react_jsx_runtime.jsx)("p", {
						className: "tUAPGa_notice",
						children: t("readOnly")
					}) : null,
					(0, react_jsx_runtime.jsx)("div", {
						className: "dshModelNav",
						role: "tablist",
						"aria-label": t("modelWorkspace"),
						children: tabs.map((value, index) => (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							id: `dsh-model-tab-${value}`,
							"aria-controls": `dsh-model-panel-${value}`,
							"aria-selected": managementTab === value,
							tabIndex: managementTab === value ? 0 : -1,
							onClick: () => setManagementTab(value),
							onKeyDown: (event) => {
								if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
								event.preventDefault();
								const next = event.key === "Home" ? "api" : event.key === "End" ? "tasks" : tabs[(index + (event.key === "ArrowLeft" ? 2 : 1)) % 3];
								setManagementTab(next);
								event.currentTarget.parentElement.querySelector(`#dsh-model-tab-${next}`)?.focus();
							},
							children: t(value === "api" ? "modelApiTab" : value === "accounts" ? "modelAccountTab" : "taskModelsTab")
						}, value))
					}),
					managementTab === "tasks" ? (0, react_jsx_runtime.jsxs)("div", {
						role: "tabpanel",
						id: "dsh-model-panel-tasks",
						"aria-labelledby": "dsh-model-tab-tasks",
						children: [(0, react_jsx_runtime.jsx)(AuxiliaryModelsPanel, {
							api,
							t,
							disabled: !state.writable
						}), h3Legacy(t), (0, react_jsx_runtime.jsx)(TaskModelsPanel, { t })]
					}) : null,
					(0, react_jsx_runtime.jsxs)("div", {
						role: "tabpanel",
						id: "dsh-model-panel-accounts",
						"aria-labelledby": "dsh-model-tab-accounts",
						hidden: managementTab !== "accounts",
						children: [(0, react_jsx_runtime.jsx)(AccountConnections, {
							controller,
							api,
							namespaces: state.namespaces,
							t,
							disabled: !state.writable,
							onManagedProvidersChange: setAccountManagedProviders,
							standalone: true
						}), renderSlot?.("settings.models.network", {})]
					}),
					(0, react_jsx_runtime.jsxs)("div", {
						role: "tabpanel",
						id: "dsh-model-panel-api",
						"aria-labelledby": "dsh-model-tab-api",
						hidden: managementTab !== "api",
						className: "dshModelPanel",
						children: [(0, react_jsx_runtime.jsx)("div", {
							className: "dshRcModelsHost",
							children: (0, react_jsx_runtime.jsx)(_rc_models.__ModelsSection, {
								controller: rcController,
								useSnapshot: rcUseSnapshot,
								operations: rcOperations,
								schema: rcSchema,
								t: rcT,
								renderSlot: () => null
							})
						})]
					})
				]
			});
		}
		//#endregion
		//#region \0dsh-css:D:\HermesTemp\deepseek-harness\packages\client\ui-settings-models\src\client\OnboardingModal.module.css.mjs
		const css$2 = ".YPUOVq_dialog{width:min(600px,100%);padding:0}.YPUOVq_content{box-sizing:border-box;flex-direction:column;max-height:calc(100vh - 48px);padding:28px;display:flex;overflow-y:auto}.YPUOVq_title{color:var(--dsw-alias-label-primary);outline:none;margin:0;font-size:20px;font-weight:500;line-height:28px}.YPUOVq_body{margin-top:20px}@media (width<=560px){.YPUOVq_content{padding:24px}}";
		const tagId$2 = "@deepseek-ai/dsh-client-ui-settings-models/OnboardingModal.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$2) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-settings-models";
			tag.dataset.pluginCss = tagId$2;
			tag.textContent = css$2;
			document.head.appendChild(tag);
		}
		var OnboardingModal_module_css_default = {
			"dialog": "YPUOVq_dialog",
			"content": "YPUOVq_content",
			"title": "YPUOVq_title",
			"body": "YPUOVq_body"
		};
		//#endregion
		//#region lib/types/client/OnboardingModal.js
		/** Shared modal chrome for every step registered by this onboarding plugin. */
		const ignoreImplicitDismiss = () => {};
		/**
		* Render a blocking onboarding dialog and keep the application root inert.
		* @param props.title - accessible and visible dialog title.
		* @param props.focusTitle - focus the title when the step has no form control.
		* @param props.children - step-owned body and actions.
		* @returns the body-portaled modal.
		*/
		function OnboardingModal({ title, focusTitle = false, children }) {
			const titleRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				const appRoot = document.getElementById("root");
				if (appRoot === null) return;
				const previous = appRoot.inert;
				appRoot.inert = true;
				return () => {
					appRoot.inert = previous;
				};
			}, []);
			(0, react.useEffect)(() => {
				if (focusTitle) titleRef.current?.focus();
			}, [focusTitle]);
			return (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				title,
				onClose: ignoreImplicitDismiss,
				headless: true,
				className: OnboardingModal_module_css_default.dialog,
				children: (0, react_jsx_runtime.jsxs)("div", {
					className: OnboardingModal_module_css_default.content,
					children: [(0, react_jsx_runtime.jsx)("h2", {
						ref: titleRef,
						className: OnboardingModal_module_css_default.title,
						tabIndex: focusTitle ? -1 : void 0,
						children: title
					}), (0, react_jsx_runtime.jsx)("div", {
						className: OnboardingModal_module_css_default.body,
						children
					})]
				})
			});
		}
		//#endregion
		//#region \0dsh-css:D:\HermesTemp\deepseek-harness\packages\client\ui-settings-models\src\client\DeepSeekOnboardingDialog.module.css.mjs
		const css$1 = "._9Gb5Vq_description{color:var(--dsw-alias-label-secondary);margin:0;font-size:14px;line-height:24px}._9Gb5Vq_editor{margin-top:24px}@media (width<=560px){._9Gb5Vq_editor{margin-top:20px}}";
		const tagId$1 = "@deepseek-ai/dsh-client-ui-settings-models/DeepSeekOnboardingDialog.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-settings-models";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var DeepSeekOnboardingDialog_module_css_default = {
			"description": "_9Gb5Vq_description",
			"editor": "_9Gb5Vq_editor"
		};
		//#endregion
		//#region lib/types/client/DeepSeekOnboardingDialog.js
		/**
		* Official-DeepSeek first-run step. Readiness comes from the same
		* provider/settings/credential join as the Models page: any provider the user
		* can already talk to ends the step, and only a user with none is offered the
		* official DeepSeek route. The step reuses that page's credential editor in
		* the onboarding plugin's shared modal, so the key is entered once.
		*/
		/* v8 ignore next 3 -- closed-union defaults only defend future source widening */
		function assertNever(_value) {
			throw new Error("unexpected DeepSeek onboarding state");
		}
		/**
		* Prompt a first-run user for the official DeepSeek credential while no
		* provider can serve requests and that credential is writable.
		* @param props - settings-shell owner state and Models feature dependencies.
		* @returns the onboarding modal or null when onboarding needs no intervention.
		*/
		function DeepSeekOnboardingDialog(props) {
			const { complete, controller, useModels, api, t } = props;
			const state = useModels((snapshot) => snapshot);
			const readiness = onboardingReadiness(state);
			(0, react.useEffect)(() => {
				if (state.status === "idle") controller.load();
			}, [controller, state.status]);
			(0, react.useEffect)(() => {
				if (readiness.kind === "adapter-absent" || readiness.kind === "provider-ready" || readiness.kind === "unavailable") complete();
			}, [complete, readiness.kind]);
			switch (readiness.kind) {
				case "loading":
				case "adapter-absent":
				case "provider-ready":
				case "unavailable": return null;
				case "credential-missing": break;
				/* v8 ignore next -- every current readiness variant is handled above */
				default: return assertNever(readiness);
			}
			const row = state.rows.find((candidate) => candidate.entry.provider === "deepseek-official" && candidate.entry.settingsNs === "llm-deepseek" && candidate.entry.settingsPath.length === 0);
			const namespace = state.namespaces.get("llm-deepseek");
			/* v8 ignore next 2 -- credential-missing is derived only from this exact joined row. */
			if (row === void 0 || namespace === void 0) return null;
			const finishCredential = (changed) => {
				if (!changed) {
					complete();
					return;
				}
				controller.load();
			};
			return (0, react_jsx_runtime.jsxs)(OnboardingModal, {
				title: t("onboardingTitle"),
				children: [(0, react_jsx_runtime.jsx)("p", {
					className: DeepSeekOnboardingDialog_module_css_default.description,
					children: t("onboardingDescription")
				}), (0, react_jsx_runtime.jsx)("div", {
					className: DeepSeekOnboardingDialog_module_css_default.editor,
					children: (0, react_jsx_runtime.jsx)(ProviderEditor, {
						provider: row.entry.provider,
						displayName: row.entry.displayName,
						namespace,
						settingsPath: row.entry.settingsPath,
						api,
						t,
						readOnly: false,
						hideTitle: true,
						credentialOnly: true,
						credentialRequired: true,
						autoFocusCredential: true,
						cancelLabel: "onboardingLater",
						submitLabel: "onboardingSave",
						submitBusyLabel: "onboardingSaving",
						onClose: finishCredential
					})
				})]
			});
		}
		//#endregion
		//#region \0dsh-css:D:\HermesTemp\deepseek-harness\packages\client\ui-settings-models\src\client\WelcomeNotice.module.css.mjs
		const css = ".xCjytq_copy{color:var(--dsw-alias-label-secondary);font-size:14px;line-height:24px}.xCjytq_copy p{margin:0}.xCjytq_copy p+p{margin-top:12px}.xCjytq_error{color:var(--dsw-alias-state-error-primary);margin:16px 0 0;font-size:14px;line-height:22px}.xCjytq_actions{justify-content:flex-end;margin-top:24px;display:flex}.xCjytq_primary{min-width:120px}@media (width<=560px){.xCjytq_primary{width:100%}}";
		const tagId = "@deepseek-ai/dsh-client-ui-settings-models/WelcomeNotice.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-settings-models";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var WelcomeNotice_module_css_default = {
			"primary": "xCjytq_primary",
			"copy": "xCjytq_copy",
			"actions": "xCjytq_actions",
			"error": "xCjytq_error"
		};
		//#endregion
		//#region lib/types/client/WelcomeNotice.js
		/** Product-wide, versioned internal-testing notice. */
		/**
		* Render the current notice until its exact copy version is acknowledged.
		* @param props - settings-shell owner state and welcome dependencies.
		* @returns the welcome modal or null while the step decides not to show.
		*/
		function WelcomeNotice(props) {
			const { complete, controller, useWelcome, t } = props;
			const state = useWelcome((snapshot) => snapshot);
			const finished = (0, react.useRef)(false);
			const finish = (0, react.useCallback)(() => {
				if (finished.current) return;
				finished.current = true;
				complete();
			}, [complete]);
			(0, react.useEffect)(() => {
				if (state.status === "idle") controller.load();
			}, [controller, state.status]);
			(0, react.useEffect)(() => {
				if (state.acknowledged) finish();
			}, [finish, state.acknowledged]);
			if (state.status === "idle" || state.status === "loading" || state.acknowledged) return null;
			const acknowledge = async () => {
				if (await controller.acknowledge()) finish();
			};
			const paragraphs = t("welcomeBody").split("\n\n");
			return (0, react_jsx_runtime.jsxs)(OnboardingModal, {
				title: t("welcomeTitle"),
				focusTitle: true,
				children: [
					(0, react_jsx_runtime.jsx)("div", {
						className: WelcomeNotice_module_css_default.copy,
						children: paragraphs.map((paragraph) => (0, react_jsx_runtime.jsx)("p", { children: paragraph }, paragraph))
					}),
					state.error === null ? null : (0, react_jsx_runtime.jsx)("p", {
						className: WelcomeNotice_module_css_default.error,
						role: "alert",
						children: t("welcomeError")
					}),
					(0, react_jsx_runtime.jsx)("div", {
						className: WelcomeNotice_module_css_default.actions,
						children: (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "primary",
							className: WelcomeNotice_module_css_default.primary,
							disabled: state.status === "saving",
							onClick: () => {
								acknowledge();
							},
							children: t("welcomeContinue")
						})
					})
				]
			});
		}
		//#endregion
		//#region lib/types/onboarding-copy.js
		/** Durable settings namespace for product-wide GUI onboarding facts. */
		const WELCOME_NOTICE_SETTINGS_NAMESPACE = "ui-onboarding";
		/** Field storing the last welcome notice version the user acknowledged. */
		const WELCOME_NOTICE_ACK_FIELD = "welcomeNoticeVersion";
		/**
		* Bump only when the notice changes materially and every user should see it
		* again. The acknowledgement is compared for exact equality.
		*/
		const WELCOME_NOTICE_VERSION = "2026-08-13.1";
		/** The complete editable internal-testing notice in both supported GUI locales. */
		const WELCOME_NOTICE_COPY = {
			zh: {
				title: "内测声明",
				body: "DeepSeek Harness 目前的 0.1 版本仍处在面向 Harness 开发者进行测试的阶段，还有许多地方需要持续改进和打磨，希望听取广大开发者的反馈建议。预计 DeepSeek Harness 的核心插件以及基础 API 都会在接下来的一段时间内快速迭代、持续演化。\n\n我们期待与全球开发者一起，在开源、开放、可复用、可组合的基础设施之上，共同探索智能上限。欢迎全球 Harness 开发者加入 DSH 插件生态。",
				continueLabel: "继续"
			},
			en: {
				title: "Internal Testing Notice",
				body: "DeepSeek Harness 0.1 remains in testing for Harness developers. Many areas need further improvement, and we welcome feedback from the developer community. DeepSeek Harness's core plugins and foundational APIs will continue to evolve rapidly over the coming months.\n\nWe look forward to exploring the limits of intelligence with developers around the world, building on open-source, open, reusable, and composable infrastructure. We welcome Harness developers everywhere to join the DSH plugin ecosystem.",
				continueLabel: "Continue"
			}
		};
		//#endregion
		//#region lib/types/client/welcome-store.js
		/** Welcome-notice state, durable when the browser may use Host settings. */
		function messageOf(error) {
			return error instanceof Error ? error.message : String(error);
		}
		function acknowledgementOf(view) {
			if (typeof view.value !== "object" || view.value === null) return void 0;
			const value = view.value[WELCOME_NOTICE_ACK_FIELD];
			return typeof value === "string" ? value : void 0;
		}
		/** Coordinates durable Host acknowledgement or a process-local remote fallback. */
		var WelcomeNoticeStore = class {
			api;
			persistence;
			/** uSES-safe state source shared by the registered welcome step. */
			store = (0, _deepseek_ai_dsh_client_runtime_client.createSnapshotStore)({
				status: "idle",
				acknowledged: false,
				error: null
			});
			generation = 0;
			/**
			* @param api - settings wire face used for durable reads and writes.
			* @param persistence - remote browsers use memory because settings is loopback-only.
			*/
			constructor(api, persistence = "host") {
				this.api = api;
				this.persistence = persistence;
			}
			/** Load the acknowledgement from Host settings or initialize process-local state. */
			async load() {
				const generation = ++this.generation;
				if (this.persistence === "memory") {
					this.store.update((state) => {
						state.status = "ready";
						state.error = null;
					});
					return;
				}
				this.store.update((state) => {
					state.status = "loading";
					state.error = null;
				});
				try {
					const response = await this.api.settings.describe({});
					if (!response.result.ok) throw new Error(response.result.error.message);
					const view = response.result.value.namespaces.find((candidate) => candidate.ns === WELCOME_NOTICE_SETTINGS_NAMESPACE);
					if (view === void 0) throw new Error("welcome acknowledgement settings are unavailable");
					if (generation !== this.generation) return;
					this.store.update((state) => {
						state.status = "ready";
						state.acknowledged = acknowledgementOf(view) === WELCOME_NOTICE_VERSION;
						state.error = null;
					});
				} catch (error) {
					if (generation !== this.generation) return;
					this.store.update((state) => {
						state.status = "error";
						state.acknowledged = false;
						state.error = messageOf(error);
					});
				}
			}
			/**
			* Persist this copy version, or advance only this process for a remote browser.
			* @returns true when the selected persistence mode accepted the acknowledgement.
			*/
			async acknowledge() {
				const generation = ++this.generation;
				if (this.persistence === "memory") {
					this.store.update((state) => {
						state.status = "ready";
						state.acknowledged = true;
						state.error = null;
					});
					return true;
				}
				this.store.update((state) => {
					state.status = "saving";
					state.error = null;
				});
				try {
					const response = await this.api.settings.mutate({
						ns: WELCOME_NOTICE_SETTINGS_NAMESPACE,
						ops: [{
							op: "set",
							path: [WELCOME_NOTICE_ACK_FIELD],
							value: WELCOME_NOTICE_VERSION
						}]
					});
					if (!response.result.ok) throw new Error(response.result.error.message);
					if (generation === this.generation) this.store.update((state) => {
						state.status = "ready";
						state.acknowledged = true;
						state.error = null;
					});
					return true;
				} catch (error) {
					if (generation === this.generation) this.store.update((state) => {
						state.status = "error";
						state.acknowledged = false;
						state.error = messageOf(error);
					});
					return false;
				}
			}
		};
		/**
		* Refresh only after welcome state has left idle. A memory-mode load retains
		* acknowledgement so reconnect does not reopen a process-local notice.
		* @param controller - welcome state owner whose current status decides whether to load.
		*/
		function refreshWelcomeIfLoaded(controller) {
			if (controller.store.getSnapshot().status === "idle") return;
			controller.load();
		}
		//#endregion
		//#region lib/types/client/locales.js
		/** Copy dictionaries for the Models settings section. */
		/** English strings (the key-set source of truth for this pair). */
		const en = {
            modelWorkspace:"Model management",modelApiTab:"API connections",modelAccountTab:"Subscription accounts",modelProviderSearch:"Search connections or model IDs",modelNeedsAttention:"Needs attention",modelVisibilityFilter:"Model visibility",modelAll:"All models",modelLoadMore:"Load more models",accountRetrying:"Connection interrupted. Retrying this sign-in request.",
            auxiliaryModels:"Auxiliary models",auxiliarySettingsFailed:"Unable to load model settings",auxiliaryDefaultModel:"Default auxiliary model",auxiliaryAutomatic:"Automatic",auxiliaryUseDefault:"Use auxiliary model",auxiliaryPrimary:"Use primary model",auxiliaryDefault:"Default",auxiliaryUnavailable:"Unavailable",auxiliaryModel:"Model",auxiliaryReasoning:"Reasoning",auxiliarySave:"Save auxiliary models",auxiliarySaved:"Saved",auxiliarySaving:"Saving…",auxiliaryHint:"Auxiliary models run background tasks such as session titles and auto review. You can pick a separate model for each task in its plugin settings.",auxiliaryAutomaticHint:"Picks the first available model in configuration order. Falls back to the primary model when none are available.",timelinePrivacy:"Timeline reports may send conversation history to another provider.",reviewPermission:"This model can approve tool calls with full access.",titlePrivacy:"Generating titles may send requests to another provider. With session log upload enabled, DeepSeek may also receive session events and environment information.",auxiliaryLegacy:"Legacy task assignments",
            "nativeRegistered":"Tool registered","nativeUnregistered":"Tool not registered","nativeScope":"Records apply only to the listed model and operation. Permissions are checked for each call.","nativeDriver":"driver","nativeExpired":"record expired","nativeRefresh":"Refresh capability records","nativeState.ready":"Verified available","nativeState.temporary_failure":"Temporary failure","nativeState.unsupported":"Unsupported","nativeState.authorization_required":"Authorization required","nativeState.unconfigured":"Not configured","nativeState.present":"Credentials configured","nativeState.not_required":"Credentials not required","nativeState.missing":"Credentials missing","nativeState.invalid":"Sign in again","nativeState.expired":"Credentials expired","nativeState.unverified":"Unverified",taskLoading:"Loading model settings…",taskModelsTab:"Task models",taskModelsHint:"Task assignments are optional. Leave them blank to use the current conversation connection; assign a model only for a dedicated task.",taskProvider:"Connection",taskModel:"Model ID",taskReasoning:"Reasoning",taskAuto:"Automatic",taskUnset:"Use current conversation",taskImageMode:"Image output",taskSaveMain:"Save default main model",taskMainHint:"The default applies to new conversations. Existing conversations keep their current model.",taskAssistHint:"The main model can consult the diagnosis, optimization and vision models for analysis; it remains responsible for executing changes.",taskUnsupported:"Unsupported",taskRouteUnsupported:"This connection does not support this native image/search tool. Select a compatible connection or leave the assignment empty; normal conversation remains available.",taskRouteUnknownHint:"This Host has not reported compatibility for this connection; availability is unverified.",taskRouteCompatibilityHint:"Connection protocol compatibility does not verify model support or account access.",taskRouteInheritedHint:"Uses the active conversation connection, which must support this tool. The default main model does not determine an existing conversation’s connection.",taskImageHint:"Image generation requires a compatible connection and model. Leaving the assignment empty does not add image capabilities to a conversation-only connection.",taskSave:"Save task assignments",taskSaved:"Saved","taskRole.main":"Main","taskRole.diagnose":"Diagnosis","taskRole.optimize":"Optimization","taskRole.vision":"Vision","taskRole.image":"Image generation","taskRole.search":"Hosted search",
            freeTitle:"Free models",freeIntro:"Free model candidates from the official directory. Enable after price confirmation and successful connectivity and tool-call checks.",freeTestHint:"Refresh checks the directory. Test availability sends a real free request; status can change with service limits.",freeRefresh:"Refresh directory",freeRefreshing:"Refreshing…",freeReading:"Reading the directory…",freeProtocolPending:"Protocol pending confirmation",freeTest:"Test availability",freeTesting:"Testing…",freeEnable:"Enable in models",freeEnabled:"Model enabled. Its display preference can be managed under Models.",freeAvailable:"Available",freePending:"Not verified",freeUnavailable:"Unavailable",freeRateLimited:"Rate limited",freeRetired:"Retired",freeVerifiedAt:"Last verified",freeNeverVerified:"Not verified",

            modelManage: "Manage models",
            modelCollapse: "Collapse",
            modelRefresh: "Refresh catalog",
            modelSearch: "Search model name or ID",
            modelShowFiltered: "Show filtered",
            modelHideFiltered: "Hide filtered",
            modelShown: "Shown",
            modelHidden: "Hidden",
            modelManualAdd: "Add manual model",
            modelManualNew: "New model",
             modelManualRemove: "Remove draft",
             modelRemove: "Remove from my models",
             modelDelete: "Delete model",
             modelRemoveTitle: "Remove model?",
             modelRemoveDescription: "This removes the model from your model list. Existing sessions are preserved.",
             modelDeleteDescription: "This deletes the manually configured model. Existing sessions are preserved.",
             modelRemoveConfirm: "Remove model",
             modelDeleteConfirm: "Delete model",
            modelNoMatches: "No matching models",
            modelCatalogUnavailable: "Model catalog is not loaded",
            modelMoreCount: "{count} more models",
            modelPreferencesHint: "Visibility controls the model picker after saving. Existing sessions and running tasks are preserved.",
            modelPreferencesSaved: "Model preferences saved",
            modelUnsaved: "Unsaved model changes",
            modelPreferenceConflict: "Another window changed the same model preference. Your draft is retained; cancel and reload before editing.",
            modelManualIdConflict: "A manual model ID must be non-empty and unique.",
            modelAccountChanged: "The account changed. The previous account draft is retained; cancel it to load the current account.",
            modelEditorFailed: "The model editor could not be opened. Your conversation is retained.",
            modelCapacityDraftInvalid: "Enter a positive integer or a capacity such as 32K or 1.5M.",
            accountConnectionManaged: "This connection is managed by account authorization. Reconnect or sign out from Accounts; do not replace it with an API key.",
            editConnection: "Edit connection",
            expandModels: "Show models",
            collapseModels: "Hide models",
            accountRefreshList: "Refresh accounts",

			nav: "Models",
			title: "Models",
			intro: "Enter your API keys to use models from the following providers.",
			edit: "Edit",
			editProvider: "Edit {provider}",
			remove: "Delete",
			removeProvider: "Delete {provider}",
			deleteTitle: "Delete {provider}?",
			deleteDescription: "Deleting {provider} removes its configuration. Any credential it uses is managed elsewhere and will be kept.",
			deleteDescriptionWithCredential: "Deleting {provider} removes its configuration and stored API key.",
			deleteConfirm: "Delete {provider}",
			deleting: "Deleting {provider}…",
			add: "Add model provider",
			addMode: "How to add",
			addCatalog: "Third-party model provider",
			addCustom: "Custom model API",
			addCatalogHint: "Pick OpenAI, Anthropic, Kimi, or another provider from the built-in catalog and enter its API key.",
			addCustomHint: "Connect a relay, a self-hosted server, or any other OpenAI-, Anthropic-, or Gemini-compatible endpoint by its base URL, protocol, and models.",
			addCatalogExhausted: "Every catalog provider is already configured.",
			addCustomUnavailable: "No API protocol is available to declare.",
			modelSignedIn: "Signed in",
			provider: "Provider",
			close: "Close",
			cancel: "Cancel",
			apply: "Apply",
			applying: "Applying…",
			savedProvider: "Saved {provider}.",
			credentialConfigured: "API key configured",
			credentialMissing: "API key missing",
			readOnly: "The settings document is read-only in this deployment.",
			loadFailed: "Loading the provider directory failed",
			conflict: "Someone else changed these settings while this card was open. Close it and reopen to edit the current values.",
			retry: "Retry",
			keyInput: "API key",
			keyPlaceholder: "Enter your API key",
			keyPlaceholderNative: "Enter an API key, or leave blank to use environment authentication",
			keyStored: "Configured — enter a new value to replace",
			keyEnvLocked: "Provided by the launch environment (read-only)",
			customized: "Customized settings",
			baseUrl: "Base URL",
			baseUrlDefault: "Provider default",
			models: "Models",
			modelsInherited: "Using the adapter defaults",
			modelsCustomized: "Customized model catalog",
			resetModels: "Restore defaults",
			model: "Model",
			modelId: "Model ID",
			modelName: "Display name",
			modelNamePlaceholder: "Uses the model ID when empty",
			contextWindow: "Context window",
			contextWindowPlaceholder: "Uses the provider default",
			maxTokens: "Max output tokens",
			maxTokensPlaceholder: "Uses the provider default",
			modelAdvanced: "Capacities",
			addModel: "Add model",
			removeModel: "Delete model",
			modelsEmpty: "No models will be shown in the selector. Unlisted IDs can still be sent directly.",
			keyBlank: "Enter the API key, or leave the field empty to keep the stored one.",
			keyBlankNew: "Enter the API key, or leave the field empty if this provider authenticates another way.",
			keyIllegalCharacters: "This API key is not in a valid format. Please check it.",
			modelIdRequired: "Model ID is required.",
			modelIdDuplicate: "Model ID must be unique.",
			modelNameInvalid: "Display name cannot be empty.",
			modelContextInvalid: "Context window must be a positive count, like 131072, 256K, or 1M.",
			modelMaxTokensInvalid: "Max output tokens must be a positive count, like 8192, 64K, or 1M.",
			modelMaxTokensKnownLimit: "This model supports at most 131072 output tokens.",
			advancedHint: "Other fields live in settings.yaml; edit that section directly.",
			modelCapacityInvalid: "A capacity must be a number, optionally suffixed K or M.",
			modelDuplicate: "Each model ID may appear once.",
			modelContextWindow: "Context window",
			modelMaxTokens: "Max output tokens",
			modelImageInput: "Accepts image input",
			modelReasoning: "Reasoning levels",
			modelReasoningLevel: "Level",
			modelReasoningValue: "API value",
			modelReasoningHelp: "About reasoning levels",
			modelReasoningHelpText: "The API value is sent in the request's reasoning-effort field, such as OpenAI's reasoning_effort. It defaults to the level name; where the model provider's API documentation specifies a different value, follow it. Add Off only for a model that can turn reasoning off. Its API value is optional: when empty, the API protocol's own off instruction is sent, if the protocol has one; when set, protocols that accept a value send it as written.",
			modelReasoningNeedsLevel: "Add at least one level besides Off, or turn reasoning levels off.",
			modelReasoningValueRequired: "Every level besides Off needs an API value, and no value can be empty.",
			modelReasoningLevelsOnly: "This API protocol accepts only the minimal, low, medium, high, and xhigh levels, each with its level name as the API value. Change or remove the other levels.",
			modelReasoningAdd: "Add level",
			modelReasoningRemove: "Delete level",
			modelReasoningOffValuePlaceholder: "Optional",
			fetchModels: "Fetch available models",
            modelVisible: "Show", providerPreset: "Provider", providerKeyless: "Connect without an API key",
            accountSubagent: "Subagent", accountInstallCli: "Install official client", accountRefresh: "Refresh status", accountCliVerify: "Complete sign-in in the official Claude Code client. Its credentials remain with that client.",
            accountManage: "Manage accounts and models", accountProviders: "Signed-in providers", accountUsageUnavailable: "This provider does not expose usage here.", accountNoLogin: "No signed-in account. Open account settings to connect a provider.", accountReading: "Reading accounts…",
            accountTitle: "Accounts", accountHint: "Sign in with a provider subscription. Credentials stay on this device and refresh when supported by the provider.",
            accountBrowserVerify: "Open the authorization page in a browser on the computer running Harness. This page updates after sign-in; no device code is required.",
            accountEmbeddedTitle:"Subscription authorization browser",accountEmbeddedHint:"Click a field in the page, then enter its text below. Input stays in this authorization session. If the provider requires another browser, use the sign-in link below.",accountBrowserStarting:"Opening authorization browser…",accountBrowserInput:"Text for the selected field",accountBrowserType:"Send input",
            accountEmbeddedVerify:"Complete sign-in in the page below. Enter the device code if one is shown; account status updates automatically.",
            accountSignedIn: "Connected", accountSignedOut: "Disconnected", accountReconnect: "Reconnect", accountLogin: "Sign in", accountLogout: "Sign out",
            accountLogoutTitle: "Confirm account sign-out", accountLogoutConfirm: "Sign out this account", accountLogoutReading: "Checking tasks for this account…", accountLogoutUnknown: "Impact unknown. Retry before signing out.", accountLogoutRetry: "Retry impact check", accountLogoutInvalid: "The host did not return a valid account and task impact.", accountLogoutRecheck: "Check the account impact again and confirm before retrying.", accountLogoutImpact: "Signing out will stop {count} running tasks bound to this account.", accountLogoutQueue: "Queued content and conversation history are retained. Tasks will not resume automatically. API key tasks and tasks on other accounts are unaffected.", accountLogoutDone: "Signed out. Tasks for this account stopped; queued content is retained and will not resume automatically.",
            accountAdd: "Sign in another account", accountSaved: "Accounts for this provider", accountCurrent: "Current account", accountSwitch: "Switch account", accountRemove: "Remove account", accountLabel: "Account", accountSavedLogin: "Saved login", accountNeedsLogin: "Sign in again", accountAddHint: "Existing accounts stay saved. On the authorization page, choose the other account you want to add.",
            accountVerify: "Open the sign-in page, enter this code, and complete authorization. This page will update automatically.", accountOpen: "Open sign-in page", accountOpenExternal: "Open in system browser",

			fetching: "Asking the provider…",
			fetchNeedsBaseUrl: "Enter the base URL first, then fetch.",
			fetchEmpty: "The provider listed no models. Add them by hand.",
			fetchTitle: "Choose models",
			fetchDescription: "These are the models this provider has available. Checked models make up the list.",
			fetchSearch: "Search models",
			fetchNoMatches: "No matching models.",
			fetchSelectAll: "Select all",
			fetchDeselectAll: "Deselect all",
			fetchAdopt: "Update list",
			customAdd: "Add a custom provider",
			customTitle: "Custom provider",
			customTag: "Custom",
			customRoute: "Provider ID",
			customRouteHint: "Lowercase identifier, starting with a letter, that uniquely names this provider in requests and as its credential name.",
			customRouteInvalid: "Start with a lowercase letter; then lowercase letters, digits, and dashes.",
			customRouteTaken: "A provider already uses this ID.",
			customDisplayName: "Display name",
			protocolOpenAiCompletions: "OpenAI Chat Completions",
			protocolOpenAiResponses: "OpenAI Responses",
			protocolAnthropicMessages: "Anthropic Messages",
			protocolGemini: "Gemini API",
			customBaseUrlInvalid: "Enter a valid HTTP or HTTPS URL.",
			customBaseUrlPlaceholder: "https://gateway.example/v1",
			customApi: "API protocol",
			customApiUnset: "Not selected",
			customNeedsBaseUrl: "A custom provider needs a base URL.",
			customNeedsModels: "A custom provider needs at least one model.",
			create: "Create provider",
			creating: "Creating…",
			welcomeTitle: WELCOME_NOTICE_COPY.en.title,
			welcomeBody: WELCOME_NOTICE_COPY.en.body,
			welcomeContinue: WELCOME_NOTICE_COPY.en.continueLabel,
			welcomeError: "The acknowledgement could not be saved. Please try again.",
			onboardingTitle: "Add an API key to get started",
			onboardingDescription: "Configure the official DeepSeek provider to start building.",
			onboardingLater: "Configure later",
			onboardingSave: "Save and continue",
			onboardingSaving: "Saving…",
			keyRequired: "Enter an API key to continue."
		};
		/** Chinese strings (same keys as {@link en}). */
		const zh = {
            modelWorkspace:"模型管理",modelApiTab:"API 连接",modelAccountTab:"订阅账号",modelProviderSearch:"搜索连接或模型 ID",modelNeedsAttention:"仅待修复",modelVisibilityFilter:"模型显示状态",modelAll:"全部模型",modelLoadMore:"加载更多模型",accountRetrying:"连接暂时中断，正在重试当前登录请求。",
            auxiliaryModels:"辅助模型",auxiliarySettingsFailed:"无法加载模型设置",auxiliaryDefaultModel:"默认辅助模型",auxiliaryAutomatic:"自动",auxiliaryUseDefault:"使用辅助模型",auxiliaryPrimary:"使用主模型",auxiliaryDefault:"默认",auxiliaryUnavailable:"不可用",auxiliaryModel:"模型",auxiliaryReasoning:"推理等级",auxiliarySave:"保存辅助模型",auxiliarySaved:"已保存",auxiliarySaving:"保存中…",auxiliaryHint:"辅助模型用于生成会话标题、自动审查等任务。你可以在对应插件的设置里为某项任务单独选模型。",auxiliaryAutomaticHint:"按配置顺序选择第一个可用的模型。如果都不可用，就使用主模型。",timelinePrivacy:"时间线可能将对话历史发给其他提供方。",reviewPermission:"该模型可以批准具有完全访问权限的工具调用。",titlePrivacy:"生成标题时，请求可能发给其他提供方。开启会话日志上传后，DeepSeek 还可能收到会话事件和环境信息。",auxiliaryLegacy:"旧版任务分工",
            "nativeRegistered":"工具已注册","nativeUnregistered":"工具未注册","nativeScope":"记录仅适用于下列模型与操作；执行权限在每次调用时检查。","nativeDriver":"驱动","nativeExpired":"记录已过期","nativeRefresh":"刷新能力记录","nativeState.ready":"已验证可用","nativeState.temporary_failure":"暂时失败","nativeState.unsupported":"不支持","nativeState.authorization_required":"需要授权","nativeState.unconfigured":"未配置","nativeState.present":"凭据已配置","nativeState.not_required":"无需凭据","nativeState.missing":"缺少凭据","nativeState.invalid":"需要重新登录","nativeState.expired":"凭据已过期","nativeState.unverified":"尚未验证",taskLoading:"正在读取模型配置…",taskModelsTab:"任务分工",taskModelsHint:"任务分工可选；留空时沿用当前对话的连接，仅在需要专用模型时指定。",taskProvider:"连接",taskModel:"模型 ID",taskReasoning:"推理等级",taskAuto:"自动",taskUnset:"跟随当前对话",taskImageMode:"图像输出",taskSaveMain:"保存默认主模型",taskMainHint:"默认主模型用于新对话，已有对话保留当前选择。",taskAssistHint:"主模型可调用排错、优化和看图模型获取分析建议，再由主模型执行修改。",taskUnsupported:"不支持",taskRouteUnsupported:"此连接不支持该图像或托管搜索工具，请选择兼容连接或清空分工；普通对话仍可使用。",taskRouteUnknownHint:"当前服务尚未提供此连接的兼容性信息，工具可用性未验证。",taskRouteCompatibilityHint:"连接协议兼容不代表模型能力或账号权限已验证。",taskRouteInheritedHint:"跟随正在使用的会话连接，该连接需支持此工具；已有会话不由默认主模型决定。",taskImageHint:"生图需要兼容的连接、模型和账号权限；分工留空不会使仅支持对话的连接获得生图能力。",taskSave:"保存任务分工",taskSaved:"已保存","taskRole.main":"主对话","taskRole.diagnose":"排错","taskRole.optimize":"优化","taskRole.vision":"看图","taskRole.image":"生图","taskRole.search":"托管搜索",
            freeTitle:"免费模型",freeIntro:"官方目录中的免费候选；确认价格并通过连通性与工具调用检测后可启用。",freeTestHint:"刷新只检查目录；检测可用性会发送真实免费请求，状态可能随服务限额变化。",freeRefresh:"刷新目录",freeRefreshing:"刷新中…",freeReading:"正在读取目录…",freeProtocolPending:"协议待确认",freeTest:"检测可用性",freeTesting:"检测中…",freeEnable:"添加到模型",freeEnabled:"模型已启用，可在模型管理中调整显示偏好。",freeAvailable:"可用",freePending:"尚未验证",freeUnavailable:"不可用",freeRateLimited:"暂时限流",freeRetired:"已下线",freeVerifiedAt:"最近验证",freeNeverVerified:"尚未验证",

            modelManage: "管理模型",
            modelCollapse: "收起",
            modelRefresh: "刷新目录",
            modelSearch: "搜索模型名称或 ID",
            modelShowFiltered: "显示筛选结果",
            modelHideFiltered: "隐藏筛选结果",
            modelShown: "显示",
            modelHidden: "隐藏",
            modelManualAdd: "添加手动模型",
            modelManualNew: "新模型",
             modelManualRemove: "移除草稿",
             modelRemove: "从我的模型移除",
             modelDelete: "删除模型",
             modelRemoveTitle: "移除模型？",
             modelRemoveDescription: "模型会从你的模型列表中移除，已有会话不受影响。",
             modelDeleteDescription: "这会删除手动配置的模型，已有会话不受影响。",
             modelRemoveConfirm: "移除模型",
             modelDeleteConfirm: "删除模型",
            modelNoMatches: "没有匹配的模型",
            modelCatalogUnavailable: "模型目录尚未载入",
            modelMoreCount: "另有 {count} 个模型",
            modelPreferencesHint: "显示开关仅控制模型选择列表；保存后生效，不会删除会话或更改运行中的任务。",
            modelPreferencesSaved: "模型偏好已保存",
            modelUnsaved: "有未保存的模型更改",
            modelPreferenceConflict: "其他窗口修改了同一模型偏好。草稿已保留，请取消并重载后再编辑。",
            modelManualIdConflict: "手动模型 ID 不能为空或与现有模型重复。",
            modelAccountChanged: "账号已变更，旧账号的模型草稿已保留。请取消草稿后载入当前账号。",
            modelEditorFailed: "模型编辑器未能打开，会话内容仍保留。",
            modelCapacityDraftInvalid: "容量请输入正整数或带 K/M 的数值，例如 32K、1.5M。",
            accountConnectionManaged: "此连接由账号授权管理；请使用账号登录区续期或退出，不要在 API 密钥编辑器中修改。",
            editConnection: "编辑连接",
            expandModels: "展开模型",
            collapseModels: "收起模型",
            accountRefreshList: "刷新账号",

			nav: "模型",
			title: "模型",
			intro: "填入各提供商的 API 密钥即可使用其模型。",
			edit: "编辑",
			editProvider: "编辑 {provider}",
			remove: "删除",
			removeProvider: "删除 {provider}",
			deleteTitle: "删除 {provider}？",
			deleteDescription: "删除 {provider} 会移除其配置；其使用的凭证（如有）由其他位置管理，将会保留。",
			deleteDescriptionWithCredential: "删除 {provider} 会移除其配置和存储的 API 密钥。",
			deleteConfirm: "删除 {provider}",
			deleting: "正在删除 {provider}…",
			add: "添加模型提供商",
			addMode: "添加方式",
			addCatalog: "第三方模型提供商",
			addCustom: "自定义模型 API",
			addCatalogHint: "从内置目录中选择 OpenAI、Anthropic、Kimi 等提供商，填入其 API 密钥即可使用。",
			addCustomHint: "连接中转站、自部署服务或其他兼容 OpenAI / Anthropic / Gemini 协议的接口，需填写 API 地址、协议和模型。",
			addCatalogExhausted: "目录中的提供商都已添加。",
			addCustomUnavailable: "没有可用的 API 协议。",
			modelSignedIn: "已登录",
			provider: "提供商",
			close: "关闭",
			cancel: "取消",
			apply: "保存",
			applying: "保存中…",
			savedProvider: "已保存 {provider}。",
			credentialConfigured: "API 密钥已配置",
			credentialMissing: "未配置 API 密钥",
			readOnly: "当前部署的设置文档为只读。",
			loadFailed: "加载提供方目录失败",
			conflict: "这张卡片打开期间，这些设置已被其他地方改动。请关闭后重新打开，在当前值上编辑。",
			retry: "重试",
			keyInput: "API 密钥",
			keyPlaceholder: "输入 API 密钥",
			keyPlaceholderNative: "输入 API 密钥，或留空使用环境认证",
			keyStored: "已配置——输入新值可替换",
			keyEnvLocked: "由启动环境提供（只读）",
			customized: "自定义设置",
			baseUrl: "API 地址",
			baseUrlDefault: "提供方默认",
			models: "模型目录",
			modelsInherited: "正在使用适配器默认模型",
			modelsCustomized: "已自定义模型目录",
			resetModels: "恢复默认模型",
			model: "模型",
			modelId: "模型 ID",
			modelName: "显示名称",
			modelNamePlaceholder: "留空时使用模型 ID",
			contextWindow: "上下文窗口",
			contextWindowPlaceholder: "使用提供方默认值",
			maxTokens: "最大输出 token 数",
			maxTokensPlaceholder: "使用提供方默认值",
			modelAdvanced: "容量",
			addModel: "添加模型",
			removeModel: "删除模型",
			modelsEmpty: "模型选择器中将不显示任何模型；目录外 ID 仍可直接发送。",
			keyBlank: "请输入 API 密钥；留空则保持已存储的密钥。",
			keyBlankNew: "请输入 API 密钥；若该提供方以其他方式鉴权，可以留空。",
			keyIllegalCharacters: "该 API 密钥格式错误，请检查。",
			modelIdRequired: "模型 ID 不能为空。",
			modelIdDuplicate: "模型 ID 不能重复。",
			modelNameInvalid: "显示名称不能为空。",
			modelContextInvalid: "上下文窗口必须是正数，例如 131072、256K 或 1M。",
			modelMaxTokensInvalid: "最大输出 token 数必须是正数，例如 8192、64K 或 1M。",
			modelMaxTokensKnownLimit: "该模型最大支持 131072 个输出 token。",
			advancedHint: "其余字段在 settings.yaml 中，请直接编辑对应段。",
			modelCapacityInvalid: "容量需为数字，可加 K 或 M 后缀。",
			modelDuplicate: "每个模型 ID 只能出现一次。",
			modelContextWindow: "上下文窗口",
			modelMaxTokens: "最大输出 token",
			modelImageInput: "支持图片输入",
			modelReasoning: "推理等级",
			modelReasoningLevel: "档位",
			modelReasoningValue: "API 参数值",
			modelReasoningHelp: "推理等级说明",
			modelReasoningHelpText: "API 参数值会写入请求的推理强度字段（如 OpenAI 的 reasoning_effort），默认与档位名相同；如有不同，以模型提供商的 API 文档为准。只有模型支持关闭思考时才添加 Off。它的参数值可以留空：留空时发送 API 协议自带的关闭指令，协议没有则不发送；填写后，接受参数值的协议会原样发送。",
			modelReasoningNeedsLevel: "至少添加一个 Off 以外的档位；不需要思考请关闭推理等级。",
			modelReasoningValueRequired: "Off 以外的档位都需要填写 API 参数值，且参数值不能为空字符串。",
			modelReasoningLevelsOnly: "此 API 协议仅接受 minimal、low、medium、high 和 xhigh 档位，且每个档位的 API 参数值须与档位名称相同。请修改或删除其他档位。",
			modelReasoningAdd: "添加档位",
			modelReasoningRemove: "删除档位",
			modelReasoningOffValuePlaceholder: "可选",
			fetchModels: "获取可用模型",
            modelVisible: "显示", providerPreset: "供应商预设", providerKeyless: "无需 API 密钥",
            accountSubagent: "子智能体", accountInstallCli: "安装官方客户端", accountRefresh: "刷新状态", accountCliVerify: "请在官方 Claude Code 客户端打开的页面完成登录；凭据由该客户端管理。",
            accountManage: "管理账号与模型", accountProviders: "已登录的供应商", accountUsageUnavailable: "该供应商暂未提供此处可读取的用量信息。", accountNoLogin: "尚未登录账号，可在账号设置中连接供应商。", accountReading: "正在读取账号…",
            accountTitle: "账号登录", accountHint: "使用供应商订阅登录，凭据保存在本机；支持续期的供应商会自动续期。",
            accountBrowserVerify: "请在运行 Harness 的电脑上打开授权页面，登录后此处会自动更新，无需输入设备验证码。",
            accountEmbeddedTitle:"订阅授权浏览器",accountEmbeddedHint:"点击页面中的输入框，再在下方输入内容并发送；输入仅用于当前授权会话。如供应商要求使用其他浏览器，可使用下方的登录链接。",accountBrowserStarting:"正在打开授权浏览器…",accountBrowserInput:"向选中的页面输入框输入内容",accountBrowserType:"发送输入",
            accountEmbeddedVerify:"在下方授权页面完成登录；如有设备验证码，请在授权页面输入，账号状态会自动更新。",
            accountSignedIn: "已连接", accountSignedOut: "未连接", accountReconnect: "重新连接", accountLogin: "登录", accountLogout: "退出登录",
            accountLogoutTitle: "确认退出账号", accountLogoutConfirm: "确认退出此账号", accountLogoutReading: "正在核对该账号的任务…", accountLogoutUnknown: "影响未知，请重试后再退出。", accountLogoutRetry: "重试影响查询", accountLogoutInvalid: "服务未返回有效的账号及任务影响信息。", accountLogoutRecheck: "请重新查询影响并确认后再退出。", accountLogoutImpact: "退出将停止绑定此账号的 {count} 个运行中任务。", accountLogoutQueue: "排队内容和会话记录保留，任务不会自动继续；API 密钥任务和其他账号的任务不受影响。", accountLogoutDone: "已退出账号；该账号任务已停止，排队内容保留且不会自动继续。",
            accountAdd: "登录另一个账号", accountSaved: "同一登录方式的账号", accountCurrent: "当前账号", accountSwitch: "切换账号", accountRemove: "移除账号", accountLabel: "账号", accountSavedLogin: "已保存登录", accountNeedsLogin: "需要重新登录", accountAddHint: "现有账号会保留，请在授权页面选择要添加的另一个账号。",
            accountVerify: "打开登录页面，输入验证码并完成授权，此处会自动更新。", accountOpen: "打开登录页面", accountOpenExternal: "在系统浏览器中打开",

			fetching: "正在询问提供方…",
			fetchNeedsBaseUrl: "请先填写 API 地址，再获取。",
			fetchEmpty: "该提供方没有列出任何模型，请手动添加。",
			fetchTitle: "选择模型",
			fetchDescription: "以下是模型提供商的可用模型，勾选的模型即为模型列表。",
			fetchSearch: "搜索模型",
			fetchNoMatches: "没有匹配的模型。",
			fetchSelectAll: "全选",
			fetchDeselectAll: "取消全选",
			fetchAdopt: "更新列表",
			customAdd: "添加自定义提供方",
			customTitle: "自定义提供方",
			customTag: "自定义",
			customRoute: "Provider ID",
			customRouteHint: "以小写字母开头的标识，在请求中唯一标识该提供商，并用于派生凭据名。",
			customRouteInvalid: "需以小写字母开头，之后可用小写字母、数字和短横线。",
			customRouteTaken: "已有提供方使用了这个 ID。",
			customDisplayName: "显示名称",
			protocolOpenAiCompletions: "OpenAI Chat Completions",
			protocolOpenAiResponses: "OpenAI Responses",
			protocolAnthropicMessages: "Anthropic Messages",
			protocolGemini: "Gemini API",
			customBaseUrlInvalid: "请输入有效的 HTTP 或 HTTPS 地址。",
			customBaseUrlPlaceholder: "https://gateway.example/v1",
			customApi: "API 协议",
			customApiUnset: "未选择",
			customNeedsBaseUrl: "自定义模型 API 需要填写 API 地址。",
			customNeedsModels: "自定义提供方至少需要一个模型。",
			create: "创建提供商",
			creating: "创建中…",
			welcomeTitle: WELCOME_NOTICE_COPY.zh.title,
			welcomeBody: WELCOME_NOTICE_COPY.zh.body,
			welcomeContinue: WELCOME_NOTICE_COPY.zh.continueLabel,
			welcomeError: "暂时无法保存确认状态，请重试。",
			onboardingTitle: "添加一个 API Key 开始使用",
			onboardingDescription: "配置 DeepSeek 官方模型，即可开始使用。",
			onboardingLater: "稍后配置",
			onboardingSave: "保存并继续",
			onboardingSaving: "保存中…",
			keyRequired: "请输入 API 密钥后继续。"
		};
		//#endregion
		//#region lib/types/client/index.js
		/** Dictionary namespace owned by this plugin. */
		const NS = "settings.models";
		/**
		* Refetch the page snapshot only after its first load: an unopened Models
		* page must not fetch on background invalidations.
		* @param controller - the page store.
		*/
		function refreshIfLoaded(controller) {
			if (controller.store.getSnapshot().status === "idle") return;
			controller.load();
		}
		/**
		* Required services (cordis fiber inject). The target slot is declared by
		* ui-settings' apply, whose activation order relative to this one is NOT
		* constrained; registration depends on each slot through `slots.inject()`.
		*/
		const inject = [
			"slots",
			"locale",
			"connection",
			"remote"
		];
		/**
		* Register the Models section once the `settings.section` declaration is on
		* the ledger, wire its store to the connection, and keep it fresh on every
		* pushed invalidation (settings, credentials, or provider topology).
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "ui-settings-models: copy dictionaries");
			const connection = ctx.get("connection");
			const controller = new ModelsSettingsStore(connection.api);
            controller.accounts=createAccountDirectory();
            ctx.effect(()=>()=>controller.accounts.dispose(),"account directory");
            ctx.slots.inject("sidebar.account",()=>ctx.slots.register({name:"sidebar.account",id:"account-summary",order:0,locale:NS,inject:()=>({controller,t:ctx.locale.bind(NS)})},SidebarAccount));
			const useSnapshot = (0, _deepseek_ai_dsh_client_web_react.bindSnapshotSelector)(controller.store);
			const t = ctx.locale.bind(NS);
			const RC_NS = "settings.models.rc";
			ctx.effect(() => ctx.locale.register(RC_NS, {
				zh: _rc_models.__zh,
				en: _rc_models.__en
			}), "ui-settings-models: rc copy dictionaries");
			const rcT = ctx.locale.bind(RC_NS);
			const rcApi = connection.api;
			const unwrapRc = (response, pick) => {
				if (response !== null && typeof response === "object" && response.result !== undefined && response.result.ok === true) {
					return { ok: true, value: pick === undefined ? response.result.value : pick(response.result.value) };
				}
				const failure = response !== null && typeof response === "object" && response.result !== undefined && response.result.error !== undefined ? response.result.error : undefined;
				return {
					ok: false,
					error: {
						code: typeof failure?.code === "string" ? failure.code : "internal",
						message: typeof failure?.message === "string" ? failure.message : "Request failed"
					}
				};
			};
			const rcRemote = {
				llm: {
					listProviders: async () => unwrapRc(await rcApi.llm.providers({}), (value) => (value?.providers ?? []).map((entry) => ({
						id: entry.provider,
						name: entry.displayName
					}))),
					listConfigurableProviders: async () => unwrapRc(await rcApi.llm.providers({}), (value) => value?.providers ?? []),
					discoverModels: async (settingsNs, request) => unwrapRc(await rcApi.llm.discoverModels({
						settingsNs,
						...(request ?? {})
					}), (value) => value?.models ?? [])
				},
				credentials: {
					describe: async (refs) => unwrapRc(await rcApi.credentials.describe({ refs }), (value) => value?.credentials ?? {}),
					set: async (ref, value) => unwrapRc(await rcApi.credentials.set({ ref, value })),
					unset: async (ref) => unwrapRc(await rcApi.credentials.unset({ ref }))
				},
				settings: {
					mutate: async (ns, ops, expectedRevision) => unwrapRc(await rcApi.settings.mutate({
						ns,
						ops,
						...expectedRevision === undefined ? {} : { expectedRevision }
					}))
				},
				models: {
					catalog: async () => unwrapRc(await rcApi.models.catalog({}))
				}
			};
			const rcSchema = {
				rehydrate: _deepseek_ai_dsh_client_schema_form.rehydrateSchema,
				validate: (node, draft) => _deepseek_ai_dsh_client_schema_form.validateDraft(node, draft),
				nodeAtPath: _deepseek_ai_dsh_client_schema_form.nodeAtPath,
				getPath: _deepseek_ai_dsh_client_schema_form.getPath,
				hasPath: _deepseek_ai_dsh_client_schema_form.hasPath,
				setPath: _deepseek_ai_dsh_client_schema_form.setPath,
				deletePath: _deepseek_ai_dsh_client_schema_form.deletePath
			};
			let rcMirrored = { view: undefined, error: null };
			const rcDescribeFace = {
				async ensure() {
					try {
						const response = await rcApi.settings.describe({});
						if (response !== null && typeof response === "object" && response.result !== undefined && response.result.ok === true) {
							rcMirrored = { view: response.result.value, error: null };
						} else {
							rcMirrored = { view: undefined, error: response?.result?.error?.message ?? "Settings describe failed" };
						}
					} catch (error) {
						rcMirrored = { view: undefined, error: error instanceof Error ? error.message : String(error) };
					}
					return rcMirrored;
				},
				getSnapshot() { return rcMirrored; }
			};
			const rcController = new _rc_models.__ModelsSettingsStore({ remote: rcRemote }, rcSchema, rcDescribeFace);
			const rcOperations = _rc_models.__createModelsOperations({ remote: rcRemote });
			const rcUseSnapshot = (0, _deepseek_ai_dsh_client_web_react.bindSnapshotSelector)(rcController.store);
			const refreshRc = () => {
				if (rcController.store.getSnapshot().status !== "idle") rcController.load();
			};
			const injected = () => ({
				controller,
				useSnapshot,
				api: connection.api,
				t,
				rcController,
				rcUseSnapshot,
				rcOperations,
				rcSchema,
				rcT
			});
			const deepSeekOnboardingInjected = () => ({
				controller,
				hooks: { models: controller.store },
				api: connection.api,
				t
			});
			const welcomeController = new WelcomeNoticeStore(connection.api, connection.isLoopback ? "host" : "memory");
			const welcomeInjected = () => ({
				controller: welcomeController,
				hooks: { welcome: welcomeController.store },
				t
			});
			ctx.effect(() => {
				const refreshModels = () => {
					refreshIfLoaded(controller);
				};
				const refreshAll = () => {
                    controller.accounts.invalidate();controller.accounts.load(true).catch(()=>{});
					refreshModels();
					refreshRc();
					refreshWelcomeIfLoaded(welcomeController);
				};
				const disposers = [
					ctx.remote.$on("settings/document-updated", (ns) => {
						refreshModels();
						refreshRc();
						if (ns === "ui-onboarding") refreshWelcomeIfLoaded(welcomeController);
					}),
					ctx.remote.$on("credentials/updated", () => {refreshModels();refreshRc();controller.accounts.invalidate();controller.accounts.load(true).catch(()=>{});}),
					ctx.remote.$on("llm/adapters-updated", () => {refreshModels();refreshRc();}),
					ctx.on("connection/reset", refreshAll)
				];
				return () => {
					for (const dispose of disposers) dispose();
				};
			}, "ui-settings-models: pushed invalidations");
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "models",children:{"settings.models.network":{kind:"single",scope:"root"}},
				order: 10,
				label: () => t("nav"),
				inject: injected
			}, ModelsSection));
            if(window.__DSH_BOOT__?.variant==="free") ctx.slots.inject("settings.section", () => ctx.slots.register({name:"settings.section",id:"free-models",order:11,label:()=>t("freeTitle"),inject:()=>({controller,t})},FreeModelsSection));
			ctx.slots.inject("settings.onboarding", () => ctx.slots.register({
				name: "settings.onboarding",
				id: "welcome-notice",
				order: -100,
				inject: welcomeInjected
			}, WelcomeNotice));
			ctx.slots.inject("settings.onboarding", () => ctx.slots.register({
				name: "settings.onboarding",
				id: "deepseek-official",
				order: 0,
				inject: deepSeekOnboardingInjected
			}, DeepSeekOnboardingDialog));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		exports.refreshIfLoaded = refreshIfLoaded;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map
