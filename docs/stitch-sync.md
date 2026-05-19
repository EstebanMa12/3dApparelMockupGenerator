# Sincronización con Google Stitch (3D Apparel Studio)

Este repo toma **tokens de color, layout y copy de marketing** del proyecto Stitch **3D Apparel Studio**. La **lógica 3D, el pipeline `CanvasTexture` y el PRD** son la fuente de verdad en código.

## Identificadores Stitch

| Recurso | ID / valor |
|--------|------------|
| Proyecto | `projects/15320877177061715520` |
| Pantalla Landing (referencia) | `projects/15320877177061715520/screens/e439720df53740b0b7e9a050ff205717` |
| Pantalla Editor (referencia) | `projects/15320877177061715520/screens/c7c60c4d7d6d4fdfb2f112458cca091b` |
| Design system | Obsidian Creative Suite (tema oscuro, Inter, primario `#7c3aed`) |

## MCP

- Endpoint HTTP: `https://stitch.googleapis.com/mcp`
- Cabecera: `X-Goog-Api-Key: <clave>`
- Herramientas útiles:
  - `list_projects` — proyectos accesibles
  - `list_screens` — `projectId: "15320877177061715520"` (numérico)
  - `get_screen` — `name: "projects/.../screens/<id>"` — incluye `htmlCode.downloadUrl` (HTML de referencia)
  - `get_project` — metadatos y `designTheme`

En Cursor, el servidor MCP puede configurarse por URL (como en `.cursor/mcp.json`) o vía proxy OAuth con `@_davideast/stitch-mcp`.

## Reglas de adaptación (Stitch → PRD)

1. **No pegar HTML Stitch en producción**: el HTML usa convenciones propias y promete features fuera del MVP (multi-formato, 4K, subida de prendas 3D, etc.).
2. **Marca**: en app pública usamos **3D Apparel Mockup Generator**, no “Aura3D”.
3. **Límites MVP**: solo PNG; export **2048×2048**; una prenda GLB curada; tabs “Assets / Layers / Scenes” deshabilitados hasta Post-MVP.
4. **Tokens UI**: variables `--obs-*` en [`src/styles.css`](../src/styles.css); layout editor: `src/features/editor/*`.
5. **Landing `/`**: misma **estructura visual** que el mockup Stitch (nav fija, hero con malla + imagen, tres tarjetas *glass*, tres pasos, cuadrícula *showcase*, pricing dos columnas, footer). Utilidades `.landing-glass-panel`, `.landing-hero-gradient`, `.landing-mesh-grid`. Imágenes: mismas URLs públicas del HTML Stitch. Textos de pasos/pricing alineados al MVP (sin 4K ni subida de `.obj`); tarjeta Pro como **Roadmap** en lugar de oferta ficticia.

## Modelo 3D local

- Archivo: [`public/models/shirt-v1.glb`](../public/models/shirt-v1.glb)
- Regenerar: `pnpm run build:shirt-glb` (ver [`public/models/README.md`](../public/models/README.md))
