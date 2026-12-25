// The talk: 13 slides made from the answers. Each step has what to say, for the presenter's phone.
// The words of slide 12 are not here: the screen adds them one by one as they arrive.
// In the html, data-s="n" appears at step n and data-u="n" goes away at step n.
import { stats, names, fmt, esc } from './juego.js'
import { C, reset, candy, who, glass, full, jar, ox, crowd, bubble, kids } from './dibujos.js'

/** What the phones ask while the screen is at this point. */
export const phase = (slide, step) => step ? 'wait' : slide === 0 ? 'number' : slide === 11 ? 'word' : 'wait'

const list = a => new Set(a.map(x => x.guess)).size > 1 ? names(a.map(x => ({ name: `${x.name} (${fmt(x.guess)})` }))) : `${names(a)}${a.length ? `, ${fmt(a[0].guess)}` : ''}`
const col = i => C[(i * 3 + 1) % 7]

function strip(s, shifted) {
  const X = v => 20 + Math.min(v, s.top) / s.top * 1360, tick = [0, .25, .5, .75, 1].map(k => k * s.top)
  // candies pile up from the line; with many together they shrink until the pile fits
  const pile = vals => {
    for (let r = 47; ; r -= 3) {
      const p = []
      for (const v of vals) { let y = 435 - r / 2; while (p.some(q => Math.hypot(q[0] - X(v), q[1] - y) < r)) y -= 3; p.push([X(v), y]) }
      if (r <= 17 || p.every(q => q[1] > 100)) return [p, r]
    }
  }
  const [P, r] = pile(s.g), [P2] = pile(s.g.map(v => v * .62)), is = (a, b) => b.includes(a)
  return `<svg class="abs strip" style="left:96px;top:330px" width="1408" height="500" viewBox="0 0 1408 500"><path d="M10 446 H1398" stroke="var(--raised)" stroke-width="5" stroke-linecap="round"/>
    ${tick.map(t => `<text x="${X(t)}" y="486" fill="var(--muted)" font-size="30" text-anchor="middle">${fmt(t)}${t === s.top && s.g.at(-1) > t ? '+' : ''}</text>`).join('')}
    <path d="M${X(s.real)} 70 V446" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><text x="${X(s.real)}" y="50" font-size="44" fill="var(--ink)" text-anchor="middle">${fmt(s.real)}</text>
    <g class="${shifted ? 'mv' : 'pick'}">${s.all.map((a, i) => candy(0, 0, col(i), 0, 1.36 * r / 47, `d${is(a, s.near) ? ' n1' : ''}${is(a, s.high) ? ' n2' : ''}${is(a, s.low) ? ' n3' : ''}${is(a, s.twins) ? ' n4' : ''}`,
      `--x:${P[i][0]}px;--y:${P[i][1]}px;--x2:${P2[i][0]}px;--y2:${P2[i][1]}px`)).join('')}</g></svg>`
}

function row(s) {
  const gap = Math.min(56, 1344 / Math.max(1, s.n - 1)), left = 704 - gap * (s.n - 1) / 2, k = 1.45 * gap / 56, h = s.n >> 1
  const mid = i => i === h || (s.n % 2 === 0 && i === h - 1)
  return `<svg class="abs row${s.n % 2 ? '' : ' two'}" style="left:96px;top:560px" width="1408" height="200" viewBox="0 0 1408 200">
    ${s.all.map((_, i) => candy(left + i * gap, 110, col(i), 0, k, 'r' + (mid(i) ? ' mid' : s.closer[i] ? '' : ' far'))).join('')}
    <text x="8" y="186" font-size="32" fill="var(--muted)">el más bajo</text><text x="1400" y="186" font-size="32" fill="var(--muted)" text-anchor="end">el más alto</text></svg>`
}

export function build({ answers, real }) {
  reset()
  const s = stats(answers.filter(a => a.guess && !a.noGuess), real ?? 0)
  const R = fmt(s.real), M = fmt(s.med), half = s.wins * 2 >= s.n, beat = half ? s.wins : s.wins + s.ties
  const missed = s.off > .25, side = s.med > s.real ? 'de más' : 'de menos'
  const counter = (n) => `<div class="abs" style="left:96px;bottom:90px"><div class="count" data-live="${n}">${n}</div><p>${n === 1 ? 'ya respondió' : 'ya respondieron'}</p></div>`
  const own = [180, 420, 250, 700, 310, 360, 520], same = [200, 200, 210, 200, 190, 205, 200]
  const unknown = `<text x="180" y="336" font-size="220" text-anchor="middle" fill="var(--acc)" style="font-weight:800">?</text>`
  return [
    // No candies and no example number while people think: a drawn jar would be counted, or taken as a hint.
    { name: 'El frasco', html: `<h2 class="abs" style="left:96px;top:120px">¿Cuántos<br>hay?</h2>${counter(s.n)}<div data-u="1">${jar(600, unknown, 900, 68)}</div><div data-s="1">${jar(600, full(1), 900, 68)}</div>`,
      say: ['Vamos a ver quién tiene el mejor instinto. Agarren el frasco, mírenlo y pongan su número en el link que les mandé por WhatsApp. ¡Sin decirlo!',
        '¿Ya estamos todos? Cerramos. Redoblante…'] },
    { name: 'Cuántos había', html: `<div class="abs" style="left:96px;top:250px"><p>Había</p><div class="big" data-count="${s.real}">${R}</div><p>rocklets</p></div>${jar(600, full(), 900, 68)}`, say: [`Había… ${R}.`] },
    { name: 'Todas las respuestas', html: `<h3><span class="abs" data-u="1">Cada rocklet es uno de nosotros</span>
        <span class="abs" data-s="1" data-u="2">Más cerca: <span class="a">${esc(list(s.near))}</span></span>
        <span class="abs" data-s="2" data-u="3">Más optimista: <span class="a">${esc(list(s.high))}</span></span>
        <span class="abs" data-s="3" data-u="4">Más prudente: <span class="a">${esc(list(s.low))}</span></span>
        <span class="abs" data-s="4">${s.same.length > 1 ? `Pensaron igual<span class="groups" data-fit>${s.same.map(x => `<span><b class="a">${fmt(x[0].guess)}</b> ${esc(names(x))}</span>`).join('')}</span>`
          : `${s.same.length ? 'Pensaron igual' : 'Casi iguales'}: <span class="a">${esc(list(s.twins))}</span>`}</span></h3>${strip(s)}`,
      say: ['Miren qué distintos. Cada uno vio otra cosa.', `Quien más cerca estuvo: ${list(s.near)}. ¡Un aplauso!`, `Quien vino más optimista: ${list(s.high)}.`, `Y quien fue con más prudencia: ${list(s.low)}.`,
        s.same.length ? `Y miren esto, sin hablarse pensaron exactamente lo mismo: ${s.same.map(x => `${names(x, 6)}, ${fmt(x[0].guess)}`).join('; ')}.` : `Y miren esto, sin hablarse pensaron casi lo mismo: ${list(s.twins)}.`] },
    { name: 'El buey', html: `<p>Inglaterra, 1906</p><h2 style="margin-top:6px">787 personas,<br>un buey</h2><svg class="abs" style="left:900px;top:110px" width="600" viewBox="0 0 520 330">${ox}</svg><svg class="abs" style="left:96px;top:600px" width="1408" viewBox="0 0 1408 222">${crowd()}</svg>`,
      say: ['Hace más de cien años, en una feria, hicieron este mismo juego. Pero en vez de un frasco había un buey, y tenían que adivinar cuánto pesaba. Cada puntito es una persona.'] },
    { name: 'Galton', html: `<img class="ph abs" style="left:96px;top:90px;width:470px;height:720px" src="img/galton.jpg" alt="Retrato de Francis Galton"><div class="abs" style="left:640px;top:90px"><h3>Francis Galton<br>juntó todos los números</h3></div>
        <div class="abs" style="left:640px;top:330px;width:860px"><p>El buey pesaba</p><div class="bar" style="background:var(--raised);width:851px">543 kg</div><div data-s="1" style="margin-top:34px"><p>La gente, junta, dijo</p><div class="bar" style="background:var(--acc);color:var(--on);width:859px">548 kg</div></div></div>`,
      say: ['Un científico, Francis Galton, se llevó los papelitos a la casa. El buey pesaba 543 kilos.', 'Ordenó los números de menor a mayor y miró el del medio: 548. ¡Cinco kilos de diferencia!'] },
    { name: 'Nuestro número', html: `<h3>¿Y nosotros?</h3><div class="abs" style="left:96px;top:250px;width:1408px;text-align:center" data-s="1"><div class="big a" data-count="${Math.round(s.med)}" style="font-size:230px">${M}</div></div>${row(s)}
        <p class="abs" data-s="2" style="right:96px;top:84px;text-align:right">Había ${R}. ${half ? 'Más' : 'Igual o más'} cerca que<br><b style="font-size:92px;color:var(--ink);line-height:1.1">${beat} de los ${s.n}</b></p>`,
      say: ['Hagamos lo mismo con nosotros. Nos puse en fila, del número más bajo al más alto. Miremos el del medio…', `${M}. Ese es el número de todos nosotros juntos.`,
        missed ? `Esta vez la mayoría pusimos ${side}, y aun así el grupo estuvo ${half ? 'más' : 'igual o más'} cerca que ${beat} de los ${s.n}. Guarden eso de que nos fuimos para el mismo lado, que ya vuelve.`
          : `Y estuvo ${half ? 'más' : 'igual o más'} cerca que ${beat} de los ${s.n}. Ninguno lo sabía, pero entre todos llegamos cerquísima.`] },
    { name: 'Bernoulli', html: `<h3><span class="abs" data-u="1">Unos se quedan cortos</span><span class="abs" data-s="1" data-u="2">Otros se pasan</span><span class="abs" data-s="2">Juntos, se equilibran</span></h3>
        <svg class="abs" style="left:96px;top:330px" width="1080" viewBox="0 0 1200 500"><path d="M600 306 L680 480 H520 Z" fill="var(--raised)"/><g id="beam"><rect x="70" y="290" width="1060" height="22" rx="11" fill="var(--rim)"/>${[0, 1].map(k => `<g class="p${k}">` + [[0, 0], [1, 0], [2, 0], [3, 0], [.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2]].map(([q, r], i) => candy((k ? 780 : 150) + q * 76, 262 - r * 52, C[(i * 2 + k * 3) % 7], 0, 2)).join('') + '</g>').join('')}</g></svg>
        <div class="abs" data-s="2" style="right:96px;top:200px;width:300px"><img style="display:block;height:393px" src="img/bernoulli.webp" alt="Retrato de Jacob Bernoulli"><p style="font-size:34px;margin-top:22px"><b style="color:var(--ink)">Jacob Bernoulli</b><br>lo demostró hace 300 años</p></div>`,
      say: ['¿Fue pura suerte? No. Algunos dijeron de menos…', '…y otros dijeron de más.', 'Y cuando juntás a todos, un error compensa al otro. Lo demostró un matemático, Bernoulli, hace 300 años: cuantos más somos, menos pesa el error de cada uno.'] },
    { name: 'Cada uno lo suyo', html: `<h3><span class="abs" data-u="1">Cada uno trajo lo suyo</span><span class="abs" data-s="1">¿Y si alguien lo decía en voz alta?</span></h3><svg class="abs copy" style="left:96px;top:290px" width="1408" viewBox="0 0 1408 480">${own.map((n, i) => { const x = 110 + i * 198, k = [1.5, 1.32, 1.5, 1.24, 1.42, 1.18, 1.36][i], y = 490 - 128 * k; return who(x, y, k) + bubble(x, y - 140, n, C[i], '#2E3440', 'own') + bubble(x, y - 140, same[i], i ? 'var(--raised)' : C[0], i ? 'var(--ink)' : '#2E3440', 'same') }).join('')}</svg>`,
      say: ['Pero para que funcione hacen falta tres cosas. La primera: que cada uno traiga su propia mirada.', 'Si el primero decía «200» en voz alta, ¿qué hubiéramos puesto? Por eso lo escribimos sin decirlo.'] },
    { name: 'De dónde salió', html: `<h3>¿Y eso de dónde salió?</h3><div class="abs" style="left:884px;top:80px;width:620px;background:var(--card);border-radius:28px;padding:30px 34px"><p style="font-size:28px;color:var(--muted)">Visto en redes</p><p style="font-size:42px;font-weight:800;color:var(--ink);margin-top:6px">«Los frascos traen menos de lo que parece»</p></div>${strip(s, true)}`,
      say: ['La segunda. Imaginemos que ayer vimos esto en el celu. Nadie sabe quién lo dijo.', 'Sin darnos cuenta, todos ponemos menos. Y si todos nos equivocamos para el mismo lado, ya nadie equilibra. Está bueno preguntar de dónde sale.'] },
    { name: 'El mismo frasco', html: `<h3 style="text-align:center">Todos miramos el mismo frasco</h3>${jar(400, full(), 600, 270)}<svg class="abs" style="left:0;top:0" width="1600" height="900">${[[430, 310, 0], [210, 500, 1], [430, 700, 2], [1170, 310, 3], [1390, 500, 4], [1170, 700, 5]].map(([x, y, i]) => { const l = x < 800; return `<path d="M${x + (l ? 56 : -56)} ${y - 34} L${l ? 590 : 1010} ${y < 450 ? 400 : y > 600 ? 600 : y - 34}" stroke="${C[i]}" stroke-width="5" stroke-dasharray="2 16" stroke-linecap="round"/>` + who(x, y, 1.05) }).join('')}</svg>`,
      say: ['Y la tercera parece una pavada: todos mirábamos el mismo frasco. Cada uno desde su lugar, pero el mismo.'] },
    { name: 'Los chicos', html: `<h2 class="abs" style="left:96px;top:250px">¿Y si el frasco<br>fueran<br>los chicos?</h2>${jar(600, kids('k1'), 900, 68)}`,
      say: ['Ahora cambiemos el frasco. Ninguno de nosotros sabe solo todo lo que necesitan los chicos. Pero cada uno ve algo.'] },
    { name: 'Qué necesitan', html: `<h3 class="abs" style="left:96px;top:90px;width:460px">¿Qué necesitan hoy los chicos?</h3><svg class="abs" style="left:96px;top:420px" width="310" viewBox="0 0 360 460">${glass(kids('k2'))}</svg>
        <div class="abs words"></div>`,
      say: ['Volvamos al celu, que hay una pregunta nueva. Una sola cosa, la que cada uno ve. Primero escribimos y después miramos la pantalla.', 'Miremos juntos: ¿qué se repite? ¿Qué vio uno solo? Capaz es justo lo que a los demás se nos pasó.'] },
    { name: 'Cierre', html: `<div class="abs" style="left:96px;top:170px"><h2>Nadie lo ve todo.<br>Entre todos,<br>vemos más.</h2><h3 class="a" data-s="1" style="margin-top:56px;width:820px">Por eso hace falta la mirada de cada uno.</h3></div><svg class="abs" style="left:960px;top:190px" width="560" viewBox="0 0 560 520">${[[110, 150, 1.25], [215, 128, 1.4], [325, 140, 1.32], [435, 155, 1.2], [60, 262, 1.08], [165, 250, 1.16], [275, 258, 1.1], [385, 252, 1.14], [490, 268, 1.02], [115, 374, .86], [220, 366, .94], [330, 376, .84], [435, 368, .92]].map(([x, y, k]) => who(x, y, k)).join('')}</svg>`,
      say: ['Como con el frasco: nadie lo sabía solo.', 'Y cuando armemos algo para los chicos, lo mismo: hace falta lo que ve cada uno.'] },
  ]
}
