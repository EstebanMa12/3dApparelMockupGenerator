'use client'

import { useId } from 'react'

import { useMockupEditorStore } from '#/store/mockupEditorStore'

export function EditorRightInspector() {
  const placement = useMockupEditorStore((s) => s.placement)
  const setPlacement = useMockupEditorStore((s) => s.setPlacement)
  const logoObjectUrl = useMockupEditorStore((s) => s.logoObjectUrl)

  const rotDeg = (placement.rotation * 180) / Math.PI

  return (
    <aside className="thin-scrollbar flex w-[var(--obs-panel-width)] shrink-0 flex-col overflow-y-auto border-l border-[var(--obs-outline-variant)]/20 bg-[var(--obs-surface-container-low)]/90 backdrop-blur-md">
      <div className="space-y-[var(--obs-space-lg)] p-[var(--obs-space-md)]">
        <section>
          <div className="mb-[var(--obs-space-md)] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--obs-on-surface)]">
              Transform
            </h2>
          </div>
          <div className="space-y-[var(--obs-space-md)]">
            <SliderRow
              disabled={!logoObjectUrl}
              formatter={(scale) => scale.toFixed(2)}
              label="Escala"
              max={2.85}
              min={0.35}
              step={0.01}
              value={placement.scale}
              onChange={(scale) => setPlacement({ scale })}
            />
            <SliderRow
              disabled={!logoObjectUrl}
              formatter={(deg) => deg.toFixed(0)}
              label="Rotación °"
              max={85}
              min={-85}
              step={1}
              value={rotDeg}
              onChange={(deg) =>
                setPlacement({
                  rotation: (deg * Math.PI) / 180,
                })
              }
            />
          </div>
        </section>

        <section className="border-t border-[var(--obs-outline-variant)]/20 pt-[var(--obs-space-md)]">
          <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--obs-on-surface-variant)]">
            Colocación (normalizada)
          </h3>
          <dl className="grid grid-cols-2 gap-3 text-xs text-[var(--obs-on-surface-variant)]">
            <div>
              <dt className="text-[10px] uppercase tracking-wide">u</dt>
              <dd className="tabular-nums text-[var(--obs-on-surface)]">
                {placement.u.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wide">v</dt>
              <dd className="tabular-nums text-[var(--obs-on-surface)]">
                {placement.v.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wide">Escala</dt>
              <dd className="tabular-nums text-[var(--obs-on-surface)]">
                {placement.scale.toFixed(2)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wide">θ °</dt>
              <dd className="tabular-nums text-[var(--obs-on-surface)]">
                {rotDeg.toFixed(0)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="border-t border-[var(--obs-outline-variant)]/20 pt-[var(--obs-space-md)]">
          <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--obs-on-surface-variant)]">
            Material
          </h3>
          <p className="text-xs text-[var(--obs-on-surface-variant)]">
            MVP usa malla curada y mapa compuesto (`CanvasTexture`). Ajustes PBR
            avanzados: Post-MVP.
          </p>
        </section>
      </div>
    </aside>
  )
}

function SliderRow(props: {
  label: string
  min: number
  max: number
  step: number
  disabled?: boolean
  value: number
  formatter: (next: number) => string
  onChange: (next: number) => void
}) {
  const {
    disabled,
    formatter,
    label,
    max,
    min,
    step,
    value,
    onChange,
  } = props
  const fieldId = useId()
  const inputId = `${fieldId}-${label.replace(/\s+/g, '-')}`

  return (
    <label
      className="flex flex-col gap-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--obs-on-surface-variant)]"
      htmlFor={inputId}
    >
      <div className="flex items-center justify-between text-[var(--obs-on-surface)]">
        <span>{label}</span>
        <span className="tabular-nums">{formatter(value)}</span>
      </div>
      <input
        className="w-full accent-[var(--obs-primary-container)]"
        disabled={disabled}
        id={inputId}
        max={max}
        min={min}
        step={step}
        type="range"
        value={value}
        onChange={(event) => onChange(Number.parseFloat(event.target.value))}
      />
    </label>
  )
}
