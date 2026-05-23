import { useState, useEffect, useMemo } from 'react';
import {
  Trophy, Plus, Minus, Check, ChevronDown, ChevronRight, Pencil,
  RefreshCw, Download, Upload, Star, Search, Shield, Users,
} from 'lucide-react';

const STORAGE_KEY = 'wc2026-panini-tracker-v2';

const TEAMS = [
  { code: 'MEX', name: 'Mexico', group: 'A' }, { code: 'RSA', name: 'South Africa', group: 'A' },
  { code: 'KOR', name: 'Korea Republic', group: 'A' }, { code: 'CZE', name: 'Czechia', group: 'A' },
  { code: 'CAN', name: 'Canada', group: 'B' }, { code: 'BIH', name: 'Bosnia-Herzegovina', group: 'B' },
  { code: 'QAT', name: 'Qatar', group: 'B' }, { code: 'SUI', name: 'Switzerland', group: 'B' },
  { code: 'BRA', name: 'Brazil', group: 'C' }, { code: 'MAR', name: 'Morocco', group: 'C' },
  { code: 'HAI', name: 'Haiti', group: 'C' }, { code: 'SCO', name: 'Scotland', group: 'C' },
  { code: 'USA', name: 'USA', group: 'D' }, { code: 'PAR', name: 'Paraguay', group: 'D' },
  { code: 'AUS', name: 'Australia', group: 'D' }, { code: 'TUR', name: 'Türkiye', group: 'D' },
  { code: 'GER', name: 'Germany', group: 'E' }, { code: 'CUW', name: 'Curaçao', group: 'E' },
  { code: 'CIV', name: "Côte d'Ivoire", group: 'E' }, { code: 'ECU', name: 'Ecuador', group: 'E' },
  { code: 'NED', name: 'Netherlands', group: 'F' }, { code: 'JPN', name: 'Japan', group: 'F' },
  { code: 'SWE', name: 'Sweden', group: 'F' }, { code: 'TUN', name: 'Tunisia', group: 'F' },
  { code: 'BEL', name: 'Belgium', group: 'G' }, { code: 'EGY', name: 'Egypt', group: 'G' },
  { code: 'IRN', name: 'IR Iran', group: 'G' }, { code: 'NZL', name: 'New Zealand', group: 'G' },
  { code: 'ESP', name: 'Spain', group: 'H' }, { code: 'CPV', name: 'Cabo Verde', group: 'H' },
  { code: 'KSA', name: 'Saudi Arabia', group: 'H' }, { code: 'URU', name: 'Uruguay', group: 'H' },
  { code: 'FRA', name: 'France', group: 'I' }, { code: 'SEN', name: 'Senegal', group: 'I' },
  { code: 'IRQ', name: 'Iraq', group: 'I' }, { code: 'NOR', name: 'Norway', group: 'I' },
  { code: 'ARG', name: 'Argentina', group: 'J' }, { code: 'ALG', name: 'Algeria', group: 'J' },
  { code: 'AUT', name: 'Austria', group: 'J' }, { code: 'JOR', name: 'Jordan', group: 'J' },
  { code: 'POR', name: 'Portugal', group: 'K' }, { code: 'COD', name: 'Congo DR', group: 'K' },
  { code: 'UZB', name: 'Uzbekistan', group: 'K' }, { code: 'COL', name: 'Colombia', group: 'K' },
  { code: 'ENG', name: 'England', group: 'L' }, { code: 'CRO', name: 'Croatia', group: 'L' },
  { code: 'GHA', name: 'Ghana', group: 'L' }, { code: 'PAN', name: 'Panama', group: 'L' },
];

const GROUP_COLORS = {
  A: { bg: '#16A34A', text: '#FFFFFF' }, B: { bg: '#DC2626', text: '#FFFFFF' },
  C: { bg: '#EAB308', text: '#1C1917' }, D: { bg: '#2563EB', text: '#FFFFFF' },
  E: { bg: '#EA580C', text: '#FFFFFF' }, F: { bg: '#0F766E', text: '#FFFFFF' },
  G: { bg: '#A855F7', text: '#FFFFFF' }, H: { bg: '#14B8A6', text: '#FFFFFF' },
  I: { bg: '#1E3A8A', text: '#FFFFFF' }, J: { bg: '#F472B6', text: '#1C1917' },
  K: { bg: '#BE185D', text: '#FFFFFF' }, L: { bg: '#7F1D1D', text: '#FFFFFF' },
};

const createInitialData = () => ({
  meta: { createdAt: Date.now(), version: 2 },
  intro: Array.from({ length: 9 }, (_, i) => ({ id: `intro-${i + 1}`, label: `${i + 1}`, status: 'missing', dupes: 0 })),
  teams: TEAMS.map((t, i) => ({
    id: `team-${i + 1}`, name: t.name, code: t.code, group: t.group,
    stickers: Array.from({ length: 20 }, (_, j) => ({
      id: `t${i + 1}-s${j + 1}`, label: `${j + 1}`,
      kind: j === 0 ? 'badge' : j === 12 ? 'photo' : 'player', status: 'missing', dupes: 0,
    })),
  })),
  museum: Array.from({ length: 11 }, (_, i) => ({ id: `museum-${i + 1}`, label: `${i + 1}`, status: 'missing', dupes: 0 })),
  coke: Array.from({ length: 12 }, (_, i) => ({ id: `coke-${i + 1}`, label: `${i + 1}`, status: 'missing', dupes: 0 })),
});

const flatten = (data) => {
  if (!data) return [];
  const out = [];
  data.intro.forEach((s) => out.push({ ...s, section: 'Intro', sectionId: 'intro', code: 'INT' }));
  data.teams.forEach((t) =>
    t.stickers.forEach((s) =>
      out.push({ ...s, section: t.name, sectionId: t.id, teamName: t.name, code: t.code, group: t.group })
    )
  );
  data.museum.forEach((s) => out.push({ ...s, section: 'FIFA Museum', sectionId: 'museum', code: 'MUS' }));
  data.coke.forEach((s) => out.push({ ...s, section: 'Coca-Cola Special', sectionId: 'coke', code: 'CC' }));
  return out;
};

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('album');
  const [openSections, setOpenSections] = useState({ intro: false, museum: false, coke: false });
  const [openTeams, setOpenTeams] = useState({});
  const [editingTeam, setEditingTeam] = useState(null);
  const [tempTeamName, setTempTeamName] = useState('');
  const [search, setSearch] = useState('');
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const loaded = JSON.parse(raw);
        let migrated = false;
        if (loaded.teams) {
          loaded.teams.forEach((team, idx) => {
            const meta = TEAMS[idx];
            if (meta && (!team.code || !team.group)) {
              team.name = meta.name; team.code = meta.code; team.group = meta.group;
              migrated = true;
            }
          });
        }
        if (migrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(loaded));
        setData(loaded);
      } else {
        const initial = createInitialData();
        setData(initial);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      }
    } catch (e) { setData(createInitialData()); }
    setLoading(false);
  }, []);

  const persist = (next) => {
    setData(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch (e) { console.error('Save failed', e); }
  };

  const toggleStatus = (sectionId, stickerId) => {
    if (!data) return;
    const next = structuredClone(data);
    const updateInArr = (arr) => { const s = arr.find((x) => x.id === stickerId); if (s) s.status = s.status === 'have' ? 'missing' : 'have'; };
    if (sectionId === 'intro') updateInArr(next.intro);
    else if (sectionId === 'museum') updateInArr(next.museum);
    else if (sectionId === 'coke') updateInArr(next.coke);
    else { const team = next.teams.find((t) => t.id === sectionId); if (team) updateInArr(team.stickers); }
    persist(next);
  };

  const adjustDupes = (sectionId, stickerId, delta) => {
    if (!data) return;
    const next = structuredClone(data);
    const updateInArr = (arr) => {
      const s = arr.find((x) => x.id === stickerId);
      if (s) { s.dupes = Math.max(0, s.dupes + delta); if (s.dupes > 0) s.status = 'have'; }
    };
    if (sectionId === 'intro') updateInArr(next.intro);
    else if (sectionId === 'museum') updateInArr(next.museum);
    else if (sectionId === 'coke') updateInArr(next.coke);
    else { const team = next.teams.find((t) => t.id === sectionId); if (team) updateInArr(team.stickers); }
    persist(next);
  };

  const renameTeam = (teamId, newName) => {
    if (!data) return;
    const next = structuredClone(data);
    const team = next.teams.find((t) => t.id === teamId);
    if (team) team.name = newName.trim() || team.name;
    persist(next);
  };

  const resetAll = () => {
    const fresh = createInitialData();
    if (data) data.teams.forEach((t, i) => { if (fresh.teams[i]) fresh.teams[i].name = t.name; });
    persist(fresh);
    setShowReset(false);
  };

  const importData = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.teams && parsed.intro && parsed.museum && parsed.coke) {
        persist(parsed); alert('Imported successfully!');
      } else alert('Invalid file format');
    } catch { alert('Could not read file'); }
    e.target.value = '';
  };

  const exportData = () => {
    if (!data) return;
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `panini-wc2026-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    if (!data) return null;
    const all = flatten(data);
    const have = all.filter((s) => s.status === 'have').length;
    const total = all.length;
    const dupes = all.reduce((sum, s) => sum + s.dupes, 0);
    const tradeable = all.filter((s) => s.dupes > 0).length;
    const teamProgress = data.teams.map((t) => ({
      id: t.id, name: t.name, code: t.code, group: t.group,
      have: t.stickers.filter((s) => s.status === 'have').length, total: t.stickers.length,
    }));
    return { have, total, dupes, tradeable, teamProgress, all };
  }, [data]);

  if (loading || !data || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#F5F1E8' }}>
        <div className="text-stone-400 font-mono text-sm">Loading album...</div>
      </div>
    );
  }

  const pct = Math.round((stats.have / stats.total) * 100);

  return (
    <div className="min-h-screen" style={{ background: '#F5F1E8' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap');
        .font-display { font-family: 'Anton', system-ui, sans-serif; letter-spacing: 0.02em; }
        .font-body { font-family: 'Manrope', system-ui, sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .tile-have { background: #064E3B; color: #ECFDF5; border-color: #064E3B; }
        .tile-missing { background: #FFFFFF; color: #44403C; border-color: #E7E5E4; }
        .tile-dupe { background: #F59E0B; color: #1C1917; border-color: #F59E0B; }
      `}</style>

      <div className="font-body max-w-3xl mx-auto pb-32">
        <div className="px-5 pt-8 pb-6 sticky top-0 z-30" style={{ background: 'linear-gradient(180deg, #F5F1E8 0%, #F5F1E8 80%, rgba(245,241,232,0.95) 100%)', backdropFilter: 'blur(8px)' }}>
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-stone-500">Panini · Official Sticker Album</div>
              <h1 className="font-display text-5xl text-stone-900 leading-none mt-1" style={{ fontFamily: 'Anton, sans-serif' }}>FIFA WC 26</h1>
            </div>
            <Trophy className="w-8 h-8 text-amber-600" strokeWidth={1.5} />
          </div>

          <div className="mb-4">
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="font-mono text-xs uppercase tracking-wider text-stone-600">Album Progress</span>
              <span className="font-mono text-xs text-stone-500">{stats.have} / {stats.total} · {pct}%</span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden bg-stone-200">
              <div className="h-full transition-all duration-500" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #DC2626 0%, #F59E0B 50%, #16A34A 100%)' }} />
            </div>
          </div>

          <div className="flex gap-1 -mx-1 overflow-x-auto pb-1">
            {[
              { id: 'album', label: 'Album' },
              { id: 'trade', label: `Trade (${stats.tradeable})` },
              { id: 'want', label: `Want (${stats.total - stats.have})` },
              { id: 'stats', label: 'Stats' },
              { id: 'settings', label: '···' },
            ].map((tab) => (
              <button key={tab.id} onClick={() => setView(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-full whitespace-nowrap transition-all ${view === tab.id ? 'bg-stone-900 text-stone-50' : 'bg-stone-100 text-stone-500 hover:bg-stone-200'}`}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-5">
          {view === 'album' && (
            <AlbumView data={data} openSections={openSections} setOpenSections={setOpenSections}
              openTeams={openTeams} setOpenTeams={setOpenTeams} editingTeam={editingTeam}
              setEditingTeam={setEditingTeam} tempTeamName={tempTeamName} setTempTeamName={setTempTeamName}
              renameTeam={renameTeam} toggleStatus={toggleStatus} adjustDupes={adjustDupes}
              search={search} setSearch={setSearch} teamProgress={stats.teamProgress} />
          )}
          {view === 'trade' && <TradeView all={stats.all} />}
          {view === 'want' && <WantView all={stats.all} />}
          {view === 'stats' && <StatsView stats={stats} />}
          {view === 'settings' && (
            <SettingsView showReset={showReset} setShowReset={setShowReset} resetAll={resetAll}
              exportData={exportData} importData={importData} />
          )}
        </div>
      </div>
    </div>
  );
}

function StickerTile({ sticker, sectionId, onToggle, onAddDupe, onRemoveDupe }) {
  const isHave = sticker.status === 'have';
  const hasDupes = sticker.dupes > 0;
  return (
    <div className="flex flex-col items-stretch">
      <button onClick={() => onToggle(sectionId, sticker.id)}
        className={`relative aspect-[3/4] rounded-lg border-2 transition-all flex flex-col items-center justify-center p-1 ${hasDupes ? 'tile-dupe' : isHave ? 'tile-have' : 'tile-missing'}`}>
        {sticker.kind === 'badge' && <Shield className="w-3 h-3 absolute top-1 right-1 opacity-60" strokeWidth={2.5} />}
        {sticker.kind === 'photo' && <Users className="w-3 h-3 absolute top-1 right-1 opacity-60" strokeWidth={2.5} />}
        <div className="font-display text-2xl leading-none" style={{ fontFamily: 'Anton, sans-serif' }}>{sticker.label}</div>
        {hasDupes ? <div className="font-mono text-[10px] font-bold mt-1">×{sticker.dupes + 1}</div>
          : isHave ? <Check className="w-3.5 h-3.5 mt-1" strokeWidth={3} />
          : <div className="h-3.5 mt-1" />}
      </button>
      {isHave && (
        <div className="flex items-center justify-between mt-1 px-0.5">
          <button onClick={() => onRemoveDupe(sectionId, sticker.id, -1)} className="text-stone-400 hover:text-stone-700 disabled:opacity-30" disabled={sticker.dupes === 0}>
            <Minus className="w-3 h-3" />
          </button>
          <span className="font-mono text-[10px] text-stone-500">{sticker.dupes > 0 ? `${sticker.dupes} dupe${sticker.dupes > 1 ? 's' : ''}` : '—'}</span>
          <button onClick={() => onAddDupe(sectionId, sticker.id, 1)} className="text-stone-400 hover:text-stone-700">
            <Plus className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}

function SectionHeader({ title, isOpen, onToggle, count, total, accent = '#0A1628' }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <button onClick={onToggle} className="w-full flex items-center justify-between py-3 group">
      <div className="flex items-center gap-2">
        {isOpen ? <ChevronDown className="w-4 h-4 text-stone-400" strokeWidth={2.5} /> : <ChevronRight className="w-4 h-4 text-stone-400" strokeWidth={2.5} />}
        <span className="font-display text-xl uppercase" style={{ fontFamily: 'Anton, sans-serif', color: accent }}>{title}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-stone-500">{count}/{total}</span>
        <div className="w-12 h-1.5 rounded-full bg-stone-200 overflow-hidden">
          <div className="h-full" style={{ width: `${pct}%`, background: accent === '#0A1628' ? '#16A34A' : accent }} />
        </div>
      </div>
    </button>
  );
}

function AlbumView({ data, openSections, setOpenSections, openTeams, setOpenTeams, editingTeam, setEditingTeam, tempTeamName, setTempTeamName, renameTeam, toggleStatus, adjustDupes, search, setSearch, teamProgress }) {
  const introHave = data.intro.filter((s) => s.status === 'have').length;
  const museumHave = data.museum.filter((s) => s.status === 'have').length;
  const cokeHave = data.coke.filter((s) => s.status === 'have').length;
  const matchesSearch = (str) => !search || str.toLowerCase().includes(search.toLowerCase());

  return (
    <div>
      <div className="relative mb-4 mt-4">
        <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search teams..."
          className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-stone-400" />
      </div>

      {matchesSearch('intro') && (
        <div className="border-b border-stone-200">
          <SectionHeader title="Introduction" isOpen={openSections.intro}
            onToggle={() => setOpenSections({ ...openSections, intro: !openSections.intro })}
            count={introHave} total={data.intro.length} accent="#0A1628" />
          {openSections.intro && (
            <div className="grid grid-cols-5 gap-2 pb-4">
              {data.intro.map((s) => <StickerTile key={s.id} sticker={s} sectionId="intro" onToggle={toggleStatus} onAddDupe={adjustDupes} onRemoveDupe={adjustDupes} />)}
            </div>
          )}
        </div>
      )}

      <div className="mt-2 mb-2">
        <div className="font-mono text-[11px] uppercase tracking-widest text-stone-500 py-2">── 48 Teams ──</div>
      </div>
      {data.teams.filter((t) => matchesSearch(t.name) || matchesSearch(t.code || '') || matchesSearch(t.group || '')).map((team, idx) => {
        const tp = teamProgress.find((x) => x.id === team.id);
        const isOpen = openTeams[team.id];
        const isEditing = editingTeam === team.id;
        const groupColor = GROUP_COLORS[team.group] || { bg: '#78716C', text: '#FFFFFF' };
        return (
          <div key={team.id} className="border-b border-stone-200">
            <div className="flex items-center justify-between py-3 gap-2">
              <button onClick={() => setOpenTeams({ ...openTeams, [team.id]: !isOpen })} className="flex items-center gap-2 flex-1 min-w-0 text-left">
                {isOpen ? <ChevronDown className="w-4 h-4 text-stone-400 flex-shrink-0" strokeWidth={2.5} /> : <ChevronRight className="w-4 h-4 text-stone-400 flex-shrink-0" strokeWidth={2.5} />}
                {team.group && (
                  <span className="font-display text-[11px] w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                    style={{ background: groupColor.bg, color: groupColor.text, fontFamily: 'Anton, sans-serif' }}>{team.group}</span>
                )}
                {isEditing ? (
                  <input autoFocus value={tempTeamName} onChange={(e) => setTempTeamName(e.target.value)}
                    onBlur={() => { renameTeam(team.id, tempTeamName); setEditingTeam(null); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { renameTeam(team.id, tempTeamName); setEditingTeam(null); } }}
                    onClick={(e) => e.stopPropagation()}
                    className="font-display text-lg uppercase bg-transparent border-b border-stone-400 focus:outline-none focus:border-stone-900 truncate"
                    style={{ fontFamily: 'Anton, sans-serif' }} />
                ) : (
                  <span className="font-display text-base uppercase truncate leading-tight" style={{ fontFamily: 'Anton, sans-serif' }}>
                    {team.code ? `${team.code} · ${team.name}` : team.name}
                  </span>
                )}
              </button>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={(e) => { e.stopPropagation(); setEditingTeam(team.id); setTempTeamName(team.name); }} className="text-stone-400 hover:text-stone-700 p-1">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-xs text-stone-500">{tp.have}/{tp.total}</span>
                <div className="w-10 h-1.5 rounded-full bg-stone-200 overflow-hidden">
                  <div className="h-full bg-emerald-700" style={{ width: `${(tp.have / tp.total) * 100}%` }} />
                </div>
              </div>
            </div>
            {isOpen && (
              <div className="grid grid-cols-5 gap-2 pb-4">
                {team.stickers.map((s) => <StickerTile key={s.id} sticker={s} sectionId={team.id} onToggle={toggleStatus} onAddDupe={adjustDupes} onRemoveDupe={adjustDupes} />)}
              </div>
            )}
          </div>
        );
      })}

      <div className="mt-2 mb-2">
        <div className="font-mono text-[11px] uppercase tracking-widest text-stone-500 py-2">── Specials ──</div>
      </div>

      {matchesSearch('museum fifa') && (
        <div className="border-b border-stone-200">
          <SectionHeader title="FIFA Museum" isOpen={openSections.museum}
            onToggle={() => setOpenSections({ ...openSections, museum: !openSections.museum })}
            count={museumHave} total={data.museum.length} accent="#B91C1C" />
          {openSections.museum && (
            <div className="grid grid-cols-5 gap-2 pb-4">
              {data.museum.map((s) => <StickerTile key={s.id} sticker={s} sectionId="museum" onToggle={toggleStatus} onAddDupe={adjustDupes} onRemoveDupe={adjustDupes} />)}
            </div>
          )}
        </div>
      )}

      {matchesSearch('coca cola coke') && (
        <div className="border-b border-stone-200">
          <SectionHeader title="Coca-Cola Special" isOpen={openSections.coke}
            onToggle={() => setOpenSections({ ...openSections, coke: !openSections.coke })}
            count={cokeHave} total={data.coke.length} accent="#DC2626" />
          {openSections.coke && (
            <div className="grid grid-cols-5 gap-2 pb-4">
              {data.coke.map((s) => <StickerTile key={s.id} sticker={s} sectionId="coke" onToggle={toggleStatus} onAddDupe={adjustDupes} onRemoveDupe={adjustDupes} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TradeView({ all }) {
  const dupes = all.filter((s) => s.dupes > 0);
  const grouped = dupes.reduce((acc, s) => { (acc[s.section] = acc[s.section] || []).push(s); return acc; }, {});
  return (
    <div>
      <div className="py-4">
        <div className="font-mono text-xs uppercase tracking-widest text-stone-500">Stickers available to trade</div>
        <div className="font-display text-3xl text-stone-900 mt-1" style={{ fontFamily: 'Anton, sans-serif' }}>
          {dupes.reduce((sum, s) => sum + s.dupes, 0)} DUPLICATES
        </div>
      </div>
      {dupes.length === 0 ? (
        <div className="text-center py-12 text-stone-400 text-sm">No duplicates yet.</div>
      ) : (
        Object.entries(grouped).map(([section, items]) => (
          <div key={section} className="border-t border-stone-200 py-3">
            <div className="font-display text-base uppercase mb-2" style={{ fontFamily: 'Anton, sans-serif' }}>{section}</div>
            <div className="flex flex-wrap gap-2">
              {items.map((s) => (
                <div key={s.id} className="px-3 py-1.5 bg-amber-100 border border-amber-300 rounded-full flex items-center gap-1.5">
                  <span className="font-mono text-sm font-bold text-stone-800">{s.code} {s.label}</span>
                  <span className="font-mono text-xs font-bold text-amber-800">×{s.dupes}</span>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function WantView({ all }) {
  const missing = all.filter((s) => s.status === 'missing');
  const grouped = missing.reduce((acc, s) => { (acc[s.section] = acc[s.section] || []).push(s); return acc; }, {});
  return (
    <div>
      <div className="py-4">
        <div className="font-mono text-xs uppercase tracking-widest text-stone-500">Stickers still needed</div>
        <div className="font-display text-3xl text-stone-900 mt-1" style={{ fontFamily: 'Anton, sans-serif' }}>{missing.length} MISSING</div>
      </div>
      {missing.length === 0 ? (
        <div className="text-center py-12">
          <Star className="w-12 h-12 mx-auto text-amber-500 mb-3" strokeWidth={1.5} />
          <div className="font-display text-2xl" style={{ fontFamily: 'Anton, sans-serif' }}>ALBUM COMPLETE</div>
          <div className="text-sm text-stone-500 mt-1">Felicidades!</div>
        </div>
      ) : (
        Object.entries(grouped).map(([section, items]) => (
          <div key={section} className="border-t border-stone-200 py-3">
            <div className="flex items-baseline justify-between mb-2">
              <span className="font-display text-base uppercase" style={{ fontFamily: 'Anton, sans-serif' }}>{section}</span>
              <span className="font-mono text-xs text-stone-400">{items.length} needed</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {items.map((s) => (
                <div key={s.id} className="px-2.5 py-1 bg-white border border-stone-200 rounded-full font-mono text-xs text-stone-600">{s.code} {s.label}</div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function StatsView({ stats }) {
  const top5 = [...stats.teamProgress].sort((a, b) => b.have - a.have).slice(0, 5);
  const bottom5 = [...stats.teamProgress].sort((a, b) => a.have - b.have).slice(0, 5);
  return (
    <div className="py-4">
      <div className="grid grid-cols-2 gap-3 mb-6">
        <StatCard label="Owned" value={stats.have} accent="#16A34A" />
        <StatCard label="Missing" value={stats.total - stats.have} accent="#94A3B8" />
        <StatCard label="Duplicates" value={stats.dupes} accent="#F59E0B" />
        <StatCard label="Tradeable" value={`${stats.tradeable} types`} accent="#DC2626" />
      </div>
      <div className="border-t border-stone-200 pt-4 mb-6">
        <div className="font-display text-lg uppercase mb-2" style={{ fontFamily: 'Anton, sans-serif' }}>Most Complete Teams</div>
        {top5.map((t) => <TeamBar key={t.id} t={t} />)}
      </div>
      <div className="border-t border-stone-200 pt-4">
        <div className="font-display text-lg uppercase mb-2" style={{ fontFamily: 'Anton, sans-serif' }}>Need Most Work</div>
        {bottom5.map((t) => <TeamBar key={t.id} t={t} />)}
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-white border border-stone-200 rounded-xl p-4">
      <div className="font-mono text-[10px] uppercase tracking-widest text-stone-500">{label}</div>
      <div className="font-display text-4xl mt-1 leading-none" style={{ fontFamily: 'Anton, sans-serif', color: accent }}>{value}</div>
    </div>
  );
}

function TeamBar({ t }) {
  const pct = (t.have / t.total) * 100;
  const groupColor = GROUP_COLORS[t.group] || { bg: '#78716C', text: '#FFFFFF' };
  return (
    <div className="flex items-center gap-2 py-1.5">
      {t.group && (
        <span className="font-display text-[10px] w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
          style={{ background: groupColor.bg, color: groupColor.text, fontFamily: 'Anton, sans-serif' }}>{t.group}</span>
      )}
      <span className="font-display text-sm uppercase w-28 truncate" style={{ fontFamily: 'Anton, sans-serif' }}>
        {t.code ? `${t.code} · ${t.name}` : t.name}
      </span>
      <div className="flex-1 h-2 rounded-full bg-stone-200 overflow-hidden">
        <div className="h-full bg-emerald-700" style={{ width: `${pct}%` }} />
      </div>
      <span className="font-mono text-xs text-stone-500 w-10 text-right">{t.have}/{t.total}</span>
    </div>
  );
}

function SettingsView({ showReset, setShowReset, resetAll, exportData, importData }) {
  return (
    <div className="py-6 space-y-3">
      <div className="font-display text-lg uppercase mb-2" style={{ fontFamily: 'Anton, sans-serif' }}>Manage</div>
      <button onClick={exportData} className="w-full flex items-center justify-between p-4 bg-white border border-stone-200 rounded-xl hover:border-stone-400">
        <div className="flex items-center gap-3">
          <Download className="w-5 h-5 text-stone-700" />
          <div className="text-left">
            <div className="font-bold text-sm">Export backup</div>
            <div className="text-xs text-stone-500">Download a JSON file</div>
          </div>
        </div>
      </button>
      <label className="w-full flex items-center justify-between p-4 bg-white border border-stone-200 rounded-xl hover:border-stone-400 cursor-pointer">
        <div className="flex items-center gap-3">
          <Upload className="w-5 h-5 text-stone-700" />
          <div className="text-left">
            <div className="font-bold text-sm">Import backup</div>
            <div className="text-xs text-stone-500">Restore from a JSON file</div>
          </div>
        </div>
        <input type="file" accept="application/json" onChange={importData} className="hidden" />
      </label>
      {!showReset ? (
        <button onClick={() => setShowReset(true)} className="w-full flex items-center gap-3 p-4 bg-white border border-stone-200 rounded-xl hover:border-red-400">
          <RefreshCw className="w-5 h-5 text-red-600" />
          <div className="text-left">
            <div className="font-bold text-sm text-red-700">Reset progress</div>
            <div className="text-xs text-stone-500">Clear all sticker statuses</div>
          </div>
        </button>
      ) : (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="font-bold text-sm text-red-800 mb-2">Are you sure?</div>
          <div className="flex gap-2 mt-3">
            <button onClick={resetAll} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-bold">Yes, reset</button>
            <button onClick={() => setShowReset(false)} className="flex-1 py-2 bg-white border border-stone-300 rounded-lg text-sm font-bold">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}