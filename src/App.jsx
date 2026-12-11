import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import shells from './data/shells.json';
import uploads from './data/uploads.json';
import downloads from './data/downloads.json';
import bind from './data/bind.json';
import upgrade from './data/upgrade.json';
import pivoting from './data/pivoting.json';
import listeners from './data/listeners.json';
import encrypted from './data/encrypted.json';

import { render, allBins, searchEntries, parseBinsFromText } from './lib/commands.js';

const DATA = [shells, bind, upgrade, uploads, downloads, pivoting, listeners, encrypted];
const GITHUB_URL = 'https://github.com/cn3k/upgr8';

function setParam(params, key, value, def) {
  if (value === def || value === '') {
    params.delete(key);
  } else {
    params.set(key, value);
  }
}

function readUrlState() {
  const p = new URLSearchParams(window.location.search);
  return {
    ip: p.get('ip') || '10.10.10.10',
    port: p.get('port') || '4444',
    file: p.get('file') || 'linpeas.sh',
    bin: p.get('bin') || 'any',
    query: p.get('q') || '',
    platform: p.get('platform') || 'all',
    category: p.get('cat') || 'all',
  };
}

function readStoredState() {
  try {
    return JSON.parse(localStorage.getItem('upgr8') || '{}');
  } catch {
    return {};
  }
}

function CommandBlock({ cmd }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  };

  return (
    <div className="relative group">
      <pre className="overflow-x-auto rounded border border-zinc-800 bg-black p-3 pr-20 text-sm font-mono text-accent">
        {cmd}
      </pre>
      <button
        onClick={copy}
        className="absolute top-2 right-2 rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-300 hover:bg-accent/30"
      >
        {copied ? 'copied' : 'copy'}
      </button>
    </div>
  );
}

function SideBlock({ label, cmd }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  };

  return (
    <div className="relative">
      <span className="mb-1 block text-xs uppercase tracking-wide text-zinc-500">{label}</span>
      <pre className="overflow-x-auto rounded border border-zinc-700 border-dashed bg-zinc-950 p-3 pr-20 text-sm font-mono text-zinc-400">
        {cmd}
      </pre>
      <button
        onClick={copy}
        className="absolute top-6 right-2 rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-300 hover:bg-accent/30"
      >
        {copied ? 'copied' : 'copy'}
      </button>
    </div>
  );
}

function EntryCard({ entry, vars }) {
  const copyAll = async () => {
    const text = entry.commands.map((c) => render(c, vars)).join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
  };

  return (
    <div className="rounded-lg border border-zinc-800 bg-panel p-4 space-y-3">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-mono font-bold text-zinc-100">{entry.id}</h3>
          {entry.binaries.map((b) => (
            <span
              key={b}
              className="rounded bg-accent/15 px-1.5 py-0.5 text-xs font-mono text-accent"
            >
              {b}
            </span>
          ))}
          {(entry.platform || []).map((p) => (
            <span
              key={p}
              className="rounded border border-zinc-700 px-1.5 py-0.5 text-xs font-mono text-zinc-400"
            >
              {p}
            </span>
          ))}
          {entry.commands.length > 1 && (
            <button
              onClick={copyAll}
              className="ml-auto rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-300 hover:bg-accent/30"
            >
              copy all
            </button>
          )}
        </div>
        <p className="mt-1 text-sm text-zinc-400">{entry.description}</p>
      </div>
      {entry.listener && <SideBlock label="run on your box first" cmd={render(entry.listener, vars)} />}
      {entry.attacker && <SideBlock label="run on your box" cmd={render(entry.attacker, vars)} />}
      <div className="space-y-2">
        {entry.commands.map((c, i) => (
          <CommandBlock key={i} cmd={render(c, vars)} />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const urlState = useRef(readUrlState());
  const storedState = useRef(readStoredState());

  const [ip, setIp] = useState(storedState.current.ip || urlState.current.ip);
  const [port, setPort] = useState(storedState.current.port || urlState.current.port);
  const [file, setFile] = useState(storedState.current.file || urlState.current.file);
  const [bin, setBin] = useState(urlState.current.bin);
  const [query, setQuery] = useState(urlState.current.query);
  const [platform, setPlatform] = useState(urlState.current.platform);
  const [activeCategory, setActiveCategory] = useState(urlState.current.category);
  const [showHave, setShowHave] = useState(false);
  const [haveText, setHaveText] = useState('');

  const searchRef = useRef(null);

  const vars = { ip, port, file };
  const bins = useMemo(() => allBins(DATA), []);
  const groups = useMemo(
    () => searchEntries(DATA, bin, query, platform),
    [bin, query, platform]
  );

  const categoryButtons = useMemo(
    () => ['all', ...groups.map((g) => g.category)],
    [groups]
  );

  const visibleGroups =
    activeCategory === 'all'
      ? groups
      : groups.filter((g) => g.category === activeCategory);

  useEffect(() => {
    if (activeCategory !== 'all' && !groups.some((g) => g.category === activeCategory)) {
      setActiveCategory('all');
    }
  }, [groups, activeCategory]);

  useEffect(() => {
    const params = new URLSearchParams();
    setParam(params, 'ip', ip, '10.10.10.10');
    setParam(params, 'port', port, '4444');
    setParam(params, 'file', file, 'linpeas.sh');
    setParam(params, 'bin', bin, 'any');
    setParam(params, 'q', query, '');
    setParam(params, 'platform', platform, 'all');
    setParam(params, 'cat', activeCategory, 'all');
    const qs = params.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [ip, port, file, bin, query, platform, activeCategory]);

  useEffect(() => {
    localStorage.setItem('upgr8', JSON.stringify({ ip, port, file }));
  }, [ip, port, file]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setQuery('');
        searchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const applyHaveText = useCallback(() => {
    const found = parseBinsFromText(haveText, bins);
    if (found.length > 0) {
      setBin(found[0]);
      setShowHave(false);
    }
  }, [haveText, bins]);

  const portListenerCopied = useRef(false);
  const copyPortListener = async () => {
    try {
      await navigator.clipboard.writeText(`nc -lvnp ${port}`);
      portListenerCopied.current = true;
      setTimeout(() => (portListenerCopied.current = false), 1200);
    } catch {}
  };

  const inputCls =
    'w-full rounded border border-zinc-700 bg-panel px-3 py-2 font-mono text-sm text-zinc-100 focus:border-accent focus:outline-none';

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-4xl font-black tracking-tight text-accent">
          upgr8<span className="text-zinc-600">_</span>
        </h1>
        <p className="mt-1 text-zinc-400">
          shell upgrade and file transfer cheatsheet. press / to search.
        </p>
      </header>

      <section className="mb-4 grid gap-3 rounded-lg border border-zinc-800 bg-panel p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="mb-1 block text-xs uppercase text-zinc-500">Attacker IP</span>
          <input className={inputCls} value={ip} onChange={(e) => setIp(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs uppercase text-zinc-500">Port</span>
          <input className={inputCls} value={port} onChange={(e) => setPort(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs uppercase text-zinc-500">Filename</span>
          <input className={inputCls} value={file} onChange={(e) => setFile(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs uppercase text-zinc-500">Binary on target</span>
          <select className={inputCls} value={bin} onChange={(e) => setBin(e.target.value)}>
            <option value="any">any</option>
            {bins.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2 lg:col-span-4">
          <span className="mb-1 block text-xs uppercase text-zinc-500">Search</span>
          <input
            ref={searchRef}
            className={inputCls}
            placeholder="e.g. python, windows, pty…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="flex items-end gap-2 sm:col-span-2">
          {['all', 'linux', 'windows'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatform(p)}
              className={`rounded border px-3 py-1.5 text-xs font-medium capitalize transition ${
                platform === p
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-zinc-800 text-zinc-400 hover:border-accent hover:text-accent'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="flex items-end sm:col-span-2 ml-auto">
          <button
            type="button"
            onClick={copyPortListener}
            className="rounded border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 transition hover:border-accent hover:text-accent"
          >
            {portListenerCopied.current ? 'copied nc -lvnp' : `copy nc -lvnp`}
          </button>
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <button
            type="button"
            onClick={() => setShowHave(!showHave)}
            className="text-xs text-zinc-500 underline hover:text-accent"
          >
            {showHave ? 'hide' : 'paste detection output'}
          </button>
          {showHave && (
            <div className="mt-2 space-y-2">
              <textarea
                className={`${inputCls} h-24`}
                placeholder="paste output of which bash python3 perl nc socat curl wget …"
                value={haveText}
                onChange={(e) => setHaveText(e.target.value)}
              />
              <button
                type="button"
                onClick={applyHaveText}
                className="rounded bg-accent/20 px-3 py-1.5 text-xs text-accent hover:bg-accent/30"
              >
                detect binaries and filter
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="mb-7 flex flex-wrap gap-2">
        {categoryButtons.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                active
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-zinc-800 bg-panel text-zinc-300 hover:border-accent hover:bg-accent/10 hover:text-accent'
              }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          );
        })}
      </div>

      {visibleGroups.length === 0 && (
        <p className="text-zinc-500">No matches. Clear the search or pick "any".</p>
      )}

      <div className="space-y-8">
        {visibleGroups.map((group) => (
          <section key={group.category}>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-accent">
              {group.category}
            </h2>
            <div className="space-y-4">
              {group.entries.map((entry) => (
                <EntryCard key={group.category + entry.id} entry={entry} vars={vars} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="mt-12 border-t border-zinc-800 pt-4 text-center text-lg text-zinc-600">
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-accent"
        >
          github.com/cn3k/upgr8
        </a>
      </footer>
    </div>
  );
}
