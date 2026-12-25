// Un texte saisi par un tiers ("=HYPERLINK(...)") ne doit pas s'exécuter
// comme une formule à l'ouverture dans un tableur. Les nombres et les numéros
// de téléphone gardent leur signe.
function neutraliserFormule(valeur: string): string {
  if (!/^[=+\-@\t]/.test(valeur) || /^[+-][\d\s.,()]+$/.test(valeur)) return valeur;
  return `'${valeur}`;
}

function echapperChamp(brute: string): string {
  const valeur = neutraliserFormule(brute);
  if (/[",\n;]/.test(valeur)) {
    return `"${valeur.replace(/"/g, '""')}"`;
  }
  return valeur;
}

export function genererCsv(entetes: string[], lignes: (string | number | null | undefined)[][]): string {
  const rangs = [entetes, ...lignes.map((ligne) => ligne.map((v) => (v ?? "").toString()))];
  const corps = rangs.map((rangee) => rangee.map(echapperChamp).join(";")).join("\r\n");
  // BOM UTF-8 pour qu'Excel détecte l'encodage et affiche correctement les accents.
  return `﻿${corps}\r\n`;
}

export function reponseCsv(contenu: string, nomFichier: string): Response {
  return new Response(contenu, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nomFichier}"`,
    },
  });
}

/**
 * Lit un CSV (Excel, Google Sheets, export UniGest) : séparateur ";", "," ou
 * tabulation détecté sur la première ligne, guillemets, retours à la ligne
 * dans un champ. Les lignes vides sont ignorées.
 */
export function lireCsv(texte: string): string[][] {
  const contenu = texte.replace(/^\uFEFF/, "");
  const premiere = contenu.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, "");
  const separateur = [";", "\t", ","]
    .map((s) => [s, premiere.split(s).length] as const)
    .sort((a, b) => b[1] - a[1])[0][0];

  const lignes: string[][] = [];
  let ligne: string[] = [];
  let champ = "";
  let entreGuillemets = false;
  const finLigne = () => {
    ligne.push(champ);
    champ = "";
    if (ligne.some((c) => c.trim() !== "")) lignes.push(ligne);
    ligne = [];
  };

  for (let i = 0; i < contenu.length; i++) {
    const c = contenu[i];
    if (entreGuillemets) {
      if (c === '"' && contenu[i + 1] === '"') {
        champ += '"';
        i++;
      } else if (c === '"') entreGuillemets = false;
      else champ += c;
    } else if (c === '"' && champ === "") entreGuillemets = true;
    else if (c === separateur) {
      ligne.push(champ);
      champ = "";
    } else if (c === "\n") finLigne();
    else if (c !== "\r") champ += c;
  }
  finLigne();
  return lignes;
}

/** Décode un fichier CSV : UTF-8, sinon l'encodage Windows d'Excel français. */
export function decoderCsv(octets: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(octets);
  } catch {
    return new TextDecoder("windows-1252").decode(octets);
  }
}
