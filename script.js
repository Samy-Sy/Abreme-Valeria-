/* ============================================================
   Invitación · Valeria 17
   script.js — mapa, aparición al scroll y confirmación por WhatsApp
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 1. MAPA ---------- */
  const shell = document.getElementById('mapa');
  const link  = document.getElementById('mapa-link');

  if (shell) {
    const lugar = shell.dataset.lugar ||
      'Neo Café + Arte Bar, CC San Ignacio, Caracas';
    const q = encodeURIComponent(lugar);

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.google.com/maps?q=${q}&output=embed`;
    iframe.title = `Mapa de ${lugar}`;
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.setAttribute('allowfullscreen', '');
    shell.appendChild(iframe);

   if (link) {
  link.href = `https://www.google.com/maps/search/?api=1&query=${q}`;
}
  }

  /* ---------- 2. APARICIÓN AL HACER SCROLL ---------- */
  const bloques = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && bloques.length) {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });

    bloques.forEach((b) => obs.observe(b));
  } else {
    bloques.forEach((b) => b.classList.add('is-visible'));
  }

  /* ---------- 3. FORMULARIO ---------- */
  const form  = document.getElementById('rsvp');
  const aviso = document.getElementById('aviso');

  if (!form) return;

  const nombre = document.getElementById('nombre');
  const fecha  = document.getElementById('fecha');
  const hora   = document.getElementById('hora');
  const acomp  = document.getElementById('acompanantes');
  const nota   = document.getElementById('nota');

const faltan = [
  ['nombre', nombre], ['acompanantes', acomp], ['nota', nota], ['aviso', aviso]
].filter(([, el]) => !el).map(([id]) => id);

  if (faltan.length) {
    console.warn('Faltan en el HTML:', faltan.join(', '));
    return;
  }

  const NUMERO = (form.dataset.whatsapp || '').replace(/\D/g, '');

  /* ---------- 3.1 UTILIDADES ---------- */
  function mostrar(texto, tipo) {
    aviso.textContent = texto;
    aviso.dataset.estado = tipo; // 'error' | 'ok' | ''
  }

  function obraElegida() {
    const marcado = document.querySelector('input[name="obra"]:checked');
    return marcado ? marcado.value : '';
  }

  function fechaLegible(valor) {
    if (!valor) return '';
    const [a, m, d] = valor.split('-').map(Number);
    const obj = new Date(a, m - 1, d);
    return obj.toLocaleDateString('es-VE', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  function horaLegible(valor) {
    if (!valor) return '';
    const [h, min] = valor.split(':').map(Number);
    const obj = new Date();
    obj.setHours(h, min, 0, 0);
    return obj.toLocaleTimeString('es-VE', {
      hour: 'numeric', minute: '2-digit'
    });
  }

  /* ---------- 3.2 ENVÍO ---------- */
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();

    const n = nombre.value.trim();
    const f = fecha ? fecha.value : '';
    const h = hora ? hora.value : '';
    const o = obraElegida();

    if (n.length < 3) {
      nombre.focus();
      mostrar('Indica tu nombre y apellido.', 'error');
      return;
    }
  if (fecha && !f) {
    fecha.focus();
    mostrar('Falta la fecha del evento.', 'error');
    return;
  }
  if (hora && !h) {
    hora.focus();
    mostrar('Falta la hora del evento.', 'error');
    return;
  }
    if (!o) {
      mostrar('Selecciona la obra que deseas pintar.', 'error');
      return;
    }
    if (NUMERO.length < 10) {
      mostrar('Falta configurar el número de WhatsApp.', 'error');
      return;
    }

    const cuantos = Number(acomp.value) || 0;
    const acompanantes = cuantos === 0
      ? 'Sin acompañantes'
      : `${cuantos} acompañante${cuantos === 1 ? '' : 's'}`;

 const lineas = [
  '¡Hola! Confirmo mi asistencia al cumpleaños de Valeria.',
  '',
  `Nombre: ${n}`,
  `Obra: ${o}`,
  `Acompañantes: ${acompanantes}`
];

if (f) lineas.push(`Fecha: ${fechaLegible(f)}`);
if (h) lineas.push(`Hora: ${horaLegible(h)}`);

    const extra = nota.value.trim();
    if (extra) lineas.push(`Observaciones: ${extra}`);

    const url = `https://wa.me/${NUMERO}?text=${encodeURIComponent(lineas.join('\n'))}`;

    mostrar('Abriendo WhatsApp…', 'ok');

    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    enlace.click();

    setTimeout(() => mostrar('', ''), 2500);
  });

  /* ---------- 4. LIMPIAR EL AVISO AL ESCRIBIR ---------- */
[nombre, fecha, hora, acomp, nota].filter(Boolean).forEach((campo) => {
    campo.addEventListener('input', () => {
      if (aviso.dataset.estado === 'error') mostrar('', '');
    });
  });

    document.querySelectorAll('input[name="obra"]').forEach((r) => {
    r.addEventListener('change', () => {
      if (aviso.dataset.estado === 'error') mostrar('', '');
    });
  });
})();

/* ============================================================
   Calendario formal · solo de hoy en adelante
   ============================================================ */
(function () {
  const input    = document.getElementById('fecha');
  const wrap     = document.getElementById('fecha-campo');
  const panel    = document.getElementById('cal');
  const grid     = document.getElementById('cal-grid');
  const monthEl  = document.getElementById('cal-month');
  const btnToday = document.getElementById('cal-today');
  if (!input || !panel) return;

  const HOY = new Date();
  HOY.setHours(0, 0, 0, 0);

  const iso = d =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  /* candado: el nativo nunca acepta fechas pasadas */
  input.min = iso(HOY);

  const MESES = ['enero','febrero','marzo','abril','mayo','junio',
                 'julio','agosto','septiembre','octubre','noviembre','diciembre'];

  let vista = new Date(HOY.getFullYear(), HOY.getMonth(), 1);
  let sel   = null;

  function pintar() {
    const y = vista.getFullYear();
    const m = vista.getMonth();
    monthEl.textContent = `${MESES[m]} ${y}`;

    const huecos = (new Date(y, m, 1).getDay() + 6) % 7;  /* lunes = 0 */
    const dias   = new Date(y, m + 1, 0).getDate();

    grid.innerHTML = '';

    for (let i = 0; i < huecos; i++) {
      const h = document.createElement('span');
      h.className = 'cal__hueco';
      grid.appendChild(h);
    }

    for (let d = 1; d <= dias; d++) {
      const fecha = new Date(y, m, d);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cal__dia';
      b.textContent = d;
      b.dataset.iso = iso(fecha);

      if (fecha < HOY) {
        b.disabled = true;
        b.classList.add('cal__dia--off');
      }
      if (+fecha === +HOY) b.classList.add('cal__dia--hoy');
      if (sel === iso(fecha)) b.classList.add('cal__dia--sel');

      b.addEventListener('click', () => elegir(b.dataset.iso));
      grid.appendChild(b);
    }

    const prev = panel.querySelector('.cal__nav[data-step="-1"]');
    if (prev) prev.disabled = (y === HOY.getFullYear() && m === HOY.getMonth());
  }

  function elegir(valor) {
    sel = valor;
    input.value = valor;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    panel.hidden = true;
  }

  function abrir() {
    if (sel) {
      const [y, m] = sel.split('-').map(Number);
      vista = new Date(y, m - 1, 1);
    } else {
      vista = new Date(HOY.getFullYear(), HOY.getMonth(), 1);
    }
    pintar();
    panel.hidden = false;
  }

  wrap.addEventListener('click', e => {
    if (panel.contains(e.target)) return;
    panel.hidden ? abrir() : (panel.hidden = true);
  });

  panel.querySelectorAll('.cal__nav').forEach(btn => {
    btn.addEventListener('click', () => {
      vista.setMonth(vista.getMonth() + Number(btn.dataset.step));
      pintar();
    });
  });

  btnToday.addEventListener('click', () => elegir(iso(HOY)));

  document.addEventListener('click', e => {
    if (!wrap.contains(e.target)) panel.hidden = true;
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') panel.hidden = true;
  });

  if (input.value) sel = input.value;   /* si el navegador ya trae una */
})();

/* ============================================================
   Reloj formal · horas y minutos
   ============================================================ */
(function () {
  const input = document.getElementById('hora');
  const wrap  = document.getElementById('hora-campo');
  const panel = document.getElementById('reloj');
  const colH  = document.getElementById('reloj-horas');
  const colM  = document.getElementById('reloj-mins');
  const okBtn = document.getElementById('reloj-ok');
  if (!input || !panel) return;

  const MINUTOS = ['00', '15', '30', '45'];
  let h12 = 7, min = '00', mer = 'pm';

  function pintar() {
    colH.innerHTML = '';
    for (let h = 1; h <= 12; h++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'reloj__num';
      b.textContent = String(h).padStart(2, '0');
      if (h === h12) b.classList.add('is-sel');
      b.addEventListener('click', () => { h12 = h; pintar(); aplicar(); });
      colH.appendChild(b);
    }

    colM.innerHTML = '';
    MINUTOS.forEach(m => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'reloj__num';
      b.textContent = m;
      if (m === min) b.classList.add('is-sel');
      b.addEventListener('click', () => { min = m; pintar(); aplicar(); });
      colM.appendChild(b);
    });

    panel.querySelectorAll('.reloj__mer-btn').forEach(btn => {
      btn.classList.toggle('is-on', btn.dataset.mer === mer);
    });
  }

  function aplicar() {
    let h = h12 % 12;
    if (mer === 'pm') h += 12;
    input.value = String(h).padStart(2, '0') + ':' + min;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function abrir() {
    if (input.value) {
      const [hh, mm] = input.value.split(':').map(Number);
      h12 = hh % 12 || 12;
      mer = hh >= 12 ? 'pm' : 'am';
      const dos = String(mm).padStart(2, '0');
      min = MINUTOS.includes(dos) ? dos : '00';
    }
    pintar();
    panel.hidden = false;
  }

  wrap.addEventListener('click', e => {
    if (panel.contains(e.target)) return;
    panel.hidden ? abrir() : (panel.hidden = true);
  });

  panel.querySelectorAll('.reloj__mer-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      mer = btn.dataset.mer;
      pintar();
      aplicar();
    });
  });

  okBtn.addEventListener('click', () => { panel.hidden = true; });

  document.addEventListener('click', e => {
    if (!wrap.contains(e.target)) panel.hidden = true;
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') panel.hidden = true;
  });
})();

/* ===== Flores de fondo que aparecen al hacer scroll ===== */
(function () {
  const flores = [...document.querySelectorAll('.flora__img')];
  if (!flores.length) return;

  const movil = window.matchMedia('(max-width: 700px)');
  let actual = -1;

  function pintar() {
    const recorrido = document.documentElement.scrollHeight - window.innerHeight;
    const avance = recorrido > 0 ? window.scrollY / recorrido : 0; // 0 → 1

    if (movil.matches) {
      // Móvil: se ve UNA sola, y va cambiando
      const i = Math.min(flores.length - 1, Math.floor(avance * flores.length));
      if (i === actual) return;
      actual = i;
      flores.forEach((f, n) => f.classList.toggle('is-on', n === i));
    } else {
      // Escritorio: se van acumulando
      const visibles = Math.ceil(avance * flores.length) + 1;
      flores.forEach((f, n) => f.classList.toggle('is-on', n < visibles));
    }
  }

  let pendiente = false;
  window.addEventListener('scroll', () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pintar(); pendiente = false; });
  }, { passive: true });

  window.addEventListener('resize', pintar);
  movil.addEventListener('change', () => { actual = -1; pintar(); });
  pintar();
})();
