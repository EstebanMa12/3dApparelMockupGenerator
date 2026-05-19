import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { create } from "zustand";
import * as THREE from "three";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
//#region src/features/rendering/composeDesignCanvas.ts
/** Matches PRD Annex §17.1 `PRINT_MARGIN`. */
var PRINT_MARGIN = .02;
var BASE_SCALE_INNER_FRAC = .42;
/** Draw centered logo onto a square `[0,s]²` respecting normalized printable inset. */
function drawPlacementOnSquareCanvas(args) {
	const { canvas, ctx, placement, logo, showPrintMarginGuide = false } = args;
	const s = canvas.width;
	ctx.clearRect(0, 0, s, s);
	const inner = Math.max(0, (1 - 2 * PRINT_MARGIN) * s);
	const ox = PRINT_MARGIN * s;
	const oy = PRINT_MARGIN * s;
	if (showPrintMarginGuide) {
		ctx.save();
		ctx.strokeStyle = "rgba(148,163,184,0.55)";
		ctx.setLineDash([6, 4]);
		ctx.lineWidth = Math.max(1, s / 512);
		ctx.strokeRect(ox + ctx.lineWidth, oy + ctx.lineWidth, inner - 2 * ctx.lineWidth, inner - 2 * ctx.lineWidth);
		ctx.restore();
	}
	if (!logo || logo.naturalWidth === 0) return;
	const lw = logo.naturalWidth;
	const lh = logo.naturalHeight;
	const cx = ox + placement.u * inner;
	const cy = oy + placement.v * inner;
	/** Width along local X inside inner square before rotation. */
	const drawW = inner * BASE_SCALE_INNER_FRAC * placement.scale;
	const drawH = drawW * (lh / lw);
	ctx.save();
	ctx.translate(cx, cy);
	ctx.rotate(placement.rotation);
	ctx.drawImage(logo, -drawW / 2, -drawH / 2, drawW, drawH);
	ctx.restore();
}
//#endregion
//#region src/features/export/captureSquareScenePNG.ts
/** PRD Annex §17.3 */
var EXPORT_SIZE = 2048;
async function canvasBlobFromRGBA(flippedTopDownRgbA, width, height) {
	const clamped = new Uint8ClampedArray(flippedTopDownRgbA);
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas 2D no disponible");
	ctx.putImageData(new ImageData(clamped, width, height), 0, 0);
	return await new Promise((resolve, reject) => {
		canvas.toBlob((b) => {
			if (b) resolve(b);
			else reject(/* @__PURE__ */ new Error("Fallo codificando PNG"));
		}, "image/png", 1);
	});
}
function flipRowsWebGL(width, height, src) {
	const row = width * 4;
	const out = new Uint8Array(height * row);
	for (let y = 0; y < height; y++) {
		const srcOff = y * row;
		const dstOff = (height - 1 - y) * row;
		out.set(src.subarray(srcOff, srcOff + row), dstOff);
	}
	return out;
}
/** Renders scene into a disposable square target and downloads pixels as PNG. Caller must repaint texture at desired resolutions before calling. */
async function captureSquareScenePNG(args) {
	const { gl, scene, camera } = args;
	const exportSize = args.exportSize;
	const bakTarget = gl.getRenderTarget();
	const bakViewport = new THREE.Vector4();
	gl.getViewport(bakViewport);
	const prevAspect = camera.aspect;
	camera.aspect = 1;
	camera.updateProjectionMatrix();
	const rt = new THREE.WebGLRenderTarget(exportSize, exportSize, {
		depthBuffer: true,
		stencilBuffer: false,
		generateMipmaps: false,
		minFilter: THREE.LinearFilter,
		magFilter: THREE.LinearFilter,
		format: THREE.RGBAFormat,
		colorSpace: THREE.SRGBColorSpace,
		type: THREE.UnsignedByteType
	});
	try {
		gl.setRenderTarget(rt);
		gl.setViewport(0, 0, exportSize, exportSize);
		gl.clear(true, true, true);
		gl.render(scene, camera);
		const w = rt.width;
		const h = rt.height;
		const buffer = new Uint8Array(w * h * 4);
		gl.readRenderTargetPixels(rt, 0, 0, w, h, buffer);
		return await canvasBlobFromRGBA(flipRowsWebGL(w, h, buffer), w, h);
	} finally {
		rt.dispose();
		gl.setRenderTarget(bakTarget);
		camera.aspect = prevAspect;
		camera.updateProjectionMatrix();
		gl.setViewport(bakViewport.x, bakViewport.y, bakViewport.z, bakViewport.w);
	}
}
//#endregion
//#region src/features/rendering/runtimeTypes.ts
var PREVIEW_TEXTURE_SIZE = 1024;
//#endregion
//#region src/store/mockupEditorStore.ts
var defaultPlacement = () => ({
	u: .5,
	v: .5,
	scale: 1,
	rotation: 0
});
var useMockupEditorStore = create((set, get) => ({
	logoObjectUrl: null,
	logoFileName: null,
	logoReadyTick: 0,
	placement: defaultPlacement(),
	runtime: null,
	exportBusy: false,
	setLogoFromFile: (file) => {
		const prevUrl = get().logoObjectUrl;
		if (!file.type.includes("png")) throw new Error("Solo PNG en el MVP.");
		if (file.size > 10 * 1024 * 1024) throw new Error("El archivo supera el límite de 10 MB.");
		const nextUrl = URL.createObjectURL(file);
		if (prevUrl) URL.revokeObjectURL(prevUrl);
		set({
			logoObjectUrl: nextUrl,
			logoFileName: file.name,
			logoReadyTick: 0
		});
	},
	clearLogo: () => {
		const prevUrl = get().logoObjectUrl;
		if (prevUrl) URL.revokeObjectURL(prevUrl);
		set({
			logoObjectUrl: null,
			logoFileName: null,
			placement: defaultPlacement(),
			logoReadyTick: 0
		});
	},
	setPlacement: (patch) => set((s) => {
		return { placement: {
			...s.placement,
			...patch
		} };
	}),
	bumpLogoReady: () => set((s) => ({ logoReadyTick: s.logoReadyTick + 1 })),
	registerRuntime: (api) => set({ runtime: api }),
	setExportBusy: (busy) => set({ exportBusy: busy }),
	exportPNG: async () => {
		const { runtime } = get();
		if (!runtime) throw new Error("Motor 3D aún no listo.");
		set({ exportBusy: true });
		try {
			runtime.composeAtSize(EXPORT_SIZE);
			runtime.invalidatePreview();
			await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
				r();
			})));
			const blob = await runtime.capturePNG(EXPORT_SIZE);
			runtime.composeAtSize(PREVIEW_TEXTURE_SIZE);
			runtime.invalidatePreview();
			return blob;
		} finally {
			set({ exportBusy: false });
		}
	}
}));
//#endregion
//#region src/features/editor/PlacementSurface.tsx
var HANDLE_INSET = .035;
function clamp01(value) {
	return Math.min(1, Math.max(0, value));
}
function pointerToUv(clientX, clientY, canvas) {
	const rect = canvas.getBoundingClientRect();
	const side = Math.min(rect.width, rect.height);
	const offsetX = (rect.width - side) / 2;
	const offsetY = (rect.height - side) / 2;
	const x = clientX - rect.left - offsetX;
	const y = clientY - rect.top - offsetY;
	const nx = clamp01(x / side);
	const ny = clamp01(y / side);
	const innerFrac = Math.max(1e-6, 1 - 2 * PRINT_MARGIN - 2 * HANDLE_INSET);
	const uNumerator = nx - PRINT_MARGIN - HANDLE_INSET;
	const vNumerator = ny - PRINT_MARGIN - HANDLE_INSET;
	return {
		u: clamp01(uNumerator / innerFrac),
		v: clamp01(vNumerator / innerFrac)
	};
}
var BACKING_PX = 512;
/** Mini 2D print-plane editor mirrored to Annex §17 rules used by CanvasTexture. */
function PlacementSurface(props) {
	const { logo } = props;
	const canvasRef = useRef(null);
	const dragging = useRef(false);
	const placement = useMockupEditorStore((s) => s.placement);
	const setPlacement = useMockupEditorStore((s) => s.setPlacement);
	const redrawHud = useCallback(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		canvas.width = BACKING_PX;
		canvas.height = BACKING_PX;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const livePlacement = useMockupEditorStore.getState().placement;
		ctx.fillStyle = "#09090f";
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		drawPlacementOnSquareCanvas({
			canvas,
			ctx,
			placement: livePlacement,
			logo,
			showPrintMarginGuide: true
		});
	}, [logo]);
	useEffect(() => {
		redrawHud();
		return useMockupEditorStore.subscribe((next, prev) => {
			if (prev && next.placement === prev.placement && next.logoObjectUrl === prev.logoObjectUrl && next.logoReadyTick === prev.logoReadyTick) return;
			redrawHud();
		});
	}, [redrawHud]);
	function applyCanvasPointer(ev) {
		const target = canvasRef.current;
		if (!target || !dragging.current) return;
		const { u, v } = pointerToUv(ev.clientX, ev.clientY, target);
		setPlacement({
			u,
			v
		});
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
				className: "text-sm font-medium text-neutral-100",
				children: "Lienzo de colocación 2D"
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-1 text-xs text-neutral-500",
				children: "Arrastra dentro del margen discontinuo para situar el centro del logo en el área imprimible lógica."
			})] }),
			/* @__PURE__ */ jsx("canvas", {
				ref: canvasRef,
				className: "aspect-square w-full max-w-[360px] cursor-grab rounded-md border border-neutral-700 bg-neutral-950 touch-none active:cursor-grabbing",
				onPointerDown: (ev) => {
					ev.currentTarget.setPointerCapture(ev.pointerId);
					dragging.current = true;
					const target = canvasRef.current;
					if (!target) return;
					const { u, v } = pointerToUv(ev.clientX, ev.clientY, target);
					setPlacement({
						u,
						v
					});
					redrawHud();
				},
				onPointerMove: (ev) => {
					applyCanvasPointer(ev);
				},
				onPointerUp: (ev) => {
					dragging.current = false;
					ev.currentTarget.releasePointerCapture(ev.pointerId);
					redrawHud();
				},
				onPointerCancel: (ev) => {
					dragging.current = false;
					ev.currentTarget.releasePointerCapture(ev.pointerId);
					redrawHud();
				}
			}),
			/* @__PURE__ */ jsxs("dl", {
				className: "grid grid-cols-2 gap-2 text-[11px] text-neutral-500",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
					className: "font-semibold uppercase tracking-wide text-neutral-400",
					children: "u / v centr."
				}), /* @__PURE__ */ jsxs("dd", { children: [
					placement.u.toFixed(2),
					" · ",
					placement.v.toFixed(2)
				] })] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
					className: "font-semibold uppercase tracking-wide text-neutral-400",
					children: "Escalado / θ"
				}), /* @__PURE__ */ jsxs("dd", { children: [
					placement.scale.toFixed(2),
					" ·",
					" ",
					(placement.rotation * (180 / Math.PI)).toFixed(0),
					"°"
				] })] })]
			})
		]
	});
}
//#endregion
//#region src/features/rendering/ShirtPreviewCanvas.tsx
function ShirtMeshes({ texture }) {
	return /* @__PURE__ */ jsxs("group", {
		rotation: [
			0,
			-Math.PI / 6,
			0
		],
		children: [/* @__PURE__ */ jsx(RoundedBox, {
			args: [
				1.65,
				2.05,
				.55
			],
			radius: .07,
			smoothness: 4,
			children: /* @__PURE__ */ jsx("meshStandardMaterial", {
				color: "#374151",
				roughness: .78,
				metalness: .05
			})
		}), /* @__PURE__ */ jsxs("mesh", {
			castShadow: false,
			position: [
				0,
				.06,
				.281
			],
			children: [/* @__PURE__ */ jsx("planeGeometry", { args: [1.08, 1.32] }), /* @__PURE__ */ jsx("meshStandardMaterial", {
				roughness: .45,
				metalness: .02,
				map: texture,
				polygonOffset: true,
				polygonOffsetFactor: -1,
				polygonOffsetUnits: 1,
				depthWrite: true
			})]
		})]
	});
}
function RuntimeBinding(props) {
	const { compositeCanvas, texture, logoRef } = props;
	const invalidate = useThree((s) => s.invalidate);
	const gl = useThree((s) => s.gl);
	const scene = useThree((s) => s.scene);
	const camera = useThree((s) => s.camera);
	const registerRuntime = useMockupEditorStore((s) => s.registerRuntime);
	const rafRedraw = useRef(0);
	const redrawCompositeRef = useRef(() => {});
	redrawCompositeRef.current = useCallback((px) => {
		const ctx = compositeCanvas.getContext("2d");
		if (!ctx) return;
		compositeCanvas.width = px;
		compositeCanvas.height = px;
		drawPlacementOnSquareCanvas({
			canvas: compositeCanvas,
			ctx,
			placement: useMockupEditorStore.getState().placement,
			logo: logoRef.current,
			showPrintMarginGuide: false
		});
		texture.needsUpdate = true;
	}, [
		compositeCanvas,
		texture,
		logoRef
	]);
	const schedulePreviewRedraw = useCallback(() => {
		cancelAnimationFrame(rafRedraw.current);
		rafRedraw.current = requestAnimationFrame(() => {
			redrawCompositeRef.current(PREVIEW_TEXTURE_SIZE);
			invalidate();
		});
	}, [invalidate]);
	useEffect(() => {
		schedulePreviewRedraw();
		const unsub = useMockupEditorStore.subscribe((next, prev) => {
			if (!prev) return;
			if (prev.placement === next.placement && prev.logoObjectUrl === next.logoObjectUrl && prev.logoReadyTick === next.logoReadyTick) return;
			schedulePreviewRedraw();
		});
		return () => {
			unsub();
			cancelAnimationFrame(rafRedraw.current);
		};
	}, [schedulePreviewRedraw]);
	useEffect(() => {
		gl.outputColorSpace = THREE.SRGBColorSpace;
		gl.toneMapping = THREE.NoToneMapping;
	}, [gl]);
	useEffect(() => {
		registerRuntime({
			composeAtSize: (px) => {
				redrawCompositeRef.current(px);
			},
			invalidatePreview: () => {
				invalidate();
			},
			capturePNG: async (sz) => captureSquareScenePNG({
				gl,
				scene,
				camera,
				exportSize: sz
			})
		});
		return () => registerRuntime(null);
	}, [
		camera,
		gl,
		invalidate,
		registerRuntime,
		scene
	]);
	return null;
}
function ShirtPreviewCanvas(props) {
	const { logoRef } = props;
	const compositeCanvas = useMemo(() => {
		const canvas = document.createElement("canvas");
		canvas.width = PREVIEW_TEXTURE_SIZE;
		canvas.height = PREVIEW_TEXTURE_SIZE;
		return canvas;
	}, []);
	const texture = useMemo(() => {
		const tex = new THREE.CanvasTexture(compositeCanvas);
		tex.colorSpace = THREE.SRGBColorSpace;
		tex.anisotropy = 4;
		tex.minFilter = THREE.LinearMipmapLinearFilter;
		tex.magFilter = THREE.LinearFilter;
		tex.generateMipmaps = true;
		tex.needsUpdate = true;
		return tex;
	}, [compositeCanvas]);
	useEffect(() => {
		return () => {
			texture.dispose();
		};
	}, [texture]);
	return /* @__PURE__ */ jsxs("div", {
		className: "h-full min-h-[340px] w-full overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950 md:min-h-[420px]",
		children: [/* @__PURE__ */ jsxs(Canvas, {
			className: "h-full min-h-[320px] w-full",
			camera: {
				position: [
					.15,
					.25,
					3.95
				],
				fov: 40,
				near: .08,
				far: 100
			},
			shadows: false,
			gl: {
				preserveDrawingBuffer: false,
				antialias: true,
				alpha: false
			},
			children: [
				/* @__PURE__ */ jsx("color", {
					attach: "background",
					args: [new THREE.Color("#09090b")]
				}),
				/* @__PURE__ */ jsx("ambientLight", { intensity: .55 }),
				/* @__PURE__ */ jsx("directionalLight", {
					position: [
						3.5,
						5.8,
						3.9
					],
					intensity: 1.05
				}),
				/* @__PURE__ */ jsx(RuntimeBinding, {
					compositeCanvas,
					texture,
					logoRef
				}),
				/* @__PURE__ */ jsx(ShirtMeshes, { texture }),
				/* @__PURE__ */ jsx(OrbitPivot, {})
			]
		}), /* @__PURE__ */ jsx("p", {
			className: "sr-only",
			children: `Márgenes imprimibles (normalizado): ${PRINT_MARGIN}`
		})]
	});
}
function OrbitPivot() {
	const invalidate = useThree((s) => s.invalidate);
	return /* @__PURE__ */ jsx(OrbitControls, {
		makeDefault: true,
		enablePan: false,
		minPolarAngle: .35,
		maxPolarAngle: Math.PI / 1.92,
		minDistance: 2.05,
		maxDistance: 8,
		onChange: () => invalidate()
	});
}
//#endregion
//#region src/features/upload/LogoImageResolver.tsx
/**
* Rasterizes/decodes PNG object URLs down to DOM `HTMLImageElement`.
* Applies PRD Annex §17.2 decode cap (~4098 px longest side scaled down).
*/
async function constrainLogoImageSize(source) {
	const maxSide = 4096;
	const w = source.naturalWidth;
	const h = source.naturalHeight;
	if (Math.max(w, h) <= maxSide) return source;
	const scale = maxSide / Math.max(w, h);
	const dw = Math.max(1, Math.floor(w * scale));
	const dh = Math.max(1, Math.floor(h * scale));
	const canvas = document.createElement("canvas");
	canvas.width = dw;
	canvas.height = dh;
	const ctx = canvas.getContext("2d");
	if (!ctx) return source;
	ctx.drawImage(source, 0, 0, dw, dh);
	const blob = await new Promise((r) => canvas.toBlob((b) => r(b), "image/png"));
	if (!blob) return source;
	return await blobToImage(blob);
}
function blobToImage(blob) {
	const url = URL.createObjectURL(blob);
	const img = new Image();
	return new Promise((resolve, reject) => {
		img.onload = () => {
			URL.revokeObjectURL(url);
			resolve(img);
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(/* @__PURE__ */ new Error("No se pudo decodificar el logo"));
		};
		img.src = url;
	});
}
function LogoImageResolver(props) {
	const { objectUrl, onReady } = props;
	useEffect(() => {
		let cancelled = false;
		async function decode() {
			if (!objectUrl) {
				onReady(null);
				return;
			}
			const preload = new Image();
			preload.crossOrigin = "anonymous";
			try {
				await new Promise((resolve, reject) => {
					preload.onload = () => resolve();
					preload.onerror = () => reject(/* @__PURE__ */ new Error("PNG inválido o dañado"));
					preload.src = objectUrl;
				});
			} catch {
				if (!cancelled) onReady(null);
				return;
			}
			try {
				const normalized = await constrainLogoImageSize(preload);
				if (!cancelled) onReady(normalized);
			} catch {
				if (!cancelled) onReady(null);
			}
		}
		decode();
		return () => {
			cancelled = true;
		};
	}, [objectUrl, onReady]);
	return null;
}
//#endregion
//#region src/features/editor/MockupEditorPage.tsx
function MockupEditorPage() {
	const scope = useId();
	const fileInputRef = useRef(null);
	const inputId = `${scope}-png`;
	const logoObjectUrl = useMockupEditorStore((s) => s.logoObjectUrl);
	const logoFileName = useMockupEditorStore((s) => s.logoFileName);
	const clearLogo = useMockupEditorStore((s) => s.clearLogo);
	const placement = useMockupEditorStore((s) => s.placement);
	const setPlacement = useMockupEditorStore((s) => s.setPlacement);
	const exportPNG = useMockupEditorStore((s) => s.exportPNG);
	const exportBusy = useMockupEditorStore((s) => s.exportBusy);
	const setLogoFromFile = useMockupEditorStore((s) => s.setLogoFromFile);
	const bumpLogoReady = useMockupEditorStore((s) => s.bumpLogoReady);
	const graphicRef = useRef(null);
	const [decodedGraphic, setDecodedGraphic] = useState(null);
	const handleDecodedGraphic = useCallback((img) => {
		graphicRef.current = img;
		setDecodedGraphic(img);
		if (img) bumpLogoReady();
	}, [bumpLogoReady]);
	const onLogoInputChange = (list) => {
		const file = list?.[0];
		if (!file) return;
		try {
			setLogoFromFile(file);
		} catch (err) {
			window.alert(err instanceof Error ? err.message : "Archivo rechazado");
		}
		const inputEl = fileInputRef.current;
		if (inputEl) inputEl.value = "";
	};
	const onExport = async () => {
		try {
			const blob = await exportPNG();
			const link = URL.createObjectURL(blob);
			const anchor = document.createElement("a");
			anchor.href = link;
			anchor.download = "mockup-2048.png";
			document.body.appendChild(anchor);
			anchor.click();
			anchor.remove();
			URL.revokeObjectURL(link);
		} catch (err) {
			window.alert(err instanceof Error ? err.message : "Fallo durante export PNG");
		}
	};
	const decodeLabel = !logoObjectUrl ? "sin archivo" : decodedGraphic ? "listo" : "decodificando…";
	return /* @__PURE__ */ jsxs("main", {
		className: "mx-auto flex min-h-dvh max-w-[1280px] flex-col gap-8 px-4 py-10 text-neutral-100",
		children: [
			/* @__PURE__ */ jsx(LogoImageResolver, {
				objectUrl: logoObjectUrl,
				onReady: handleDecodedGraphic
			}),
			/* @__PURE__ */ jsxs("header", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ jsx("p", {
						className: "text-xs uppercase tracking-[0.2em] text-neutral-400",
						children: "MVP técnico"
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-semibold",
						children: "Generador mockup apparel (v1)"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "max-w-[700px] text-sm text-neutral-400",
						children: "Lienzos 2D → `CanvasTexture` → malla provisional (RoundedBox). Sustituir por GLB UV-curado según Annex PRD cuando el asset exista en `/public/models`."
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid flex-1 gap-10 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]",
				children: [/* @__PURE__ */ jsxs("section", {
					className: "space-y-8 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 shadow-xl shadow-neutral-950/40 backdrop-blur",
					children: [
						/* @__PURE__ */ jsx(LogoControls, {
							clearLogo,
							fileInputRef,
							inputId,
							logoFileName,
							onChange: onLogoInputChange
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "text-sm font-medium text-neutral-100",
									children: "Escalado y rotación"
								}),
								/* @__PURE__ */ jsx(SliderRow, {
									disabled: !logoObjectUrl,
									formatter: (scale) => scale.toFixed(2),
									label: "Escala",
									max: 2.85,
									min: .35,
									value: placement.scale,
									step: .01,
									onChange: (scale) => setPlacement({ scale })
								}),
								/* @__PURE__ */ jsx(SliderRow, {
									disabled: !logoObjectUrl,
									formatter: (deg) => deg.toFixed(0),
									label: "Rotación °",
									max: 85,
									min: -85,
									value: placement.rotation * 180 / Math.PI,
									step: 1,
									onChange: (deg) => setPlacement({ rotation: deg * Math.PI / 180 })
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsx(PlacementSurface, { logo: decodedGraphic }), /* @__PURE__ */ jsxs("p", {
								className: "text-[11px] text-neutral-500",
								children: ["Raster decodificado: ", decodeLabel]
							})]
						})
					]
				}), /* @__PURE__ */ jsxs("section", {
					className: "flex flex-col gap-4",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
								className: "text-sm font-medium text-neutral-100",
								children: "Escena preview"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs text-neutral-500",
								children: "Órbita liviana • sin shadow maps MVP."
							})] }), /* @__PURE__ */ jsx("button", {
								className: "rounded-md border border-neutral-600 px-3 py-1.5 text-sm text-neutral-50 transition hover:border-white disabled:pointer-events-none disabled:border-neutral-800 disabled:text-neutral-600",
								disabled: exportBusy,
								type: "button",
								onClick: onExport,
								children: exportBusy ? "Exportando…" : "PNG 2048²"
							})]
						}),
						/* @__PURE__ */ jsx(ShirtPreviewCanvas, { logoRef: graphicRef }),
						/* @__PURE__ */ jsx("p", {
							className: "text-xs text-neutral-500",
							children: "Snapshot offscreen mediante `captureSquareScenePNG` después de recomponer textura alta resolución."
						})
					]
				})]
			})
		]
	});
}
function LogoControls(props) {
	const { clearLogo, fileInputRef, inputId, logoFileName, onChange } = props;
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-sm font-semibold text-neutral-100",
				children: "Logo (PNG MVP)"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-xs text-neutral-500",
				children: "Tamaño máximo 10\xA0MB. Alpha permitido."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap gap-3 text-sm",
				children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: inputId,
					className: "inline-flex cursor-pointer items-center rounded-md bg-white px-3 py-1.5 font-semibold text-neutral-900 hover:bg-neutral-100",
					children: ["Elegir PNG", /* @__PURE__ */ jsx("input", {
						id: inputId,
						ref: fileInputRef,
						"aria-label": "Cargador de logo PNG",
						className: "sr-only",
						tabIndex: -1,
						accept: "image/png",
						type: "file",
						onChange: (event) => onChange(event.target.files)
					})]
				}), logoFileName ? /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "rounded-md border border-red-500/40 px-3 py-1.5 text-red-100 hover:border-red-300",
					onClick: clearLogo,
					children: "Quitar archivo"
				}) : null]
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "text-[11px] text-neutral-500",
				children: [
					"Seleccionado:",
					" ",
					/* @__PURE__ */ jsx("span", {
						className: "truncate text-neutral-200",
						children: logoFileName ?? "—"
					})
				]
			})
		]
	});
}
function SliderRow(props) {
	const { disabled, formatter, label, max, min, step, value, onChange } = props;
	const inputId = `${useId()}-${label.replace(/\s+/g, "-")}`;
	return /* @__PURE__ */ jsxs("label", {
		htmlFor: inputId,
		className: "flex flex-col gap-2 text-[11px] uppercase tracking-[0.18em] text-neutral-500",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-between text-neutral-300",
			children: [/* @__PURE__ */ jsx("span", { children: label }), /* @__PURE__ */ jsx("span", {
				className: "tabular-nums",
				children: formatter(value)
			})]
		}), /* @__PURE__ */ jsx("input", {
			disabled,
			id: inputId,
			max,
			min,
			step,
			type: "range",
			value,
			className: "w-full accent-white",
			onChange: (event) => onChange(Number.parseFloat(event.target.value))
		})]
	});
}
//#endregion
//#region src/routes/index.tsx?tsr-split=component
function RouteComponent() {
	return /* @__PURE__ */ jsx(MockupEditorPage, {});
}
//#endregion
export { RouteComponent as component };
