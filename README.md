# Refaju Chucuu

Diseñador de huipiles de cadenilla del Istmo de Tehuantepec. La aplicación permite definir
colores exactos (HEX, nombre del tono y referencia de tela o hilo), guardar pedidos y generar
una ficha técnica en PNG para compartir con la clienta y con la bordadora.

## Qué resuelve

El problema central del taller es que la clienta pide "un rosa" o "un verde" y al entregar el
pedido el tono no coincide con lo que imaginaba. La app convierte cada pedido en una referencia
compartida:

- Color de tela con HEX, nombre y referencia.
- Tres hilos de cadenilla (base, contraste y acento) con HEX, nombre y referencia.
- Color, puntada y grosor propios del contorno del cuello.
- De 1 a 4 golpes de bordado, cada uno con su tipo, puntada, grosor, combinación de hilos y acentos.
- Panel diagonal de cuerpo completo con área central libre, para piezas como la de referencia magenta y limón.
- Área central libre calculada automáticamente, con márgenes limpios en costados e inferior.
- Proporción cuadrada o alargada, con escote redondo o cuadrado y abertura vertical corta.
- Datos de la clienta, fecha de entrega, estado del pedido y notas.
- Ficha PNG con la vista del huipil, la paleta en conjunto y la advertencia de fidelidad.

## Funcionalidad

- Vista del huipil en color plano (valores exactos) o con textura (simulación de tela).
- Corte rectangular tradicional del Istmo, con ancho uniforme y bordes rectos.
- Proporciones cuadrada y alargada en vertical.
- Escote redondo o cuadrado, con abertura vertical corta opcional; desactivada por defecto.
- Cuello y su borda dentro de “Proporción y cuello”: puntada, grosor, color, nombre y referencia propios.
- Sistema de 1 a 4 golpes concéntricos o bandas diagonales.
- Estilo “Borde exterior (celosía)”: golpe calado de cadenilla con dos diagonales entrecruzadas, contorno y remates en los cruces.
- Estilo “Borde interior (bordado)”: banda de cadenilla llena con rombos, centros y remates repetidos en todo el contorno.
- Tipo adicional “Panel diagonal”: llena toda la zona bordada con una celosía de rombos y deja libre el rectángulo central.
- Los golpes suben hasta la línea de hombros y cierran alrededor del cuello; no quedan colgando debajo del escote.
- Cada golpe controla tipo, puntada, grosor, separación, hilos de contorno/relleno/acento y acentos de esquinas o centros.
- Los hilos de contorno, relleno y acento se eligen en una lista con muestra de color y su código HEX; acentos y parte superior abierta usan casillas para ahorrar espacio.
- Cada golpe puede abrir o cerrar su parte superior: abierta al hombro, sin barra horizontal, o cerrada como golpe completo.
- El panel diagonal controla el ancho, alto y posición vertical del área libre central.
- Guía visual del área libre central y cálculo automático de sus dimensiones.
- Modelo “Magenta y limón” inspirado en la pieza de referencia: tela magenta, panel limón y azul marino.
- Acercar, alejar y desplazar la vista con botones, rueda con Ctrl, arrastre y pellizco en móvil.
- Al tocar el cuello, un golpe o la tela en la vista, la app lleva a la sección de edición correspondiente.
- Falda coordinada: se conserva el interruptor, pero queda pendiente para una etapa posterior.
- Falda coordinada opcional.
- Catálogo de telas e hilos por tipo, no por marca.
- Paletas de la casa listas para aplicar, incluida “Oro viejo sobre negro” con borde calado y borde interior bordado.
- Diagnóstico de contraste entre tela, hilos y cuello (distancia ΔE y contraste de luminosidad).
- Guardado automático del borrador en el navegador.
- Biblioteca de diseños con abrir, duplicar, eliminar y exportar ficha.
- Respaldo completo en JSON e importación del mismo archivo.
- Exportación de la ficha técnica y de la imagen del huipil en PNG.
- Compartir la ficha con la Web Share API en móviles compatibles.
- Interfaz táctil con barra de acciones fija en móvil y panel lateral en escritorio.
- Vista en miniatura flotante en móvil que se actualiza en vivo y aparece solo al desplazarse más allá de la vista principal, con opción de ampliarla sin perder el punto de edición.
- Los slots de la paleta exacta son interactivos: al tocarlos llevan al campo de color correspondiente.
- Flujo guiado en 5 pasos: Forma, Tela, Hilos, Golpes y Pedido.
- Barra de pasos con progreso, pasos completados y botones Anterior/Siguiente.
- Solo se muestra el paso activo; la barra de pasos se mantiene visible al desplazarse.
- Al tocar el cuello, la tela o un golpe en la vista previa, se abre el paso correspondiente.

## Flujo de trabajo

La app está pensada para trabajarse en orden:

1. **Forma:** proporción, escote, abertura y borda del cuello.
2. **Tela:** color base y tipo de tela.
3. **Hilos:** los tres hilos base, contraste y acento, con sus referencias y diagnóstico de contraste.
4. **Golpes:** golpes concéntricos, bandas diagonales o panel, área libre y márgenes.
5. **Pedido:** clienta, contacto, fecha de entrega, estado y notas.

La barra de pasos permite regresar o saltar a cualquier paso. Los botones Anterior y Siguiente
llevan el flujo de forma lineal. Solo se muestra el contenido del paso activo para reducir
distracciones.

## Stack

- React 19
- Vite 8
- Tailwind CSS 4 con `@tailwindcss/vite`
- Canvas 2D para el huipil y la ficha
- `lucide-react` para iconografía
- Almacenamiento local del navegador (`localStorage`)

## Instalación

Requiere Node 20.19 o superior (ver `.nvmrc`).

```bash
npm install
npm run dev
```

La app queda en `http://localhost:5173`.

## Scripts

```bash
npm run dev      # servidor de desarrollo
npm run build    # compila a dist/
npm run preview  # sirve la compilación
npm run lint     # revisión con oxlint
npm run check    # lint + build
```

## Estructura

```text
src/
  domain/
    catalog.js      Materiales, siluetas, patrones, presets y paletas
    colors.js       HEX, RGB, HSL, Lab, ΔE y contraste
    design.js       Esquema del diseño, saneamiento y diagnóstico
    storage.js      Persistencia, respaldo e importación
  render/
    geometry.js     Coordenadas del corte rectangular, cuello y golpes
    stitches.js     Puntadas reutilizables: cadenilla, zigzag y recto
    frames.js       Dibujo de golpes concéntricos, diagonales y cuello
    patterns.js     Dibujo de la falda opcional
    composition.js  Composición del huipil completo
    sheet.js        Ficha técnica y exportación PNG
  components/
    Header, CanvasPreview, ControlPanel, ColorField, FrameEditor,
    PaletteSummary, DesignLibrary, MaterialsView, MiniPreview,
    MobilePreviewDock, PatternIcons, ErrorBoundary, Footer
  App.jsx
  index.css
```

## Modelo de datos

Un diseño se guarda con este esquema (versión 3):

```js
{
  version: 3,
  id, folio, name,
  proportion: "square" | "long",
  patternId: "cadenilla",
  includeSkirt: false,
  texture: false,
  fabric: { hex, name, reference, materialId },
  threads: {
    base: { hex, name, reference, materialId },
    contrast: { hex, name, reference, materialId },
    accent: { hex, name, reference, materialId }
  },
  neckline: {
    shape: "round" | "square",
    slit: false,
    stitch: "cadenilla" | "zigzag" | "recto",
    thickness: 10,
    color: { hex, name, reference, materialId }
  },
  frames: [
    {
      id,
      type: "concentric" | "diagonal" | "borde" | "bordado" | "panel",
      stitch: "cadenilla" | "zigzag" | "recto",
      thickness: 48,
      gap: 12,
      outline: "base" | "contrast" | "accent",
      fill: "base" | "contrast" | "accent",
      accent: "base" | "contrast" | "accent",
      accents: "none" | "corners" | "centers",
      topMode: "open" | "closed"
    }
  ],
  layout: {
    topMargin: 0,
    sideMargin: 30,
    bottomMargin: 42,
    clearPadding: 16,
    clearWidth: 0.3,
    clearHeight: 0.3,
    clearOffsetY: 0
  },
  order: { customer, contact, dueDate, status, notes },
  createdAt, updatedAt
}
```

La ventaja de separar `fabric`, `threads` y `neckline` es que cada zona conserva su propio color.
Los golpes no duplican valores HEX: guardan referencias a los tres hilos (`base`, `contrast`,
`accent`), así que cambiar la paleta actualiza todos los golpes a la vez.

El área libre no se guarda como un rectángulo fijo: se calcula en `geometry.js` a partir de la
proporción, el cuello, los golpes y los márgenes. En los golpes concéntricos o diagonales se
calcula dentro del último golpe. En el tipo `panel`, el área libre se define con `clearWidth`,
`clearHeight` y `clearOffsetY` para poder colocarla arriba del centro, como en la pieza de
referencia. El panel diagonal se usa solo, sin otros golpes. En los golpes concéntricos o diagonales,
`topMode: "open"` deja la parte superior abierta hasta el hombro, sin barra horizontal; `topMode:
"closed"` cierra el golpe completo arriba. Los diseños anteriores sin esta propiedad se migran
como `closed` para conservar su apariencia.

Para agregar un tipo nuevo de golpe o de puntada se registra en `catalog.js` y se dibuja en
`frames.js` o `stitches.js`. No hay que duplicar formularios, guardado ni exportación.

## Fidelidad de color

- Todos los colores se normalizan a HEX sRGB de seis dígitos.
- El modo "Color plano" elimina sombras, degradados y textura para que el área de tela y de
  hilo muestre el valor exacto.
- La ficha técnica siempre se genera en color plano y muestra HEX, nombre, referencia y material.
- La ficha documenta también el color, la puntada y el grosor del cuello, y la lista de golpes.
- El indicador ΔE avisa cuando un hilo o el cuello se parece demasiado a la tela o a otro hilo.
- La app no puede garantizar el color físico: la pantalla depende de su calibración y de la luz.
  La ficha debe compararse con la carta física de tela e hilo antes de bordar.

## Persistencia y respaldos

- El borrador se guarda automáticamente en `localStorage` (~450 ms después de cada cambio).
- Los diseños guardados viven en la clave `refaju-chucuu.v3`.
- Al abrir la app se migran automáticamente los datos de la versión anterior (`refaju-chucuu.v2`).
- "Exportar respaldo" descarga un JSON con todos los diseños y el borrador.
- "Importar respaldo" mezcla los diseños por `id`; si ya existe uno con el mismo id, se actualiza.
- El almacenamiento es por navegador y por dispositivo. No hay cuenta ni servidor todavía.

## Despliegue en Vercel

El repositorio ya incluye `vercel.json` con:

- Detección de Vite.
- `npm ci` como instalación.
- `npm run build`.
- Salida en `dist`.
- Reescritura de rutas a `index.html` para que funcionen los enlaces directos.
- Caché inmutable para `/assets/*`.
- Cabeceras de seguridad básicas.

Pasos:

1. Sube los cambios a GitHub.
2. En Vercel, importa el repositorio `edreyrojo/refajuchucuu`.
3. Vercel detecta Vite y usa `vercel.json`.
4. Verifica que el dominio de producción abra la app y que `/favicon.svg` cargue.

## Despliegue en GitHub

El flujo `.github/workflows/ci.yml` ejecuta `npm ci`, `npm run lint` y `npm run build` en cada
push a `main` y en cada pull request. Si quieres publicar además en GitHub Pages, agrega un
flujo de despliegue y configura `base` en `vite.config.js` con el nombre del repositorio.

## Antes de publicar

- [ ] Probar en un teléfono real: guardar, recargar y abrir un diseño.
- [ ] Probar en tablet y en escritorio.
- [ ] Probar zoom, desplazamiento y toque para editar en móvil.
- [ ] Revisar que los golpes lleguen a la línea de hombros y cierren alrededor del cuello.
- [ ] Generar una ficha y revisar que el texto no se corte.
- [ ] Verificar que las referencias de hilo coincidan con la carta física del taller.
- [ ] Revisar que la pechera, el cuello y los golpes correspondan a la pieza real.
- [ ] Validar el modelo “Magenta y limón” contra la pieza de referencia.
- [ ] Exportar un respaldo y volver a importarlo.
- [ ] Revisar el contraste de los colores con la muestra física.

## Roadmap sugerido

1. Backend y cuentas para sincronizar entre dispositivos (Supabase o Firebase).
2. Órdenes con abonos, anticipos y fechas de entrega.
3. Inventario de telas e hilos con existencias y proveedores.
4. Carta de hilos con fotografías reales y medición de color con espectrofotómetro.
5. Catálogo de patrones con más variantes de cadenilla y motivos regionales.
6. Modo sin conexión completo con service worker.
