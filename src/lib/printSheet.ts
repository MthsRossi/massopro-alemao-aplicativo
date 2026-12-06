import type { Sequencia } from "./types";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function triggerCleanIframePrint(html: string) {
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  const runPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.addEventListener("afterprint", cleanup, { once: true });
      iframe.contentWindow?.print();
      setTimeout(cleanup, 60000);
    } catch {
      cleanup();
    }
  };

  if (doc.readyState === "complete") {
    setTimeout(runPrint, 120);
  } else {
    iframe.onload = () => setTimeout(runPrint, 120);
  }
}

const BASE_PRINT_STYLES = `
  @page {
    size: A4 portrait;
    margin: 14mm 15mm;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #141815;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 11pt;
    line-height: 1.48;
  }
  .sheet {
    width: 100%;
    max-width: 100%;
  }
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2px solid #1f2922;
    padding-bottom: 8px;
    margin-bottom: 14px;
  }
  .brand {
    font-size: 13pt;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #141815;
  }
  .brand span {
    color: #9c7a24;
  }
  .doc-meta {
    font-size: 8.5pt;
    color: #556159;
    text-align: right;
  }
  .badges {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 8px;
  }
  .badge {
    display: inline-block;
    border: 1px solid #c9d1cb;
    background: #f5f7f5;
    color: #1f2922;
    border-radius: 999px;
    padding: 2px 10px;
    font-size: 8.5pt;
    font-weight: 700;
  }
  .badge-primary {
    border-color: #9c7a24;
    background: #fbf6e8;
    color: #6b5111;
  }
  h1 {
    margin: 0 0 12px 0;
    font-size: 18pt;
    line-height: 1.2;
    font-weight: 800;
    color: #111512;
  }
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    border: 1px solid #d4dcd6;
    background: #f8faf8;
    border-radius: 8px;
    padding: 10px 12px;
    margin-bottom: 16px;
  }
  .meta-item small {
    display: block;
    font-size: 7.5pt;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #5c6860;
    margin-bottom: 2px;
  }
  .meta-item strong {
    font-size: 10pt;
    color: #141815;
  }
  .section {
    margin-bottom: 15px;
    break-inside: avoid;
  }
  .section-steps {
    margin-bottom: 15px;
  }
  h2 {
    margin: 0 0 7px 0;
    font-size: 9pt;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #7c5e14;
    border-bottom: 1px solid #e4e8e5;
    padding-bottom: 4px;
  }
  p {
    margin: 0;
    font-size: 10pt;
    color: #1f2722;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip {
    display: inline-block;
    border: 1px solid #cfd8d1;
    background: #ffffff;
    border-radius: 6px;
    padding: 4px 9px;
    font-size: 9pt;
    font-weight: 600;
    color: #1f2922;
  }
  ol.steps {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  ol.steps li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    border: 1px solid #dfe5e0;
    background: #fbfcfb;
    border-radius: 7px;
    padding: 8px 10px;
    margin-bottom: 7px;
    font-size: 9.8pt;
    break-inside: avoid;
  }
  .step-num {
    flex: 0 0 22px;
    height: 22px;
    border-radius: 999px;
    background: #1f2922;
    color: #ffffff;
    font-size: 8.5pt;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-top: 1px;
  }
  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    break-inside: avoid;
  }
  .box {
    border-radius: 8px;
    padding: 10px 12px;
    border: 1px solid #cfd8d1;
    background: #f8faf8;
  }
  .box-ind {
    border-color: #9ec5ae;
    background: #f4faf6;
  }
  .box-contra {
    border-color: #dfb0b0;
    background: #fdf6f6;
  }
  .box h3 {
    margin: 0 0 5px 0;
    font-size: 8.5pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .box-ind h3 { color: #1b6b43; }
  .box-contra h3 { color: #a12b2b; }
  .box p {
    font-size: 9.2pt;
    line-height: 1.45;
  }
  .field-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 10px;
  }
  .field {
    border: 1px solid #cfd8d1;
    border-radius: 7px;
    padding: 8px 10px;
    min-height: 44px;
    break-inside: avoid;
  }
  .field-wide {
    margin-bottom: 10px;
    min-height: 54px;
  }
  .field small {
    display: block;
    font-size: 7.5pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #556159;
    margin-bottom: 4px;
  }
  .field div {
    font-size: 10pt;
    color: #141815;
    white-space: pre-wrap;
  }
  .sign-row {
    margin-top: 24px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    break-inside: avoid;
  }
  .sign-line {
    border-top: 1px solid #333;
    padding-top: 5px;
    font-size: 8.5pt;
    color: #556159;
  }
  .footer {
    margin-top: 16px;
    padding-top: 8px;
    border-top: 1px solid #dde3de;
    display: flex;
    justify-content: space-between;
    font-size: 8pt;
    color: #67736b;
  }
`;

export function printProtocolSheet(sequence: Sequencia, isPt: boolean) {
  const locale = isPt ? "pt-BR" : "de-DE";
  const today = new Date().toLocaleDateString(locale);
  const L = isPt
    ? {
        docTitle: "Protocolo de Massagem",
        bonus: "Sequência Bônus",
        region: "Região corporal",
        audience: "Público-alvo",
        duration: "Duração",
        min: "min",
        goal: "Objetivo do tratamento",
        materials: "Materiais e óleos necessários",
        steps: "Passo a passo",
        indications: "Indicações",
        contraindications: "Contraindicações",
        footerLeft: "MassoPro · Biblioteca Digital de Massoterapia",
        printedOn: `Impresso em ${today}`,
      }
    : {
        docTitle: "Behandlungsprotokoll",
        bonus: "Bonus-Ablauf",
        region: "Körperregion",
        audience: "Zielgruppe",
        duration: "Dauer",
        min: "Min.",
        goal: "Behandlungsziel",
        materials: "Benötigte Hilfsmittel & Öle",
        steps: "Schritt-für-Schritt-Ablauf",
        indications: "Indikationen",
        contraindications: "Kontraindikationen",
        footerLeft: "MassoPro · Digitale Praxis-Bibliothek",
        printedOn: `Gedruckt am ${today}`,
      };

  const html = `<!doctype html>
<html lang="${isPt ? "pt-BR" : "de"}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(sequence.titulo)} — MassoPro</title>
  <style>${BASE_PRINT_STYLES}</style>
</head>
<body>
  <main class="sheet">
    <header class="topbar">
      <div class="brand">Masso<span>Pro</span></div>
      <div class="doc-meta">${escapeHtml(L.docTitle)} · ${escapeHtml(today)}</div>
    </header>

    <div class="badges">
      <span class="badge badge-primary">${escapeHtml(sequence.categoria)}</span>
      ${sequence.dificuldade ? `<span class="badge">${escapeHtml(sequence.dificuldade)}</span>` : ""}
      ${sequence.bonus ? `<span class="badge">${escapeHtml(L.bonus)}</span>` : ""}
    </div>

    <h1>${escapeHtml(sequence.titulo)}</h1>

    <section class="meta-grid">
      <div class="meta-item">
        <small>${escapeHtml(L.region)}</small>
        <strong>${escapeHtml(sequence.regiao)}</strong>
      </div>
      <div class="meta-item">
        <small>${escapeHtml(L.audience)}</small>
        <strong>${escapeHtml(sequence.publico)}</strong>
      </div>
      <div class="meta-item">
        <small>${escapeHtml(L.duration)}</small>
        <strong>${sequence.duracao} ${escapeHtml(L.min)}</strong>
      </div>
    </section>

    <section class="section">
      <h2>${escapeHtml(L.goal)}</h2>
      <p>${escapeHtml(sequence.objetivo)}</p>
    </section>

    <section class="section">
      <h2>${escapeHtml(L.materials)}</h2>
      <div class="chips">
        ${sequence.materiais.map((m) => `<span class="chip">${escapeHtml(m)}</span>`).join("")}
      </div>
    </section>

    <section class="section-steps">
      <h2>${escapeHtml(L.steps)}</h2>
      <ol class="steps">
        ${sequence.passos
          .map(
            (p, idx) =>
              `<li><span class="step-num">${idx + 1}</span><span>${escapeHtml(p)}</span></li>`,
          )
          .join("")}
      </ol>
    </section>

    <section class="two-col">
      <div class="box box-ind">
        <h3>${escapeHtml(L.indications)}</h3>
        <p>${escapeHtml(sequence.indicacoes)}</p>
      </div>
      <div class="box box-contra">
        <h3>${escapeHtml(L.contraindications)}</h3>
        <p>${escapeHtml(sequence.contraindicacoes)}</p>
      </div>
    </section>

    <footer class="footer">
      <span>${escapeHtml(L.footerLeft)}</span>
      <span>${escapeHtml(L.printedOn)}</span>
    </footer>
  </main>
</body>
</html>`;

  triggerCleanIframePrint(html);
}

export interface PrintableAnamnesisInput {
  clientName: string;
  age: string;
  occupation: string;
  mainComplaint: string;
  painLevel: number;
  medicalHistory: string;
  medications: string;
  allergies: string;
  goal: string;
}

export function printAnamnesisSheet(data: PrintableAnamnesisInput, isPt: boolean) {
  const locale = isPt ? "pt-BR" : "de-DE";
  const today = new Date().toLocaleDateString(locale);
  const L = isPt
    ? {
        title: "Ficha de Anamnese",
        subtitle: "Avaliação Clínica de Massoterapia",
        name: "Nome do cliente",
        age: "Idade",
        occupation: "Profissão e rotina",
        pain: "Intensidade da dor (0 a 10)",
        complaint: "Queixa principal e região afetada",
        history: "Doenças prévias / Cirurgias / Trombose",
        meds: "Medicamentos e alergias (óleos / látex)",
        allergies: "Alergias / Observações especiais",
        goal: "Objetivo combinado do tratamento",
        signClient: "Data e assinatura do cliente",
        signTherapist: "Assinatura do profissional",
        footerLeft: "MassoPro · Ficha de Anamnese",
      }
    : {
        title: "Anamnesebogen",
        subtitle: "Klinische Erstaufnahme für Massagebehandlungen",
        name: "Name des Klienten",
        age: "Alter",
        occupation: "Beruf & Alltag",
        pain: "Schmerzintensität (0 bis 10)",
        complaint: "Hauptanliegen & betroffene Region",
        history: "Vorerkrankungen / OPs / Thrombose",
        meds: "Medikamente & Allergien (Öle / Latex)",
        allergies: "Allergien / Besondere Hinweise",
        goal: "Gemeinsames Behandlungsziel",
        signClient: "Datum & Unterschrift Klient/in",
        signTherapist: "Unterschrift Behandler/in",
        footerLeft: "MassoPro · Anamnesebogen",
      };

  const val = (s: string) => (s.trim() ? escapeHtml(s.trim()) : "&nbsp;");

  const html = `<!doctype html>
<html lang="${isPt ? "pt-BR" : "de"}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(L.title)} — MassoPro</title>
  <style>${BASE_PRINT_STYLES}</style>
</head>
<body>
  <main class="sheet">
    <header class="topbar">
      <div class="brand">Masso<span>Pro</span></div>
      <div class="doc-meta">${escapeHtml(L.subtitle)} · ${escapeHtml(today)}</div>
    </header>

    <h1>${escapeHtml(L.title)}</h1>

    <div class="field-grid">
      <div class="field"><small>${escapeHtml(L.name)}</small><div>${val(data.clientName)}</div></div>
      <div class="field"><small>${escapeHtml(L.age)}</small><div>${val(data.age)}</div></div>
      <div class="field"><small>${escapeHtml(L.occupation)}</small><div>${val(data.occupation)}</div></div>
      <div class="field"><small>${escapeHtml(L.pain)}</small><div>${data.painLevel} / 10</div></div>
    </div>

    <div class="field field-wide"><small>${escapeHtml(L.complaint)}</small><div>${val(data.mainComplaint)}</div></div>
    <div class="field field-wide"><small>${escapeHtml(L.history)}</small><div>${val(data.medicalHistory)}</div></div>
    <div class="field field-wide"><small>${escapeHtml(L.meds)}</small><div>${val(data.medications)}</div></div>
    <div class="field field-wide"><small>${escapeHtml(L.allergies)}</small><div>${val(data.allergies)}</div></div>
    <div class="field field-wide"><small>${escapeHtml(L.goal)}</small><div>${val(data.goal)}</div></div>

    <div class="sign-row">
      <div class="sign-line">${escapeHtml(L.signClient)}</div>
      <div class="sign-line">${escapeHtml(L.signTherapist)}</div>
    </div>

    <footer class="footer">
      <span>${escapeHtml(L.footerLeft)}</span>
      <span>${escapeHtml(today)}</span>
    </footer>
  </main>
</body>
</html>`;

  triggerCleanIframePrint(html);
}
