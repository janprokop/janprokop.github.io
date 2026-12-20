// Działanie strony: menu na telefonie, suwak, portfolio i kontakt z js/dane.js, pomiar szybkości.
// Bez JavaScriptu strona też się czyta – brakuje wtedy tylko tych dodatków.

document.documentElement.classList.add('js')
const znajdz = (wybor) => document.querySelector(wybor)

/** Tworzy element: el('a', { href: '…' }, 'tekst albo inne elementy'). */
function el(nazwa, atrybuty = {}, ...dzieci) {
  const element = document.createElement(nazwa)
  for (const [klucz, wartosc] of Object.entries(atrybuty)) element.setAttribute(klucz, wartosc)
  element.append(...dzieci)
  return element
}

// ---------- ruch: tylko gdy ktoś nie wyłączył animacji w systemie ----------
const ruch = !matchMedia('(prefers-reduced-motion: reduce)').matches
document.documentElement.classList.toggle('ruch', ruch)

/** Raz wywołuje funkcję, gdy element pojawi się na ekranie. */
function gdyWidac(element, funkcja) {
  new IntersectionObserver((wpisy, o) => {
    if (wpisy.some((w) => w.isIntersecting)) { o.disconnect(); funkcja(element) }
  }, { rootMargin: '0px 0px -22% 0px' }).observe(element)
}
// Każda linia zna swoją długość i dzięki temu może się narysować. Na telefonie rysunku nie ma, więc nic nie liczymy.
if (znajdz('.rysunek').getBoundingClientRect().width) document.querySelectorAll('.rysunek :is(path, rect)').forEach((l) => l.style.setProperty('--dl', Math.ceil(l.getTotalLength())))
document.querySelectorAll('.kroki li, .rysunek').forEach((e) => gdyWidac(e, () => e.classList.add('widac')))

/** Logo w suwaku rysuje się od nowa: najpierw J, potem P. Szkic i gotowa wersja równo. */
let kreski = []
function rysujLogo() {
  if (!ruch || kreski.some((k) => k.playState === 'running')) return
  kreski = [...document.querySelectorAll('.kreska')].map((k) => {
    const p = k.classList.contains('kreska-p')
    return k.animate({ strokeDashoffset: [1, 0] }, { delay: p ? 800 : 0, duration: p ? 650 : 850, easing: 'ease-in-out', fill: 'backwards' })
  })
}
rysujLogo()

/** Okręgi konstrukcyjne w szkicu obracają się jak cyrkiel, gdy ktoś przesuwa suwak. */
let obroty = []
function zakrec() {
  if (!ruch || obroty.some((o) => o.playState === 'running')) return
  obroty = [...document.querySelectorAll('.cyrkiel')].map((c, i) =>
    c.animate({ transform: ['rotate(0deg)', `rotate(${i % 2 ? -180 : 180}deg)`] }, { duration: 2400, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' }))
}
zakrec()

// ---------- data i godzina ----------
function ustawZegar() {
  const teraz = new Date()
  const data = teraz.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })
  const godzina = teraz.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
  document.querySelectorAll('.zegar').forEach((z) => { z.replaceChildren(data, el('b', {}, godzina)); z.hidden = false })
  setTimeout(ustawZegar, 60000 - (Date.now() % 60000) + 20) // następny raz równo z nową minutą
}
ustawZegar()

// ---------- menu na telefonie ----------
const menu = znajdz('#menu')
const przyciskMenu = znajdz('.menu-przycisk')
function ustawMenu(otwarte) {
  menu.classList.toggle('otwarte', otwarte)
  przyciskMenu.setAttribute('aria-expanded', otwarte)
  przyciskMenu.textContent = otwarte ? 'Zamknij' : 'Menu'
}
przyciskMenu.addEventListener('click', () => ustawMenu(!menu.classList.contains('otwarte')))
menu.addEventListener('click', (e) => { if (e.target.closest('a')) ustawMenu(false) })
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('otwarte')) { ustawMenu(false); przyciskMenu.focus() }
})
document.addEventListener('click', (e) => { if (!e.target.closest('.pasek')) ustawMenu(false) })

// Podświetlenie w menu sekcji, którą właśnie widać.
const obserwator = new IntersectionObserver((wpisy) => {
  for (const { target, isIntersecting } of wpisy) znajdz(`.menu a[href="#${target.id}"]`)?.classList.toggle('tu', isIntersecting)
}, { rootMargin: '-45% 0px -50%' })
document.querySelectorAll('main section[id]').forEach((s) => obserwator.observe(s))

// ---------- suwak: szkic i gotowa strona ----------
const porownanie = znajdz('#porownanie')
const suwak = znajdz('.suwak')
suwak.addEventListener('input', () => {
  porownanie.classList.add('reczny') // od tej chwili rządzi palec albo mysz, nie animacja
  porownanie.style.setProperty('--podzial', `${suwak.value}%`)
  zakrec()
})
suwak.addEventListener('change', rysujLogo) // po puszczeniu suwaka

// Przeciąganie z dowolnego miejsca, tak samo myszą i palcem (iPhone pozwala łapać zwykły suwak tylko za uchwyt).
const ekran = znajdz('.okno-ekran')
let chwyt = false
function przesun(e) {
  const r = ekran.getBoundingClientRect()
  suwak.value = Math.round(Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) * 100)
  suwak.dispatchEvent(new Event('input'))
}
ekran.addEventListener('pointerdown', (e) => {
  if (e.button) return
  chwyt = true
  ekran.setPointerCapture(e.pointerId)
  ekran.classList.add('trzymany')
  if (e.pointerType === 'mouse') przesun(e) // palcem dopiero po ruchu w bok, żeby nie przeszkadzać w przewijaniu
})
ekran.addEventListener('pointermove', (e) => { if (chwyt) przesun(e) })
for (const koniec of ['pointerup', 'pointercancel']) ekran.addEventListener(koniec, (e) => {
  if (!chwyt) return
  chwyt = false
  ekran.classList.remove('trzymany')
  if (koniec === 'pointerup') { if (e.pointerType !== 'mouse') przesun(e); suwak.dispatchEvent(new Event('change')) }
})

// ---------- portfolio ----------
if (DANE.portfolio.length) {
  // Prace zajmują miejsca od początku; póki jest ich mniej niż trzy, dalej zostają karty „Wkrótce”.
  const wolne = [...document.querySelectorAll('.praca-pusta')].slice(DANE.portfolio.length)
  znajdz('#portfolio-opis').textContent = wolne.length ? 'Pierwsza realizacja już jest, kolejne pojawią się wkrótce.' : 'Wybrane realizacje.'
  znajdz('#prace').replaceChildren(...DANE.portfolio.map((p) => el(p.adres ? 'a' : 'div',
    !p.adres ? { class: 'praca' } : p.adres.startsWith('#') ? { class: 'praca', href: p.adres } : { class: 'praca', href: p.adres, target: '_blank', rel: 'noopener' },
    el('img', { src: p.obraz, alt: `Zrzut strony: ${p.nazwa}`, loading: 'lazy', width: 1280, height: 800 }),
    el('h3', {}, p.nazwa), el('p', { class: 'praca-rodzaj' }, p.rodzaj), el('p', {}, p.opis))), ...wolne)
}

// ---------- kontakt ----------
const { email, telefon, linkedin, github } = DANE.kontakt
const IKONY = { // Lucide
  list: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />',
  telefon: '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />',
  strzalka: '<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />',
  odnosnik: '<path d="M7 7h10v10" /><path d="M7 17 17 7" />',
}
function ikona(nazwa) {
  const wzor = document.createElement('template')
  wzor.innerHTML = `<svg class="ikona" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKONY[nazwa]}</svg>`
  return wzor.content.firstChild
}
const kontakty = [
  email && [`mailto:${email}`, email, 'list'],
  telefon && [`tel:${telefon.replace(/[^+\d]/g, '')}`, telefon, 'telefon'],
  linkedin && [linkedin, 'LinkedIn', 'odnosnik'],
  github && [github, 'GitHub', 'odnosnik'],
].filter(Boolean)
if (kontakty.length) znajdz('#kontakt-dane').replaceChildren(...kontakty.map(([href, tekst, znak]) =>
  el('a', { class: 'kontakt-wiersz', href }, ikona(znak), el('span', {}, tekst), ikona('strzalka'))))

if (telefon) { // przycisk telefonu na pasku, widoczny na małych ekranach
  znajdz('.zadzwon').href = `tel:${telefon.replace(/[^+\d]/g, '')}`
  znajdz('.zadzwon').setAttribute('aria-label', `Zadzwoń: ${telefon}`)
  znajdz('.zadzwon').hidden = false
}

// ---------- formularz ----------
const formularz = znajdz('#formularz')
const klucz = DANE.formularz?.klucz
const wyslij = formularz.querySelector('button')
const wynik = formularz.querySelector('.wynik')
const napisPrzycisku = klucz ? 'Wyślij wiadomość' : 'Przygotuj wiadomość'

/** Adres mailto: z gotowym tematem i treścią. */
function adresMaila(d) {
  const tresc = [d.message, '', d.name, d.email, d.phone].filter((w, i) => w || i === 1).join('\r\n')
  return `mailto:${email}?subject=${encodeURIComponent(`Zapytanie ze strony: ${d.temat}`)}&body=${encodeURIComponent(tresc)}`
}
function pokazWynik(blad, ...tresc) { wynik.classList.toggle('blad', blad); wynik.replaceChildren(...tresc) }

if (email || klucz) {
  formularz.hidden = false
  wyslij.textContent = napisPrzycisku
  znajdz('#formularz-opis').textContent = klucz
    ? 'Dane z formularza posłużą tylko do odpowiedzi na Twoją wiadomość. Wysyła je usługa Web3Forms.'
    : 'Otworzy się Twój program pocztowy z gotową wiadomością. Wystarczy, że klikniesz „Wyślij”.'
}
// Kliknięty kafelek oferty od razu ustawia temat w formularzu.
document.querySelectorAll('[data-temat]').forEach((a) => a.addEventListener('click', () => { formularz.temat.value = a.dataset.temat }))

formularz.addEventListener('submit', async (e) => {
  e.preventDefault()
  const d = Object.fromEntries(new FormData(formularz))
  if (!klucz) {
    location.href = adresMaila(d)
    pokazWynik(false, 'Wiadomość jest gotowa w Twojej poczcie. Jeśli nic się nie otworzyło, napisz na ', email, '.')
    return
  }
  wyslij.disabled = true
  wyslij.textContent = 'Wysyłam…'
  pokazWynik(false)
  try {
    const odp = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...d, access_key: klucz, subject: `Zapytanie ze strony: ${d.temat}`, from_name: 'Strona wizytówka' }),
      signal: AbortSignal.timeout?.(15000),
    })
    if (!odp.ok || !(await odp.json()).success) throw new Error(`Odpowiedź ${odp.status}`)
    formularz.reset()
    pokazWynik(false, 'Dziękuję, wiadomość została wysłana. Odpowiedź przyjdzie na podany e-mail.')
  } catch { // treść zostaje w polach, nic nie ginie
    pokazWynik(true, 'Nie udało się wysłać. Spróbuj ponownie', ...(email ? [' albo ', el('a', { href: adresMaila(d) }, 'wyślij tę wiadomość ze swojej poczty')] : []), '.')
  }
  wyslij.disabled = false
  wyslij.textContent = napisPrzycisku
})

znajdz('#rok').textContent = new Date().getFullYear()

// ---------- pomiar: ile trwało wczytanie i ile waży ta strona ----------
addEventListener('load', () => setTimeout(() => {
  const strona = performance.getEntriesByType('navigation')[0]
  const rozmiary = [strona, ...performance.getEntriesByType('resource')].map((z) => z?.encodedBodySize ?? 0)
  // Pokazujemy tylko pełny pomiar. Z dysku (dwuklik) przeglądarka nie podaje rozmiarów plików.
  if (!location.protocol.startsWith('http') || rozmiary.length < 2 || rozmiary.includes(0)) return
  const bajty = rozmiary.reduce((suma, b) => suma + b, 0)
  const liczba = (n, miejsca) => n.toLocaleString('pl-PL', { minimumFractionDigits: miejsca, maximumFractionDigits: miejsca })
  const czas = Math.max(strona.loadEventStart / 1000, 0.01)
  const pokaz = (ulamek) => { // 1 = pełny wynik
    znajdz('#pomiar-czas').textContent = `${liczba(czas * ulamek, 2)} s`
    znajdz('#pomiar-waga').textContent = `${liczba(bajty / 1024 * ulamek, 0)} KB`
  }
  pokaz(1)
  znajdz('#pomiar-opis').textContent = 'Nikt nie lubi czekać. Te liczby zmierzyła przed chwilą Twoja przeglądarka, na tej stronie.'
  znajdz('#pomiar').hidden = false
  if (ruch) gdyWidac(znajdz('#pomiar'), () => { // liczby dobiegają do wyniku
    const start = performance.now()
    const krok = (t) => { const u = Math.min(Math.max((t - start) / 1100, 0), 1); pokaz(1 - (1 - u) ** 3); if (u < 1) requestAnimationFrame(krok) }
    requestAnimationFrame(krok)
  })
}, 600)) // chwila przerwy: rozmiary plików pojawiają się dopiero po wczytaniu
