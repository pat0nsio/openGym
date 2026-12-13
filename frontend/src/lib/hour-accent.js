// Acento según la hora, igual que ~/.local/bin/accent de pat0top (fork pat0nsio):
// entre dos horas se mezcla en OKLab, en pasos de 15 min. Devuelve '#rrggbb'.
const HORAS = {
  '00:00': '#8c80d0', // noche: índigo
  '05:30': '#c98a8a', // amanecer: rosa
  '08:00': '#d4a04c', // mañana: ámbar
  '14:00': '#d4a04c', // mediodía: ámbar
  '18:00': '#d0743c', // tarde: naranja
  '20:30': '#b0485e', // anochecer: burdeos
  '22:30': '#8c80d0', // noche: índigo
}

const lin = x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
const gam = x => { x = Math.max(0, x); return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055 }

function oklab(h) {
  const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}

function desdeOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map(x => Math.round(Math.max(0, Math.min(1, gam(x))) * 255).toString(16).padStart(2, '0')).join('')
}

export function hourAccent(minuto) {
  const pts = Object.entries(HORAS).map(([k, v]) => [+k.slice(0, 2) * 60 + +k.slice(3), v]).sort((x, y) => x[0] - y[0])
  for (let i = 0; i < pts.length; i++) {
    const [m0, c0] = pts[i]
    const [m1, c1] = pts[(i + 1) % pts.length]
    const largo = (((m1 - m0) % 1440) + 1440) % 1440 || 1440
    const pasado = (((minuto - m0) % 1440) + 1440) % 1440
    if (pasado < largo) {
      const t = Math.floor(pasado / 15) * 15 / largo
      const a = oklab(c0), b = oklab(c1)
      return desdeOklab(a.map((x, j) => x + (b[j] - x) * t))
    }
  }
  return pts[0][1]
}

export const hourAccentNow = (d = new Date()) => hourAccent(d.getHours() * 60 + d.getMinutes())
