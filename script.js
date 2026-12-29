// Pra mudar as categorias, é só editar esta lista.
const CATEGORIAS = [
  { nome: "Falou que ia pros Estados Unidos e não foi", desc: "Fez a despedida e tudo. Segue entre nós." },
  { nome: "Melhor Casal de 2026", desc: "Vale casal oficial, ficante enrolado e dupla que já devia ter se assumido.", campos: ["Um", "O outro"], junta: " + " },
  { nome: "PT do Ano", desc: "Quem mais deu perda total em 2026." },
  { nome: "Protagonista do Ano", desc: "O ano foi sobre essa pessoa. O resto foi figurante." },
  { nome: "Treta do Ano", desc: "A briga que rendeu mais assunto no grupo.", campos: ["Qual foi a treta?"] },
  { nome: "Fígado de Ferro", desc: "Bebeu o ano inteiro e continua de pé." },
  { nome: "Topa Tudo", desc: "Disse \"bora\" antes de saber pra onde." },
  { nome: "Inimigo do Fim", desc: "O rolê acabou faz três horas e ele quer saber do after." },
  { nome: "Sumida do Ano", desc: "Visualizou em fevereiro. Estamos aguardando." },
  { nome: "Chato do Ano", desc: "A gente ama. Mas é chato." },
  { nome: "Planta do Ano", desc: "Foi em tudo e não fez nada. Só faltou regar." },
  { nome: "Migué de Ouro", desc: "O \"tô chegando\" que ainda nem tomou banho." },
  { nome: "Emocionado do Ano", desc: "Duas conversas e já tava escolhendo o nome dos filhos." },
  { nome: "Recaída do Ano", desc: "Jurou que nunca mais. Voltou. Várias vezes." },
  { nome: "Pérola do Ano", desc: "A frase mais absurda dita no GBG.", campos: ["Quem falou", "O que falou"], junta: ": " },
  { nome: "Caloteiro do Ano", desc: "\"Te faço o pix amanhã\", disse em março." },
  { nome: "História do Ano", desc: "O perrengue que vai ser contado até 2050.", campos: ["Qual foi a história?"] },
  { nome: "Rosca de Ouro", desc: "O prêmio máximo. A lenda do GBG em 2026.", final: true },
];
const CHAVE = "rosca-de-ouro-2026-v2";
const $ = (id) => document.getElementById(id);
const form = $("form");

CATEGORIAS.forEach((c, i) => {
  const li = document.createElement("li");
  li.className = "categoria" + (c.final ? " final" : "");
  li.innerHTML = `<span class="numero" aria-hidden="true">${i + 1}</span><div><h2>${c.nome}</h2><p>${c.desc}</p></div><div class="campos"></div>`;
  (c.campos || ["Seu voto"]).forEach((rotulo, j) => {
    const input = document.createElement("input");
    input.name = `c${i}_${j}`;
    input.placeholder = rotulo;
    input.maxLength = 140;
    input.setAttribute("aria-label", `${c.nome}: ${rotulo}`);
    li.querySelector(".campos").append(input);
  });
  $("categorias").append(li);
});

const voto = (i) =>
  (CATEGORIAS[i].campos || [""])
    .map((_, j) => form.elements[`c${i}_${j}`].value.trim())
    .filter(Boolean)
    .join(CATEGORIAS[i].junta || "");

function atualizar() {
  let total = 0;
  document.querySelectorAll(".categoria").forEach((li, i) => {
    const votou = Boolean(voto(i));
    li.classList.toggle("votada", votou);
    total += votou;
  });
  $("contador").textContent = `${total} de ${CATEGORIAS.length} votos`;
  return total;
}

// Os votos ficam salvos só no aparelho de quem votou.
try {
  const salvo = JSON.parse(localStorage.getItem(CHAVE)) || {};
  for (const [nome, valor] of Object.entries(salvo)) {
    if (form.elements[nome]) form.elements[nome].value = valor;
  }
} catch {}
const salvar = () => {
  try { localStorage.setItem(CHAVE, JSON.stringify(Object.fromEntries(new FormData(form)))); } catch {}
};

form.addEventListener("input", () => { atualizar(); salvar(); });
form.addEventListener("submit", (e) => e.preventDefault());

$("limpar").addEventListener("click", () => {
  if (!confirm("Apagar todos os seus votos?")) return;
  form.reset();
  atualizar();
  salvar();
});

$("enviar").addEventListener("click", () => {
  if (!atualizar()) {
    $("contador").textContent = "Vota em alguém primeiro";
    form.elements.c0_0.focus();
    return;
  }
  const eleitor = form.elements.eleitor.value.trim();
  const linhas = CATEGORIAS.map((c, i) => `*${i + 1}. ${c.nome}:* ${voto(i) || "sem voto"}`);
  const titulo = "🍩 *ROSCA DE OURO 2026* 🏆" + (eleitor ? `\nVotos de ${eleitor}` : "");
  const texto = [titulo, "", ...linhas].join("\n");
  window.open("https://wa.me/?text=" + encodeURIComponent(texto), "_blank", "noopener");
});

// Cobertura ondulada e granulado da rosca.
const ponto = (r, a) => `${(200 + r * Math.cos(a)).toFixed(1)} ${(193 + r * Math.sin(a)).toFixed(1)}`;
const onda = (base, amp, n) =>
  "M" + Array.from({ length: 180 }, (_, k) => {
    const a = (k / 180) * Math.PI * 2;
    return ponto(base + amp * Math.sin(a * n) + amp * 0.5 * Math.sin(a * 5 + 1), a);
  }).join("L") + "Z";
$("cobertura").setAttribute("d", onda(170, 6, 11) + onda(72, 4, 7));
const cores = ["#fff6df", "#ffc42e", "#4a1024", "#3fb8a5"];
$("granulado").innerHTML = Array.from({ length: 46 }, (_, k) => {
  const a = k * 2.39996;
  const [x, y] = ponto(90 + ((k * 29) % 63), a).split(" ");
  return `<rect x="${x - 9}" y="${y - 3}" width="18" height="6.5" rx="3.2" fill="${cores[k % 4]}" transform="rotate(${(k * 67) % 180} ${x} ${y})"/>`;
}).join("");
atualizar();
