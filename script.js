const CORES_MESA = {
  "São Miguel Arcanjo": "#2d5a88",
  "Ganesha": "#b85d19",
  "Saint Germain": "#5b3a8c",
  "Seu Zé Pelintra": "#7a232b"
};

const CHAKRAS_CONFIG = [
  { nome: "Base", cor: "#c62828", fundo: "#fdeaea" },
  { nome: "Sacral", cor: "#ef6c00", fundo: "#fff3e6" },
  { nome: "Plexo", cor: "#d4a017", fundo: "#fffbe6" },
  { nome: "Cardíaco", cor: "#2e7d32", fundo: "#ebf7ed" },
  { nome: "Laríngeo", cor: "#0288d1", fundo: "#e6f5fc" },
  { nome: "Frontal", cor: "#3949ab", fundo: "#eceefa" },
  { nome: "Coronário", cor: "#7b1fa2", fundo: "#f6eafc" }
];

const $ = (id) => document.getElementById(id);

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function formatarData(iso) {
  if (!iso) return "A definir";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function carregarImagem(inputId, imgId) {
  const file = $(inputId).files?.[0];
  const img = $(imgId);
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

function parseChakras(texto) {
  const partes = texto.split(",").map((s) => s.trim()).filter(Boolean);
  return CHAKRAS_CONFIG.map((cfg, i) => {
    const raw = partes[i] || "";
    const num = Number((raw.split(":")[1] ?? raw).replace(/[^\d.]/g, ""));
    return {
      ...cfg,
      valor: Number.isFinite(num) && raw ? clamp(num, 0, 100) : 75
    };
  });
}

function renderComparativo(antes, depois, cor) {
  const svg = $("svgComparativo");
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
  const svg = $("svgChakras");
  const barW = 66;
  const gap = 28;
  const baseY = 158;
  const maxH = 126;

  svg.innerHTML = lista.map((c, idx) => {
    const x = 16 + idx * (barW + gap);
    const h = (c.valor / 100) * maxH;
    const y = baseY - h;
    return `
      <rect x="${x}" y="${baseY - maxH}" width="${barW}" height="${maxH}" rx="9" fill="${c.fundo}" />
      <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="9" fill="${c.cor}" />
      <text x="${x + barW / 2}" y="${y - 8}" text-anchor="middle" font-size="12" font-weight="800" fill="${c.cor}">${c.valor}%</text>
      <text x="${x + barW / 2}" y="${baseY + 24}" text-anchor="middle" font-size="12" font-weight="700" fill="#3a334a">${c.nome}</text>
    `;
  }).join("");

  $("legendaChakras").innerHTML = lista.map((c) => `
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
  const antes = clamp(Number($("antes").value || 0), 0, 100);
  const depois = clamp(Number($("depois").value || 0), 0, 100);
  const delta = depois - antes;

  $("outMarca").textContent = marca || "Relatório de Mesa Radiónica";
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
  $("outDelta").textContent = `${delta >= 0 ? "+" : ""}${delta} pp`;
  $("outMotivoAntes").textContent = $("motivoAntes").value.trim() || "Leitura inicial registada antes do alinhamento.";
  $("outMotivoDepois").textContent = $("motivoDepois").value.trim() || "Resposta energética após os comandos.";

  $("outOracaoFinal").textContent = $("oracaoFinal").value.trim();
  $("outVideo").textContent = $("videoRef").value.trim() || "Áudio/vídeo encaminhado separadamente no WhatsApp.";

  renderComparativo(antes, depois, cor);
  renderChakras(parseChakras($("chakrasDados").value));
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

$("logoInput").addEventListener("change", () => carregarImagem("logoInput", "outLogo"));
$("iconeMesaInput").addEventListener("change", () => carregarImagem("iconeMesaInput", "outIconeMesa"));
$("btnPdf").addEventListener("click", baixarPdfA4);
$("btnPrint").addEventListener("click", () => { atualizar(); window.print(); });

$("btnWhats").addEventListener("click", async () => {
  atualizar();
  const marca = $("marca").value.trim();
  const tituloWhats = marca ? `*${marca}* — Mesa *${$("mesa").value}*` : `Mesa *${$("mesa").value}*`;
  const texto = [
    tituloWhats,
    `Data: ${$("outData").textContent} | ${$("modalidade").value}`,
    `Energia: ${$("outAntes").textContent} (${$("outMotivoAntes").textContent}) → ${$("outDepois").textContent} (${$("outMotivoDepois").textContent})`,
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
document.querySelectorAll("input:not([type='file']), select, textarea").forEach((el) => {
  el.addEventListener("input", atualizar);
  el.addEventListener("change", atualizar);
});

atualizar();