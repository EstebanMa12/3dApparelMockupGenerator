# Modelo `shirt-v1.glb`

## Generación

```bash
pnpm run build:shirt-glb
```

El script [`scripts/build-shirt-v1-glb.mjs`](../scripts/build-shirt-v1-glb.mjs) exporta:

- **`GarmentBody`**: caja redondeada (cuerpo de la prenda MVP).
- **`PrintSurface`**: `PlaneGeometry` 1.08×1.32 en Z+, posición `(0, 0.06, 0.281)` respecto al grupo `MockupShirt` con rotación Y `−π/6`.

## Contrato UV (MVP)

El plano de impresión usa el **UV por defecto** de `PlaneGeometry` (U y V en [0, 1] en el cuadrado de textura). Ese cuadrado debe coincidir con el lienzo 2D cuadrado y con `drawPlacementOnSquareCanvas` (`PRINT_MARGIN` en [`src/features/rendering/composeDesignCanvas.ts`](../src/features/rendering/composeDesignCanvas.ts)).

Si sustituyes este GLB por otro:

1. Mantén una malla nombrada **`PrintSurface`** (o actualiza `SHIRT_GLB_PRINT_SURFACE_NAME` en [`ShirtPreviewCanvas.tsx`](../src/features/rendering/ShirtPreviewCanvas.tsx)).
2. Asegura que el island UV del torso imprimible tenga la **misma orientación** que el plano actual (sin volteos inesperados en V), o ajusta la composición 2D / `texture.rotation` en código.
