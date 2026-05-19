import { Link } from '@tanstack/react-router'
import { useCallback, useEffect, useRef } from 'react'

/** Imágenes públicas del mockup Stitch (3D Apparel Studio). */
const HERO_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA_CcO02R9n5NvIjg5Gf0uK6q0Ti2OypY8k6IrbFTY_xu4T1Y0HTSOYxlYyS-40kCkOb3sRnPx1IgEiNphsBoHM2Ko-qUGW2456ex9CVkvZaiO49O9tqt6qi63wGfwPfGWCeUF1ylkcVAM5sSCwLEGxSc3G3ml3b5Ev5zAw1ZtK3DTmsjlC93Hi6QVSbxbcfEwaRnTzo3m1lFVrknNoKWBDz-smNJg86y_2tCy8ert4tQBJ0A2gToOZDw5csIFZpyQ1Uk2BQ_mI5QFt'

const SHOWCASE = [
  {
    alt: 'Mockup 1',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDuAMf65x0gOoYdd9hi8WpevGezMpAiWp2cTmLKJUBHBS6WALLVhGyX2X2SxZDkLJUaD6ks4KTLbnIK3InhnH83ldb71dMeGiP7rghnQkizEXdgNBR7ijc9EfeTYdZ_DSAia6fwBd1Yr0oa5Sx3bxcyii1VV5QnPhvrGNsPt6pKp_1oTVHuPyysVoPuSNvA9AJvFttjBZN_QVPTth1Q70vPSVzYjbVDjrrL9fxkfTg0MqME74QsRWkjobCPygByRHr0A7RXMD5xWITu',
    offsetClass: '',
  },
  {
    alt: 'Mockup 2',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuANgZJuj_j7_6-NUHAzjTIMQGrEHFs7VIbuR8-2FeDv0tD4qFv4AKSF1J6FcN_hjQcvj4AD2wYgzz_sKnYWBK1vith1I10qrqIrjLOxuoMup4-m5TJvov1s-EEwhrMM_kYqPl8GO6AH1FBdQVUUOQQpG4eMbK-AeEzFkpVRMRHI7_hIAO7T5oqgrkWC5f_Z2K0Vu2R4Fyhat3DUDlLkWuo4i5BEO_ayt8vw-QPNhu220pITgxojtR3EhRxkN2r2vZSQpqiRsvtAITVa',
    offsetClass: 'md:mt-xl',
  },
  {
    alt: 'Mockup 3',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDPAtYYJYw-VQo5lfzf9CC4anxcd6B3tNlXubgLvWODTnjxCl1axFN6ByZ8-IKYuGpIwmkzmv1zg67uWu7OUIeCd0JJIM1BamkgH0kRY1gK7nXoZSwbcROhMI5SlXKttzpt0XiN00xRNu5vOgqAhvl7ELbzK6XLtFDoIVHu3aqU4oPlPS-8zJ2SUPFXCg79RQCafp2J1MbLsdMVwKjpodezipsGy-5vcu5P7y71k7JUyiXaFow6nHxTK_6PTGYlKFDQBENveFrIANy8',
    offsetClass: '',
  },
  {
    alt: 'Mockup 4',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAMoEx8KcXsKwabEllop0cot24VwYloEl_7dy3heuR4TgEjzFVyEDUss9WOUF6u7w-Nh578Kq0_wChngABzCyE77x_Al71iQP4Rn6GlmO5aTRwKGRx5JKdnW7yzhF3zbbxN5MNLS7EqGuPz3ntJipdThQdBIyyyE_kf9dthWjMWo_r_yZOLXo0PI_ytxU3MNSl7ZijvL4XYjVdwA92T1WE5Qvzico0AGdHKEA7TCzDL0c6LdBC42rLv8OwPUmQ49y1Q_mwvzEd6q6gT',
    offsetClass: 'md:mt-xl',
  },
] as const

export function LandingPage() {
  const heroImgRef = useRef<HTMLImageElement>(null)

  const onMouseMove = useCallback((e: MouseEvent) => {
    const el = heroImgRef.current
    if (!el) return
    const moveX = (e.clientX - window.innerWidth / 2) * 0.01
    const moveY = (e.clientY - window.innerHeight / 2) * 0.01
    el.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.05)`
  }, [])

  useEffect(() => {
    window.addEventListener('mousemove', onMouseMove)
    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [onMouseMove])

  return (
    <div className="min-h-dvh bg-[var(--obs-surface)] text-[var(--obs-on-surface)] selection:bg-[var(--obs-primary)]/30">
      {/* TopNavBar — estructura Stitch */}
      <nav className="fixed top-0 left-0 z-50 flex h-[var(--obs-toolbar-height)] w-full items-center justify-between border-b border-[var(--obs-outline-variant)]/30 bg-[var(--obs-surface)]/80 px-[var(--obs-space-lg)] shadow-sm backdrop-blur-xl">
        <div className="flex items-center gap-[var(--obs-space-xl)]">
          <span className="text-base font-bold tracking-tight text-[var(--obs-on-surface)] md:text-lg">
            3D Apparel Mockup
          </span>
          <div className="hidden gap-[var(--obs-space-lg)] md:flex">
            <a
              className="border-b-2 border-[var(--obs-primary)] text-sm font-medium text-[var(--obs-primary)] transition-colors duration-200 hover:text-[var(--obs-primary)]"
              href="#explore"
            >
              Explore
            </a>
            <a
              className="text-sm font-medium text-[var(--obs-on-surface-variant)] transition-colors duration-200 hover:text-[var(--obs-primary)]"
              href="#como"
            >
              Community
            </a>
            <a
              className="text-sm font-medium text-[var(--obs-on-surface-variant)] transition-colors duration-200 hover:text-[var(--obs-primary)]"
              href="#pricing"
            >
              Pricing
            </a>
          </div>
        </div>
        <div className="flex items-center gap-[var(--obs-space-md)]">
          <button
            aria-label="Cuenta (próximamente)"
            className="landing-material-icon text-[var(--obs-on-surface-variant)] transition-all hover:scale-95 hover:text-[var(--obs-primary)] active:transition-transform"
            type="button"
          >
            account_circle
          </button>
          <button
            aria-label="Ajustes (próximamente)"
            className="landing-material-icon text-[var(--obs-on-surface-variant)] transition-all hover:scale-95 hover:text-[var(--obs-primary)] active:transition-transform"
            type="button"
          >
            settings
          </button>
          <Link
            className="hidden rounded-lg bg-[var(--obs-primary-container)] px-[var(--obs-space-md)] py-1.5 text-sm font-medium text-[var(--obs-on-primary-container)] transition-all hover:opacity-90 md:block"
            to="/editor"
          >
            Editor
          </Link>
        </div>
      </nav>

      <main className="overflow-x-hidden pt-[var(--obs-toolbar-height)]">
        {/* Hero */}
        <section
          className="landing-hero-gradient landing-mesh-grid relative flex min-h-[min(921px,92dvh)] flex-col items-center justify-center px-[var(--obs-space-md)] py-[var(--obs-space-xl)] text-center"
          id="explore"
        >
          <div className="z-10 max-w-4xl">
            <h1 className="mb-[var(--obs-space-md)] bg-gradient-to-b from-[var(--obs-on-surface)] to-[var(--obs-on-surface)]/50 bg-clip-text text-4xl font-bold leading-tight tracking-tight text-transparent md:text-5xl md:leading-[1.1]">
              Visualiza tus diseños en otra dimensión
            </h1>
            <p className="mx-auto mb-[var(--obs-space-xl)] max-w-2xl text-lg text-[var(--obs-on-surface-variant)]">
              Crea mockups 3D de alta fidelidad en segundos. Sube, posiciona y
              exporta con la precisión de un entorno de renderizado profesional.
            </p>
            <div className="mb-[var(--obs-space-xl)] flex flex-col justify-center gap-[var(--obs-space-md)] sm:flex-row">
              <Link
                className="rounded-lg bg-[var(--obs-primary)] px-[var(--obs-space-xl)] py-[var(--obs-space-md)] text-sm font-medium text-[var(--obs-on-primary)] shadow-lg shadow-[var(--obs-primary)]/20 transition-all hover:scale-105 active:scale-95"
                to="/editor"
              >
                Empezar a Crear
              </Link>
              <a
                className="rounded-lg border border-[var(--obs-outline-variant)] bg-[var(--obs-surface-container-low)]/50 px-[var(--obs-space-xl)] py-[var(--obs-space-md)] text-sm font-medium text-[var(--obs-on-surface)] backdrop-blur-sm transition-all hover:border-[var(--obs-primary)]/50"
                href="#showcase"
              >
                Ver Demo
              </a>
            </div>
          </div>

          <div className="relative mt-[var(--obs-space-lg)] w-full max-w-5xl px-[var(--obs-space-md)]">
            <div className="landing-glass-panel group relative flex aspect-video items-center justify-center overflow-hidden rounded-xl shadow-2xl">
              <img
                alt="3D Mockup Preview"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                ref={heroImgRef}
                src={HERO_IMG}
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[var(--obs-surface-container-lowest)]/80 to-transparent p-[var(--obs-space-lg)]">
                <div className="flex flex-wrap gap-[var(--obs-space-md)]">
                  <span className="flex items-center gap-1 rounded-full border border-[var(--obs-primary)]/20 bg-[var(--obs-primary)]/10 px-2 py-1 text-xs font-medium text-[var(--obs-primary)]">
                    <span className="landing-material-icon text-sm">texture</span>
                    Silk Material
                  </span>
                  <span className="flex items-center gap-1 rounded-full border border-[var(--obs-primary)]/20 bg-[var(--obs-primary)]/10 px-2 py-1 text-xs font-medium text-[var(--obs-primary)]">
                    <span className="landing-material-icon text-sm">
                      lightbulb
                    </span>
                    Cinematic Lighting
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          className="mx-auto max-w-7xl px-[var(--obs-space-lg)] py-[var(--obs-space-xl)]"
          id="features"
        >
          <div className="grid grid-cols-1 gap-[var(--obs-space-lg)] md:grid-cols-3">
            <div className="landing-glass-panel group flex flex-col gap-[var(--obs-space-md)] rounded-xl p-[var(--obs-space-lg)] transition-all hover:border-[var(--obs-primary)]/30">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--obs-primary)]/10 text-[var(--obs-primary)] transition-transform group-hover:scale-110">
                <span className="landing-material-icon-filled text-3xl">bolt</span>
              </div>
              <h3 className="text-lg font-semibold leading-snug text-[var(--obs-on-surface)]">
                Render en Tiempo Real
              </h3>
              <p className="text-sm leading-relaxed text-[var(--obs-on-surface-variant)]">
                Motor de renderizado instantáneo que te permite ver cada cambio
                de textura y sombra mientras diseñas.
              </p>
            </div>
            <div className="landing-glass-panel group flex flex-col gap-[var(--obs-space-md)] rounded-xl p-[var(--obs-space-lg)] transition-all hover:border-[var(--obs-primary)]/30">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--obs-primary)]/10 text-[var(--obs-primary)] transition-transform group-hover:scale-110">
                <span className="landing-material-icon-filled text-3xl">
                  3d_rotation
                </span>
              </div>
              <h3 className="text-lg font-semibold leading-snug text-[var(--obs-on-surface)]">
                Control Total 3D
              </h3>
              <p className="text-sm leading-relaxed text-[var(--obs-on-surface-variant)]">
                Orbita la cámara alrededor de la prenda base; el posicionado del
                arte sigue el plano de impresión 2D (MVP).
              </p>
            </div>
            <div className="landing-glass-panel group flex flex-col gap-[var(--obs-space-md)] rounded-xl p-[var(--obs-space-lg)] transition-all hover:border-[var(--obs-primary)]/30">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--obs-primary)]/10 text-[var(--obs-primary)] transition-transform group-hover:scale-110">
                <span className="landing-material-icon-filled text-3xl">
                  high_quality
                </span>
              </div>
              <h3 className="text-lg font-semibold leading-snug text-[var(--obs-on-surface)]">
                Exportación de alta calidad
              </h3>
              <p className="text-sm leading-relaxed text-[var(--obs-on-surface-variant)]">
                MVP: PNG <strong>2048×2048 px</strong> por render offscreen,
                listo para catálogo y redes.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          className="bg-[var(--obs-surface-container-lowest)]/50 px-[var(--obs-space-lg)] py-[var(--obs-space-xl)]"
          id="como"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mb-[var(--obs-space-xl)] text-center">
              <h2 className="mb-2 text-3xl font-semibold text-[var(--obs-on-surface)]">
                Proceso Simplificado
              </h2>
              <p className="text-lg text-[var(--obs-on-surface-variant)]">
                De la idea al render final en tres pasos maestros.
              </p>
            </div>
            <div className="relative grid grid-cols-1 gap-[var(--obs-space-xl)] md:grid-cols-3">
              <div className="flex flex-col items-center gap-[var(--obs-space-md)] text-center">
                <div className="mb-[var(--obs-space-md)] flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--obs-primary)]/20 bg-[var(--obs-surface)] text-2xl font-semibold text-[var(--obs-primary)]">
                  1
                </div>
                <h4 className="text-lg font-semibold text-[var(--obs-on-surface)]">
                  Prenda base curada
                </h4>
                <p className="text-sm leading-relaxed text-[var(--obs-on-surface-variant)]">
                  Una malla 3D GLB incluida con zona de impresión coherente con
                  el lienzo 2D (sin subir .obj/.fbx en MVP).
                </p>
              </div>
              <div className="flex flex-col items-center gap-[var(--obs-space-md)] text-center">
                <div className="mb-[var(--obs-space-md)] flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--obs-primary)]/20 bg-[var(--obs-surface)] text-2xl font-semibold text-[var(--obs-primary)]">
                  2
                </div>
                <h4 className="text-lg font-semibold text-[var(--obs-on-surface)]">
                  Diseña tu logo
                </h4>
                <p className="text-sm leading-relaxed text-[var(--obs-on-surface-variant)]">
                  Posiciona tu PNG con transparencia con precisión sobre el área
                  imprimible y compruébalo en 3D.
                </p>
              </div>
              <div className="flex flex-col items-center gap-[var(--obs-space-md)] text-center">
                <div className="mb-[var(--obs-space-md)] flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--obs-primary)]/20 bg-[var(--obs-surface)] text-2xl font-semibold text-[var(--obs-primary)]">
                  3
                </div>
                <h4 className="text-lg font-semibold text-[var(--obs-on-surface)]">
                  Exporta el resultado
                </h4>
                <p className="text-sm leading-relaxed text-[var(--obs-on-surface-variant)]">
                  Obtén un PNG fotorrealista <strong>2048²</strong> en segundos
                  desde el mismo viewport.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Showcase Grid */}
        <section
          className="mx-auto max-w-7xl px-[var(--obs-space-lg)] py-[var(--obs-space-xl)]"
          id="showcase"
        >
          <h2 className="mb-[var(--obs-space-xl)] text-center text-3xl font-semibold text-[var(--obs-on-surface)]">
            Resultados Impecables
          </h2>
          <div className="grid grid-cols-2 gap-[var(--obs-space-md)] md:grid-cols-4">
            {SHOWCASE.map((item) => (
              <div
                className={`landing-glass-panel aspect-square overflow-hidden rounded-xl group ${item.offsetClass}`}
                key={item.src}
              >
                <img
                  alt={item.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  src={item.src}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section
          className="mx-auto mb-[var(--obs-space-xl)] max-w-5xl px-[var(--obs-space-lg)] py-[var(--obs-space-xl)]"
          id="pricing"
        >
          <div className="mb-[var(--obs-space-xl)] text-center">
            <h2 className="mb-2 text-3xl font-semibold text-[var(--obs-on-surface)]">
              Planes que crecen contigo
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-[var(--obs-space-lg)] md:grid-cols-2">
            <div className="landing-glass-panel flex flex-col items-center rounded-xl p-[var(--obs-space-xl)]">
              <span className="mb-[var(--obs-space-md)] text-xs font-medium uppercase tracking-widest text-[var(--obs-on-surface-variant)]">
                Gratis
              </span>
              <div className="mb-[var(--obs-space-lg)] flex items-baseline gap-1">
                <span className="text-4xl font-bold text-[var(--obs-on-surface)]">
                  $0
                </span>
                <span className="text-sm text-[var(--obs-on-surface-variant)]">
                  /mes
                </span>
              </div>
              <ul className="mb-[var(--obs-space-xl)] w-full space-y-[var(--obs-space-md)]">
                <PricingItem text="Editor web: logo PNG y prenda curada" />
                <PricingItem text="Exportación PNG 2048×2048 (MVP)" />
                <PricingItem text="Vista previa 3D en el navegador" />
              </ul>
              <Link
                className="w-full rounded-lg border border-[var(--obs-outline-variant)] py-[var(--obs-space-md)] text-center text-sm font-medium transition-all hover:border-[var(--obs-primary)]"
                to="/editor"
              >
                Empezar Ahora
              </Link>
            </div>
            <div className="landing-glass-panel relative flex flex-col items-center overflow-hidden rounded-xl border-[var(--obs-primary)] bg-[var(--obs-primary-container)]/5 p-[var(--obs-space-xl)]">
              <div className="absolute top-0 right-0 translate-x-8 translate-y-4 rotate-45 bg-[var(--obs-primary)] px-[var(--obs-space-md)] py-1 text-[10px] font-bold tracking-tighter text-[var(--obs-on-primary)] uppercase">
                Roadmap
              </div>
              <span className="mb-[var(--obs-space-md)] text-xs font-medium tracking-widest text-[var(--obs-primary)] uppercase">
                Pro
              </span>
              <div className="mb-[var(--obs-space-lg)] flex items-baseline gap-1">
                <span className="text-4xl font-bold text-[var(--obs-on-surface)]">
                  —
                </span>
                <span className="text-sm text-[var(--obs-on-surface-variant)]">
                  próximamente
                </span>
              </div>
              <ul className="mb-[var(--obs-space-xl)] w-full space-y-[var(--obs-space-md)] text-[var(--obs-on-surface)]">
                <PricingItem filled text="Más prendas y materiales" />
                <PricingItem filled text="Resoluciones y formatos extra" />
                <PricingItem filled text="Soporte y cuenta en la nube" />
              </ul>
              <button
                className="w-full cursor-not-allowed rounded-lg bg-[var(--obs-outline-variant)]/40 py-[var(--obs-space-md)] text-sm font-medium text-[var(--obs-on-surface-variant)] opacity-80"
                disabled
                type="button"
              >
                Próximamente
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex w-full flex-col items-center justify-between gap-[var(--obs-space-lg)] border-t border-[var(--obs-outline-variant)]/10 bg-[var(--obs-surface-container-lowest)] px-[var(--obs-space-lg)] py-[var(--obs-space-xl)] md:flex-row md:items-start">
        <div className="flex flex-col items-center gap-2 md:items-start">
          <span className="text-xl font-semibold text-[var(--obs-primary)]">
            3D Apparel Mockup Generator
          </span>
          <p className="text-sm text-[var(--obs-on-surface-variant)]">
            Herramienta MVP en el navegador. Stitch: 3D Apparel Studio (Google) —
            referencia visual.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-[var(--obs-space-lg)] md:justify-end">
          <a
            className="text-sm text-[var(--obs-on-surface-variant)] transition-colors hover:text-[var(--obs-on-surface)]"
            href="#"
          >
            Privacidad
          </a>
          <a
            className="text-sm text-[var(--obs-on-surface-variant)] transition-colors hover:text-[var(--obs-on-surface)]"
            href="#"
          >
            Términos
          </a>
          <a
            className="text-sm text-[var(--obs-on-surface-variant)] transition-colors hover:text-[var(--obs-on-surface)]"
            href="#"
          >
            Documentación
          </a>
          <Link
            className="text-sm text-[var(--obs-on-surface-variant)] transition-colors hover:text-[var(--obs-on-surface)]"
            to="/editor"
          >
            Editor
          </Link>
        </div>
      </footer>
    </div>
  )
}

function PricingItem(props: { text: string; filled?: boolean }) {
  const { filled, text } = props
  const iconClass = filled
    ? 'landing-material-icon-filled text-lg text-[var(--obs-primary)]'
    : 'landing-material-icon text-lg text-[var(--obs-primary)]'

  return (
    <li className="flex items-center gap-2 text-sm text-[var(--obs-on-surface-variant)]">
      <span className={iconClass}>check_circle</span>
      <span className={filled ? 'text-[var(--obs-on-surface)]' : undefined}>
        {text}
      </span>
    </li>
  )
}
