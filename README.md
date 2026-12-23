# AMPY - Sitio web

## Estilos (SCSS + Gulp)

```
scss/
├── app.scss              # Archivo principal (solo @use)
├── base/
│   ├── _index.scss       # @forward de variables y mixins
│   ├── _variables.scss   # Breakpoints, colores y temas (oscuro/claro)
│   ├── _mixins.scss      # bp-up (media queries), flex, grid-auto, temas
│   └── _globales.scss    # :root, body, reglas globales
├── layout/               # header, nav (menú responsivo), main, footer
└── components/           # botones, tarjetas, listas, formulario, etc.
```

Compilar (requiere Node.js 18 o superior):

```bash
npm install        # una sola vez
npm run dev        # compila css/app.css y vigila cambios en scss/
npm run build      # CSS minificado para producción
```

Las páginas HTML cargan `css/app.css`. No edites ese archivo a mano: edita los parciales en `scss/`.

## Notas
- Mobile First: los estilos base son para móvil y `bp-up(md|lg|xl)` los amplía.
- El menú se convierte en hamburguesa por debajo de 1024 px (breakpoint `lg`).
  Si cambias `lg` en `_variables.scss`, actualiza `BREAKPOINT_MENU` en `visual.js`.
- `newindex.css` ya no se usa y puede eliminarse.
