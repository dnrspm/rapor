// Menyalin CSS Seragam dan CSS halaman rapor dari projek platform-spmp ke src/styles/.
// Jalankan: node scripts/build-spmp-css.mjs [path/ke/platform-spmp]
// - tokens/seragam.css disalin apa adanya (hanya variabel --sd-*).
// - style.css dan sd-ui.css disaring ke kelas yang dipakai halaman Ringkasan, Unduh,
//   Glosarium, dan navbar rapor, lalu setiap selector diberi awalan ".spmp" supaya
//   tidak memengaruhi halaman lain di projek ini.
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const src = path.resolve(process.argv[2] ?? "../platform-spmp");
const out = path.resolve("src/styles");

fs.copyFileSync(path.join(src, "tokens/seragam.css"), path.join(out, "seragam.css"));

const ALLOW =
  /^(accreditation|diagnosis|gloss|navbar|rapor|report|sd|unduh|year-select|platform-navbar$|wrap$|ic$|line$|muted$|sub$|tag$|active$|amber$|red$|blue$|green$|success$|warning$|flip$|has-entry$|avatar$|primary$|quiet$|page-(rapor|glossary|downloads)$|toast$|empty$)/;
const ALLOW_ID = /^(app$|report-|gloss-|diagnosis-|rapor-)/;

function keepSelector(sel) {
  for (const m of sel.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) if (!ALLOW.test(m[1])) return false;
  for (const m of sel.matchAll(/#(-?[_a-zA-Z][\w-]*)/g)) if (!ALLOW_ID.test(m[1])) return false;
  // selector tanpa kelas dan id (mis. "button", ":root") ikut sebagai dasar
  return true;
}

function scope(sel) {
  const s = sel.trim();
  if (/^(:root|html)\b/.test(s)) return s.replace(/^(:root|html)/, ".spmp");
  if (/^body\b/.test(s)) return s.replace(/^body/, ".spmp");
  if (/^#app\b/.test(s)) return s.replace(/^#app/, ".spmp"); // wadah halaman di prototipe
  if (s === "*") return ".spmp, .spmp *";
  return ".spmp " + s;
}

function splitSelectors(sel) {
  const parts = [];
  let depth = 0, cur = "";
  for (const ch of sel) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  return parts;
}

function build(css, label) {
  const root = postcss.parse(css);
  const keyframesUsed = new Set();
  const keyframes = {};
  root.walkAtRules("keyframes", (r) => { keyframes[r.params] = r; });

  const outRoot = postcss.root();
  const visit = (nodes, target) => {
    for (const node of nodes) {
      if (node.type === "comment") continue;
      if (node.type === "rule") {
        const sels = splitSelectors(node.selector).filter(keepSelector);
        if (!sels.length) continue;
        const r = node.clone();
        r.selector = sels.map(scope).join(", ");
        r.walkDecls((d) => {
          const m = /animation(?:-name)?\s*$/.test(d.prop) && d.value.match(/[\w-]+/g);
          if (m) m.forEach((n) => keyframes[n] && keyframesUsed.add(n));
        });
        target.append(r);
      } else if (node.type === "atrule" && ["media", "supports"].includes(node.name)) {
        const wrap = postcss.atRule({ name: node.name, params: node.params });
        visit(node.nodes, wrap);
        if (wrap.nodes?.length) target.append(wrap);
      }
    }
  };
  visit(root.nodes, outRoot);
  keyframesUsed.forEach((n) => outRoot.append(keyframes[n].clone()));
  fs.writeFileSync(
    path.join(out, label),
    `/* Dihasilkan oleh scripts/build-spmp-css.mjs dari platform-spmp. Jangan diedit langsung. */\n` +
      // aset relatif (assets/nav/x.svg) dilayani dari public/assets/spmp/
      outRoot.toString().replace(/url\((?:\.\/)?assets\/[a-z]+\//g, "url(/assets/spmp/") +
      "\n",
  );
  console.log(label, (outRoot.toString().length / 1024).toFixed(1) + " KB");
}

build(fs.readFileSync(path.join(src, "style.css"), "utf8"), "spmp-rapor.css");
// Penyesuaian untuk Next.js: font Inter dimuat lewat next/font (variabel --font-inter).
fs.appendFileSync(
  path.join(out, "spmp-rapor.css"),
  "\n/* Penyesuaian untuk Next.js: font Inter lewat next/font. */\n.spmp {\n  font-family: var(--font-inter), Inter, system-ui, sans-serif;\n  /* pita latar halaman memakai z-index:-1; wadah ini harus jadi stacking context */\n  isolation: isolate;\n}\n",
);
build(fs.readFileSync(path.join(src, "sd-ui.css"), "utf8"), "spmp-sd-ui.css");
