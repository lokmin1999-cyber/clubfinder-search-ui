const DATA = [
  {n:"Club Atlético Norte", c:"clubes", m:"Fútbol · Barrio Norte"},
  {n:"Club Náutico del Sur", c:"clubes", m:"Vela y remo · Puerto"},
  {n:"Club de Tenis La Loma", c:"clubes", m:"Tenis · 8 canchas"},
  {n:"Club Deportivo Central", c:"clubes", m:"Multideporte · Centro"},
  {n:"Fútbol", c:"deportes", m:"Equipos y ligas"},
  {n:"Natación", c:"deportes", m:"Piscina olímpica"},
  {n:"Básquet", c:"deportes", m:"Ligas juveniles"},
  {n:"Tenis", c:"deportes", m:"Individual y dobles"},
  {n:"Yoga al aire libre", c:"actividades", m:"Sábados 9:00"},
  {n:"Escuela de verano", c:"actividades", m:"Niños de 6 a 12 años"},
  {n:"Torneo relámpago", c:"actividades", m:"Domingo · Inscripción abierta"},
  {n:"Running en grupo", c:"actividades", m:"Martes y jueves 19:00"},
];
const LABEL = {clubes:"club", deportes:"deporte", actividades:"actividad"};
const $ = s => document.querySelector(s);
const q = $("#q"), list = $("#list"), results = $("#results"), bolt = $("#bolt"), tabs = [...document.querySelectorAll(".tab")];
let cat = null;

const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function highlight(text, term){
  if(!term) return esc(text);
  const i = norm(text).indexOf(norm(term));
  if(i < 0) return esc(text);
  return esc(text.slice(0,i)) + "<mark>" + esc(text.slice(i, i+term.length)) + "</mark>" + esc(text.slice(i+term.length));
}

function render(items, term=""){
  if(!items.length){
    list.innerHTML = `<li class="empty">Sin resultados. Prueba con otra palabra o categoría.</li>`;
  } else {
    list.innerHTML = items.map((d,i) => `
      <li class="item" style="animation-delay:${i*40}ms" tabindex="0" data-name="${esc(d.n)}">
        <span class="item__dot">${esc(d.n[0])}</span>
        <span><div class="item__name">${highlight(d.n, term)}</div><div class="item__meta">${esc(d.m)}</div></span>
      </li>`).join("");
  }
  results.classList.add("open");
}

function search(){
  const term = q.value.trim();
  if(!term && !cat){ results.classList.remove("open"); return; }
  render(DATA.filter(d => (!cat || d.c === cat) && (!term || norm(d.n + " " + d.m).includes(norm(term)))), term);
}

tabs.forEach(t => t.addEventListener("click", () => {
  const on = t.getAttribute("aria-selected") === "true";
  tabs.forEach(x => x.setAttribute("aria-selected", "false"));
  cat = on ? null : t.dataset.cat;
  if(cat) t.setAttribute("aria-selected", "true");
  q.placeholder = cat ? `Busca por ${LABEL[cat]}` : "Busca por club, deporte o actividad";
  search();
}));

q.addEventListener("input", search);

$("#searchForm").addEventListener("submit", e => {
  e.preventDefault();
  bolt.classList.remove("zap"); void bolt.offsetWidth; bolt.classList.add("zap");
  // Búsqueda rápida: sin texto, muestra sugerencias aleatorias
  if(!q.value.trim()){
    const pool = DATA.filter(d => !cat || d.c === cat).sort(() => Math.random() - .5).slice(0, 4);
    render(pool);
  } else search();
});

list.addEventListener("click", e => {
  const it = e.target.closest(".item"); if(!it) return;
  q.value = it.dataset.name; search(); q.focus();
});
list.addEventListener("keydown", e => { if(e.key === "Enter") e.target.click(); });
