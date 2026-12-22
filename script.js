const CORES_MESA = {
  "São Miguel Arcanjo": "#2d5a88",
  "Ganesha": "#b85d19",
  "Saint Germain": "#5b3a8c",
  "Seu Zé Pelintra": "#7a232b"
};

const CHAKRAS_CONFIG = [
  { id: "base", nome: "Base", cor: "#c62828", fundo: "#fdeaea", padrao: 75, ativo: true },
  { id: "sacral", nome: "Sacral", cor: "#ef6c00", fundo: "#fff3e6", padrao: 80, ativo: true },
  { id: "plexo", nome: "Plexo", cor: "#d4a017", fundo: "#fffbe6", padrao: 85, ativo: true },
  { id: "cardiaco", nome: "Cardíaco", cor: "#2e7d32", fundo: "#ebf7ed", padrao: 90, ativo: true },
  { id: "laringeo", nome: "Laríngeo", cor: "#0288d1", fundo: "#e6f5fc", padrao: 82, ativo: true },
  { id: "frontal", nome: "Frontal", cor: "#3949ab", fundo: "#eceefa", padrao: 86, ativo: true },
  { id: "coronario", nome: "Coronário", cor: "#7b1fa2", fundo: "#f6eafc", padrao: 92, ativo: true }
];

const estadoChakras = CHAKRAS_CONFIG.map((c) => ({
  ...c,
  valor: c.padrao
}));

const $ = (id) => document.getElementById(id);

function clamp(n, min, max) {
  const num = Number(n);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function formatarData(iso) {
  if (!iso) return "A definir";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function carregarImagem(inputId, imgId) {
  const file = $(inputId)?.files?.[0];
  const img = $(imgId);
  if (!img) return;
  if (!file) {
    img.src = "";
    img.classList.add("oculto");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    img.src = reader.result;
    img.classList.remove("oculto");
  };
  reader.readAsDataURL(file);
}

function montarControlesChakras() {
  const container = $("chakrasControles");
  if (!container) return;

  container.innerHTML = estadoChakras.map((c) => `
    <div class="chakra-item ${c.ativo ? "" : "inativo"}" data-chakra-row="${c.id}">
      <label class="chakra-check">
        <input type="checkbox" class="chakra-toggle" data-id="${c.id}" ${c.ativo ? "checked" : ""} />
        <span class="legenda-dot" style="background:${c.cor}"></span>
        <span>${c.nome}</span>
      </label>
      <div class="chakra-valores">
        <input
          type="range"
          min="0"
          max="100"
          value="${c.valor}"
          data-id="${c.id}"
          class="chakra-range"
          ${c.ativo ? "" : "disabled"}
        />
        <input
          type="number"
          min="0"
          max="100"
          value="${c.valor}"
          data-id="${c.id}"
          class="chakra-num"
          ${c.ativo ? "" : "disabled"}
        />
      </div>
    </div>
  `).join("");

  container.querySelectorAll(".chakra-toggle").forEach((chk) => {
    chk.addEventListener("change", (e) => {
      const id = e.target.dataset.id;
      const item = estadoChakras.find((c) => c.id === id);
      if (!item) return;
      item.ativo = e.target.checked;

      const row = container.querySelector(`[data-chakra-row="${id}"]`);
      if (row) {
        row.classList.toggle("inativo", !item.ativo);
        row.querySelector(".chakra-range").disabled = !item.ativo;
        row.querySelector(".chakra-num").disabled = !item.ativo;
      }
      atualizar();
    });
  });

  container.querySelectorAll(".chakra-range, .chakra-num").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const id = e.target.dataset.id;
      const item = estadoChakras.find((c) => c.id === id);
      if (!item) return;

      const valor = clamp(e.target.value, 0, 100);
      item.valor = valor;

      const row = container.querySelector(`[data-chakra-row="${id}"]`);
      if (row) {
        row.querySelector(".chakra-range").value = valor;
        row.querySelector(".chakra-num").value = valor;
      }
      atualizar();
    });
  });
}

function obterChakrasAtivos() {
  return estadoChakras.filter((c) => c.ativo);
}

function renderComparativo(antes, depois, cor) {
  const svg = $("svgComparativo");
  if (!svg) return;

  const wAntes = (antes / 100) * 500;
  const wDepois = (depois / 100) * 500;

  svg.innerHTML = `
    <text x="0" y="34" font-size="14" font-weight="700" fill="#5d5670">Antes</text>
    <rect x="82" y="15" width="500" height="28" rx="14" fill="#efeaf6" />
    <rect x="82" y="15" width="${wAntes}" height="28" rx="14" fill="#9a8fb0" />
    <text x="598" y="35" font-size="15" font-weight="800" fill="#1e192b">${antes}%</text>

    <text x="0" y="90" font-size="14" font-weight="700" fill="#5d5670">Depois</text>
    <rect x="82" y="71" width="500" height="28" rx="14" fill="#efeaf6" />
    <rect x="82" y="71" width="${wDepois}" height="28" rx="14" fill="${cor}" />
    <text x="598" y="91" font-size="15" font-weight="800" fill="${cor}">${depois}%</text>
  `;
}

function renderChakras(lista) {
  const bloco = $("blocoChakras");
  const svg = $("svgChakras");
  const legenda = $("legendaChakras");
  if (!bloco || !svg || !legenda) return;

  if (!lista.length) {
    bloco.classList.add("oculto");
    svg.innerHTML = "";
    legenda.innerHTML = "";
    return;
  }

  bloco.classList.remove("oculto");

  const totalW = 648;
  const qtd = lista.length;
  const gap = qtd === 1 ? 0 : Math.min(28, Math.max(12, Math.floor(180 / qtd)));
  const barW = Math.max(46, Math.min(76, Math.floor((totalW - gap * (qtd - 1)) / qtd)));
  const larguraUsada = qtd * barW + (qtd - 1) * gap;
  const inicioX = Math.max(16, (680 - larguraUsada) / 2);

  const baseY = 158;
  const maxH = 126;

  svg.innerHTML = lista.map((c, idx) => {
    const x = inicioX + idx * (barW + gap);
    const h = (c.valor / 100) * maxH;
    const y = baseY - h;
    return `
      <rect x="${x}" y="${baseY - maxH}" width="${barW}" height="${maxH}" rx="9" fill="${c.fundo}" />
      <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="9" fill="${c.cor}" />
      <text x="${x + barW / 2}" y="${Math.max(16, y - 8)}" text-anchor="middle" font-size="12" font-weight="800" fill="${c.cor}">${c.valor}%</text>
      <text x="${x + barW / 2}" y="${baseY + 24}" text-anchor="middle" font-size="12" font-weight="700" fill="#3a334a">${c.nome}</text>
    `;
  }).join("");

  legenda.innerHTML = lista.map((c) => `
    <span class="legenda-item">
      <span class="legenda-dot" style="background:${c.cor}"></span>
      ${c.nome}: ${c.valor}%
    </span>
  `).join("");
}

function atualizar() {
  const mesa = $("mesa").value;
  const cor = CORES_MESA[mesa] || "#563585";
  document.documentElement.style.setProperty("--mesa", cor);

  const marca = $("marca").value.trim();
  const antes = clamp($("antes").value, 0, 100);
  const depois = clamp($("depois").value, 0, 100);

  $("outMarca").textContent = marca || "Relatório de Mesa Radiônica";
  $("outAssinaturaTexto").textContent = marca
    ? `Gratidão pela confiança no trabalho de ${marca}.`
    : "Gratidão pela confiança no atendimento.";

  $("outMesa").textContent = mesa;
  $("outModalidade").textContent = $("modalidade").value;
  $("outData").textContent = formatarData($("dataSessao").value);
  $("outCliente").textContent = $("cliente").value.trim() || "Participante / Intenção";
  $("outOracaoInicial").textContent = $("oracaoInicial").value.trim();
  $("outTemas").textContent = $("temas").value.trim();
  $("outGraficos").textContent = $("graficos").value.trim();

  $("outAntes").textContent = `${antes}%`;
  $("outDepois").textContent = `${depois}%`;
  $("outMotivoAntes").textContent = $("motivoAntes").value.trim() || "Leitura inicial registada antes do alinhamento.";
  $("outMotivoDepois").textContent = $("motivoDepois").value.trim() || "Resposta energética após os comandos.";

  $("outOracaoFinal").textContent = $("oracaoFinal").value.trim();
  $("outVideo").textContent = $("videoRef").value.trim() || "Áudio/vídeo encaminhado separadamente no WhatsApp.";

  renderComparativo(antes, depois, cor);
  renderChakras(obterChakrasAtivos());
}

async function baixarPdfA4() {
  atualizar();
  const status = $("status");

  if (!window.html2canvas || !window.jspdf?.jsPDF) {
    window.print();
    return;
  }

  status.textContent = "A gerar PDF A4 sem cortes...";

  const original = $("relatorio");
  const wrap = document.createElement("div");
  wrap.style.cssText = "position:fixed;left:-99999px;top:0;width:794px;background:#ffffff;";

  const clone = original.cloneNode(true);
  clone.style.cssText = "width:794px;margin:0;border-radius:0;box-shadow:none;padding:24px 30px;";
  wrap.appendChild(clone);
  document.body.appendChild(wrap);

  try {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

    const pageW = 210;
    const pageH = 297;
    const margin = 8;
    const contentW = pageW - margin * 2;
    const contentH = pageH - margin * 2;
    const gapMm = 3;

    const blocos = Array.from(clone.children).filter((el) => el.offsetHeight > 0);
    let yAtual = margin;
    let pagina = 1;

    for (let i = 0; i < blocos.length; i++) {
      const el = blocos[i];
      const canvas = await html2canvas(el, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        windowWidth: 794
      });

      const alturaMm = (canvas.height * contentW) / canvas.width;

      if (i > 0 && yAtual + alturaMm > margin + contentH) {
        pdf.addPage();
        pagina++;
        yAtual = margin;
      }

      const imgData = canvas.toDataURL("image/jpeg", 0.96);
      pdf.addImage(imgData, "JPEG", margin, yAtual, contentW, alturaMm);
      yAtual += alturaMm + gapMm;
    }

    const mesaSlug = $("mesa").value.toLowerCase().replace(/\s+/g, "-");
    const nome = `relatorio-${mesaSlug}-${$("dataSessao").value || "sessao"}.pdf`;
    pdf.save(nome);
    status.textContent = `PDF transferido (${pagina} pág.): ${nome}`;
  } finally {
    wrap.remove();
  }
}

$("btnTodosChakras")?.addEventListener("click", () => {
  estadoChakras.forEach((c) => { c.ativo = true; });
  montarControlesChakras();
  atualizar();
});

$("btnLimparChakras")?.addEventListener("click", () => {
  estadoChakras.forEach((c) => { c.ativo = false; });
  montarControlesChakras();
  atualizar();
});

$("btnZerarChakras")?.addEventListener("click", () => {
  estadoChakras.forEach((c) => { c.valor = 0; });
  montarControlesChakras();
  atualizar();
});

$("logoInput")?.addEventListener("change", () => carregarImagem("logoInput", "outLogo"));
$("iconeMesaInput")?.addEventListener("change", () => carregarImagem("iconeMesaInput", "outIconeMesa"));
$("btnPdf")?.addEventListener("click", baixarPdfA4);
$("btnPrint")?.addEventListener("click", () => { atualizar(); window.print(); });

$("btnWhats")?.addEventListener("click", async () => {
  atualizar();
  const marca = $("marca").value.trim();
  const tituloWhats = marca ? `*${marca}* — Mesa *${$("mesa").value}*` : `Mesa *${$("mesa").value}*`;
  const ativos = obterChakrasAtivos();
  const linhaChakras = ativos.length
    ? `Chakras: ${ativos.map((c) => `${c.nome} ${c.valor}%`).join(" | ")}`
    : "Chakras: não destacados nesta sessão";

  const texto = [
    tituloWhats,
    `Data: ${$("outData").textContent} | ${$("modalidade").value}`,
    `Energia: ${$("outAntes").textContent} (${$("outMotivoAntes").textContent}) → ${$("outDepois").textContent} (${$("outMotivoDepois").textContent})`,
    linhaChakras,
    `Gráficos: ${$("outGraficos").textContent}`,
    `Áudio/Vídeo: ${$("outVideo").textContent}`
  ].join("\n");

  try {
    await navigator.clipboard.writeText(texto);
    $("status").textContent = "Resumo copiado para o WhatsApp!";
  } catch {
    $("status").textContent = "Não foi possível copiar automaticamente.";
  }
});

$("dataSessao").value = new Date().toISOString().slice(0, 10);
document.querySelectorAll("input:not([type='file']):not(.chakra-toggle):not(.chakra-range):not(.chakra-num), select, textarea").forEach((el) => {
  el.addEventListener("input", atualizar);
  el.addEventListener("change", atualizar);
});

montarControlesChakras();
atualizar();