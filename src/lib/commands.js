export function render(template, vars) {
  return template
    .replaceAll('{IP}', vars.ip)
    .replaceAll('{PORT}', vars.port)
    .replaceAll('{FILE}', vars.file);
}

export function binMatch(entry, bin) {
  return entry.binaries.includes(bin);
}

export function allBins(dataFiles) {
  const set = new Set();
  for (const data of dataFiles) {
    for (const entry of data.entries) {
      entry.binaries.forEach((b) => set.add(b));
    }
  }
  return [...set].sort();
}

function score(entry, q) {
  let s = 0;
  if (entry.id.toLowerCase().includes(q)) s += 10;
  if (entry.binaries.some((b) => b.includes(q))) s += 5;
  if (entry.description.toLowerCase().includes(q)) s += 2;
  if ((entry.platform || []).some((p) => p.toLowerCase() === q)) s += 3;
  return s;
}

export function searchEntries(dataFiles, bin, query, platform) {
  const q = query.trim().toLowerCase();
  const filtered = dataFiles.map((data) => ({
    category: data.category,
    entries: data.entries.filter((e) => {
      const binOk = bin === 'any' || binMatch(e, bin);
      const platOk =
        !platform ||
        platform === 'all' ||
        !e.platform ||
        e.platform.includes(platform);
      const qOk =
        !q ||
        score(e, q) > 0;
      return binOk && platOk && qOk;
    }),
  }));
  if (q) {
    filtered.forEach((g) => {
      g.entries.sort((a, b) => score(b, q) - score(a, q));
    });
  }
  return filtered.filter((g) => g.entries.length > 0);
}

export function parseBinsFromText(text, knownBins) {
  const lower = text.toLowerCase();
  const found = [];
  for (const bin of knownBins) {
    const re = new RegExp(`(^|[\\s/])${bin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([\\s]|$)`, 'm');
    if (re.test(lower)) found.push(bin);
  }
  return found;
}
