// Gulpfile de AMPY (ES Modules) - compila SCSS -> CSS
import gulp from 'gulp';
import * as dartSass from 'sass';
import gulpSass from 'gulp-sass';

const sass = gulpSass(dartSass);

const rutas = {
  scss: 'scss/**/*.scss',
  entrada: 'scss/app.scss',
  salida: 'css'
};

// Desarrollo: CSS legible con mapas de origen (sourcemaps)
export function estilos() {
  return gulp
    .src(rutas.entrada, { sourcemaps: true })
    .pipe(sass.sync({ style: 'expanded' }).on('error', sass.logError))
    .pipe(gulp.dest(rutas.salida, { sourcemaps: '.' }));
}

// Producción: CSS minificado, sin sourcemaps
export function estilosProduccion() {
  return gulp
    .src(rutas.entrada)
    .pipe(sass.sync({ style: 'compressed' }).on('error', sass.logError))
    .pipe(gulp.dest(rutas.salida));
}

// Vigila los cambios en cualquier parcial .scss
export function watch() {
  gulp.watch(rutas.scss, estilos);
}

export const build = gulp.series(estilosProduccion);
export default gulp.series(estilos, watch);
