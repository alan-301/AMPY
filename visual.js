/* AMPY - Tema claro/oscuro, menú móvil y formulario de contacto (ES6+) */
'use strict';

const CLAVE_TEMA = 'ampy-tema';
const BREAKPOINT_MENU = '(min-width: 1024px)'; // Debe coincidir con $breakpoints "lg" en scss/base/_variables.scss
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const $ = (selector, contexto = document) => contexto.querySelector(selector);
const $$ = (selector, contexto = document) => [...contexto.querySelectorAll(selector)];

/* ---------- Tema claro / oscuro ---------- */
const iniciarTema = () => {
    const checkbox = $('#checkbox');
    const slider = $('.slider');

    const aplicarTema = (claro) => {
        document.documentElement.classList.toggle('light-mode', claro);
        if (checkbox) checkbox.checked = claro;
        if (slider) slider.textContent = claro ? '☀️' : '🌙';
    };

    let claro = false;
    try {
        claro = localStorage.getItem(CLAVE_TEMA) === 'claro';
    } catch {
        claro = false;
    }
    aplicarTema(claro);

    checkbox?.addEventListener('change', () => {
        aplicarTema(checkbox.checked);
        try {
            localStorage.setItem(CLAVE_TEMA, checkbox.checked ? 'claro' : 'oscuro');
        } catch {
            /* sin almacenamiento disponible: el cambio solo dura en esta página */
        }
    });
};

/* ---------- Menú hamburguesa (móvil y tablet) ---------- */
const iniciarMenu = () => {
    const boton = $('.menu-toggle');
    const menu = $('#menu-principal');
    if (!boton || !menu) return;

    const esEscritorio = window.matchMedia(BREAKPOINT_MENU);

    const abrirMenu = (abrir) => {
        menu.classList.toggle('is-open', abrir);
        boton.setAttribute('aria-expanded', String(abrir));
        boton.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    };

    boton.addEventListener('click', () => abrirMenu(!menu.classList.contains('is-open')));

    // Al elegir un enlace en móvil, el menú se cierra
    menu.addEventListener('click', (e) => {
        if (e.target.closest('a') && !esEscritorio.matches) abrirMenu(false);
    });

    // Escape cierra el menú y devuelve el foco al botón
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) {
            abrirMenu(false);
            boton.focus();
        }
    });

    // Al pasar a escritorio se restablece el estado del menú
    esEscritorio.addEventListener('change', (e) => {
        if (e.matches) abrirMenu(false);
    });
};

/* ---------- Página actual en el menú ---------- */
const marcarPaginaActual = () => {
    const actual = location.pathname.split('/').pop() || 'index.html';
    $$('.nav, .dropdown-item').forEach((enlace) => {
        const href = enlace.getAttribute('href') || '';
        if (href && !href.includes('#') && href === actual) {
            enlace.setAttribute('aria-current', 'page');
        }
    });
};

/* ---------- Formulario: validación y envío a WhatsApp ---------- */
const iniciarFormulario = () => {
    const form = $('#form-whatsapp');
    if (!form) return;

    const estado = $('#form-status');
    const cajaError = $('#form-error');
    const selector = $('#servicio', form);
    const campos = $$('input, select, textarea', form);
    let intentoEnvio = false;

    // Preselecciona el servicio si se llegó desde una página de servicio (?servicio=...)
    const pedido = new URLSearchParams(location.search).get('servicio');
    if (pedido && selector) {
        const opcion = [...selector.options].find((op) => (op.value || op.text) === pedido);
        if (opcion) selector.value = opcion.value || opcion.text;
    }

    const nombreCampo = (campo) =>
        $(`label[for="${campo.id}"]`, form)?.textContent.replace('*', '').trim() ?? campo.name;

    const estaVacio = (campo) => campo.required && campo.value.trim() === '';
    const telefonoValido = (texto) => {
        const digitos = texto.replace(/\D/g, '');
        return /^[\d\s()+-]+$/.test(texto) && digitos.length >= 10 && digitos.length <= 15;
    };
    const formatoInvalido = (campo) => {
        const texto = campo.value.trim();
        if (texto === '') return false;
        if (campo.type === 'email') return !EMAIL_VALIDO.test(texto);
        if (campo.type === 'tel') return !telefonoValido(texto);
        return false;
    };

    const marcarCampo = (campo, conError) => {
        campo.classList.toggle('error', conError);
        campo.closest('.form-field')?.classList.toggle('error', conError);
        campo.setAttribute('aria-invalid', String(conError));
    };

    // Valida todos los campos, resalta los incorrectos y actualiza el mensaje
    const validar = () => {
        const faltantes = [];
        const conFormato = [];

        campos.forEach((campo) => {
            const vacio = estaVacio(campo);
            const malFormato = formatoInvalido(campo);
            marcarCampo(campo, vacio || malFormato);
            if (vacio) faltantes.push(campo);
            else if (malFormato) conFormato.push(campo);
        });

        const mensajes = [];
        if (faltantes.length) {
            mensajes.push(`Por favor, complete los datos: ${faltantes.map(nombreCampo).join(', ')}.`);
        }
        if (conFormato.length) {
            mensajes.push(`Revise el formato de: ${conFormato.map(nombreCampo).join(', ')}.`);
        }

        cajaError.textContent = mensajes.join(' ');
        cajaError.hidden = mensajes.length === 0;

        return [...faltantes, ...conFormato];
    };

    const enviarWhatsApp = () => {
        const valor = (id) => $(`#${id}`, form).value.trim();
        const lineas = [
            `Hola, soy ${valor('nombre')}. Quiero solicitar información sobre AMPY.`,
            '',
            `*Servicio de interés:* ${valor('servicio')}`
        ];
        lineas.push(`*Teléfono:* ${valor('telefono')}`, `*Correo:* ${valor('correo')}`);
        lineas.push(`*Mensaje:* ${valor('mensaje')}`);

        const url = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(lineas.join('\n'))}`;
        const ventana = window.open(url, '_blank', 'noopener');

        estado.textContent = '';
        if (ventana) {
            estado.textContent = 'Abriendo WhatsApp… Revisa tu mensaje y pulsa enviar allí.';
            return;
        }
        // Ventana bloqueada: se ofrece un enlace directo
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.target = '_blank';
        enlace.rel = 'noopener noreferrer';
        enlace.textContent = 'Abrir WhatsApp';
        estado.append('Tu navegador bloqueó la ventana. ', enlace);
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        intentoEnvio = true;

        // Quita espacios al inicio y al final antes de validar
        campos.forEach((campo) => {
            if (campo.tagName !== 'SELECT') campo.value = campo.value.trim();
        });

        const invalidos = validar();
        if (invalidos.length) {
            estado.textContent = '';
            invalidos[0].focus();
            return;
        }
        enviarWhatsApp();
    });

    // Después del primer intento, el error se actualiza o desaparece al corregir
    ['input', 'change'].forEach((evento) => {
        form.addEventListener(evento, () => {
            if (intentoEnvio) validar();
        });
    });
};

document.addEventListener('DOMContentLoaded', () => {
    iniciarTema();
    iniciarMenu();
    marcarPaginaActual();
    iniciarFormulario();

    // Reactiva las animaciones una vez pintada la página
    requestAnimationFrame(() => {
        requestAnimationFrame(() => document.documentElement.classList.remove('sin-transicion'));
    });
});
