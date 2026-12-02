# Hero de la home (/es y /en)

Documentación del hero actual: el flujo de decisiones en canvas 2D, cómo se controla, y cómo se despliega.

## Qué se ve

- **Pantalla completa:** `100svh`, mínimo `640px`, fondo `#020C17`.
- **Flujo:** a la izquierda, líneas dispersas y ondulantes (el caos). Pasan por un filtro (una columna de marcas) y salen alineadas en carriles a la derecha. Los puntos son las decisiones: en el caos cada línea va a su velocidad; después del filtro todas avanzan igual.
- **Texto:** encima del canvas. H1 con `clamp(44px, 6vw, 84px)`, peso 300. La segunda línea va en `#7FA3BC`. El copy viene de `messages/*.json` (`home.hero`).
- **Scrim:** degradado sobre el canvas para que el texto se lea. Escritorio: `#020C17` al 85 % en el borde izquierdo, transparente al 50 % del ancho. Móvil: arriba, donde está el texto.
- **Móvil (<768 px):** el flujo gira en vertical. El filtro queda en 68 % del alto y los carriles bajan hasta el borde inferior.
- **Entrada:** las líneas se dibujan en 1,2 s; luego empiezan los puntos. El texto hace fade-up de 400 ms, con 150 ms entre la etiqueta, el H1 y los botones.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `components/hero/flowEngine.ts` | Lógica y dibujo: geometría, tres planos de profundidad, puntos, marcas del filtro, gradientes. Sin React ni DOM. |
| `components/hero/HeroFlow.tsx` | Canvas y ciclo de vida: DPR, pausa, calidad adaptativa, movimiento reducido. |
| `components/sections/Hero.tsx` | Layout, scrim, texto, botones y capacidades. |
| `components/shared/motion/abra.css` | Estilos `.abra-hero-title`, `.abra-hero-muted` y la animación `.abra-rise`. |

## Parámetros que conviene conocer

Están en `flowEngine.ts`:

- `CROSS_SECONDS = 9`: tiempo que tarda un punto en cruzar la pantalla después del filtro.
- `INTRO_SECONDS = 1.2`: duración del trazado inicial de las líneas.
- `MARK_FADE = 0.6`: cuánto dura encendida cada marca del filtro.
- Cantidad de líneas: escritorio `clamp(60, W/12, 150)`; móvil `clamp(36, W/9, 60)`.
- Filtro: 60 % del ancho en escritorio, 68 % del alto en móvil.

En `HeroFlow.tsx`:

- `MAX_DPR = 2`: tope de densidad de píxeles.
- Calidad adaptativa: si el frame promedia más de 20 ms durante 60 frames, baja las líneas al 70 %. Como máximo dos veces.
- Debounce de `ResizeObserver`: 150 ms.

## Comportamiento

- **Pausa:** se detiene cuando el hero sale de pantalla (`IntersectionObserver`) y cuando la pestaña está oculta (`visibilitychange`).
- **Movimiento reducido:** `prefers-reduced-motion: reduce` dibuja un solo cuadro estático, sin `requestAnimationFrame`. Algunas marcas del filtro quedan encendidas para que se lea el mensaje.
- **Sin CLS:** la altura del hero es fija desde el primer render.
- **Sin interacción:** no reacciona al puntero ni al scroll.
- **Accesibilidad:** el canvas es `aria-hidden`. El mensaje está en el texto.

## Qué se quitó

El anillo 3D (React Three Fiber) se eliminó. Las dependencias `three`, `@react-three/fiber`, `@react-three/postprocessing` y `postprocessing` ya no están en `package.json`.

## Pendiente

- Revisar en móvil (390×844).
- Medir FPS con CPU 4x y Lighthouse antes y después.
- Confirmar el movimiento reducido en un navegador con esa preferencia activa.

## Despliegue de producción

Cada merge a `main` dispara un build en Vercel. En este proyecto, un build de producción puede terminar en `Ready` y servir un commit viejo. Pasó con el PR 18: Vercel clonó `75fc43d` en vez de `3974419`, y el dominio siguió mostrando el hero 3D.

Antes de dar un despliegue por bueno:

1. Mira el commit del build: `vercel inspect <url> --logs` y busca la línea `Cloning github.com/... (Branch: main, Commit: <sha>)`. Ese `<sha>` tiene que ser el último merge de `main`.
2. Si no coincide, despliega `main` a mano desde un worktree limpio con `.vercel/project.json` copiado del repo principal:

   ```bash
   git fetch origin main
   git checkout --detach origin/main
   vercel deploy --prod --yes
   ```

3. Verifica el dominio. Un `curl` puede dar el HTML viejo por el caché del edge; prueba con `?z=<timestamp>` o revisa en el navegador.
