import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react'

/**
 * Local-only editor for the cards the TBC checklist leaves out: promos, chases and autographs.
 * Season cards come from `npm run import`, so they are read-only here.
 */

interface Source {
  label: string
  url: string
}
interface Parallel {
  name: string
  printRun: number | null
  headerPrintRun: number | null
}
type Category = 'base' | 'chase' | 'auto' | 'promo'
interface Card {
  id: string
  cardNo: string
  set: string
  name: string
  subjects: string[]
  date: string | null
  category: Category
  parallels: Parallel[]
  checklistTotal: number | null
  image: string
  imageUrl?: string
  source: 'official' | 'manual'
  flags: string[]
  notes: string
  sources: Source[]
}
interface CardSet {
  code: string
  name: string
  category: Category
  releaseDate: string
  note?: string
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error'
const CATEGORIES: [Category, string][] = [
  ['promo', 'Promo'],
  ['chase', 'Chase'],
  ['auto', 'Autograph'],
]

const slug = (s: string) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

function blankCard(set = ''): Card {
  return {
    id: '',
    cardNo: '',
    set,
    name: '',
    subjects: ['Stephen Curry'],
    date: null,
    category: 'promo',
    parallels: [],
    checklistTotal: null,
    image: '',
    source: 'manual',
    flags: [],
    notes: '',
    sources: [],
  }
}

async function getJson<T>(file: string): Promise<T> {
  return (await fetch(`/api/data/${file}`)).json()
}
async function putJson(file: string, body: unknown) {
  const res = await fetch(`/api/data/${file}`, { method: 'PUT', body: JSON.stringify(body) })
  if (!res.ok) throw new Error('save failed')
}

export default function App() {
  const [cards, setCards] = useState<Card[]>([])
  const [manualSets, setManualSets] = useState<CardSet[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Card | null>(null)
  const [query, setQuery] = useState('')
  const [manualOnly, setManualOnly] = useState(true)
  const [dirty, setDirty] = useState(false)
  const [save, setSave] = useState<SaveState>('idle')
  const [tab, setTab] = useState<'cards' | 'sets'>('cards')

  useEffect(() => {
    getJson<Card[]>('cards').then(setCards)
    getJson<CardSet[]>('manual-sets').then(setManualSets)
  }, [])

  const list = useMemo(() => {
    const q = query.toLowerCase()
    return cards.filter((c) => (!manualOnly || c.source === 'manual') && `${c.name} ${c.set}`.toLowerCase().includes(q))
  }, [cards, query, manualOnly])

  const select = (c: Card) => {
    setSelectedId(c.id)
    setDraft(structuredClone(c))
  }
  const update = (patch: Partial<Card>) => setDraft((d) => (d ? { ...d, ...patch } : d))

  function applyDraft() {
    if (!draft || !draft.name.trim() || !draft.set) return alert('A card needs a name and a set.')
    if (!draft.sources.some((s) => s.url.trim())) return alert('Add at least one source link.')
    const id = draft.id || slug(`${draft.set}-${draft.name}`)
    if (!draft.id && cards.some((c) => c.id === id)) return alert(`There's already a card with the id "${id}".`)
    const card = { ...draft, id, sources: draft.sources.filter((s) => s.url.trim()) }
    setCards((cs) => (draft.id ? cs.map((c) => (c.id === draft.id ? card : c)) : [...cs, card]))
    setSelectedId(id)
    setDraft(card)
    setDirty(true)
  }

  function remove() {
    if (!draft?.id || !confirm(`Remove ${draft.name}?`)) return
    setCards((cs) => cs.filter((c) => c.id !== draft.id))
    setDraft(null)
    setSelectedId(null)
    setDirty(true)
  }

  async function saveAll() {
    setSave('saving')
    try {
      await putJson('cards', cards)
      await putJson('manual-sets', manualSets)
      setDirty(false)
      setSave('saved')
    } catch {
      setSave('error')
    }
  }

  async function onImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !draft) return
    const dataUrl = await new Promise<string>((resolve) => {
      const r = new FileReader()
      r.onload = () => resolve(String(r.result))
      r.readAsDataURL(file)
    })
    const res = await fetch('/api/upload-image', {
      method: 'POST',
      body: JSON.stringify({ id: draft.id || slug(`${draft.set}-${draft.name}`), dataUrl }),
    })
    const body = await res.json()
    if (body.ok) update({ image: body.filename })
  }

  const official = draft?.source === 'official'

  return (
    <div className="admin">
      <header className="bar">
        <strong>TBC Index · Admin</strong>
        <nav>
          <button className={tab === 'cards' ? 'on' : ''} onClick={() => setTab('cards')}>
            Cards
          </button>
          <button className={tab === 'sets' ? 'on' : ''} onClick={() => setTab('sets')}>
            Promo, chase and auto groups
          </button>
        </nav>
        <span className="status">
          {save === 'saving' ? 'Saving…' : save === 'error' ? 'Save failed' : dirty ? 'Unsaved changes' : save === 'saved' ? 'Saved' : ''}
        </span>
        <button className="primary" disabled={!dirty || save === 'saving'} onClick={saveAll}>
          Save to site
        </button>
      </header>

      {tab === 'sets' ? (
        <SetsEditor
          sets={manualSets}
          onChange={(s) => {
            setManualSets(s)
            setDirty(true)
          }}
        />
      ) : (
        <div className="split">
          <aside>
            <input placeholder="Search cards…" value={query} onChange={(e) => setQuery(e.target.value)} />
            <label className="check">
              <input type="checkbox" checked={manualOnly} onChange={(e) => setManualOnly(e.target.checked)} />
              Only promos, chases and autos
            </label>
            <button
              onClick={() => {
                setSelectedId(null)
                setDraft(blankCard())
              }}
            >
              + New card
            </button>
            <ul>
              {list.map((c) => (
                <li key={c.id}>
                  <button className={c.id === selectedId ? 'on' : ''} onClick={() => select(c)}>
                    <span className="mono">{c.cardNo || c.set}</span> · {c.name}
                    {!c.image && <em> · no picture</em>}
                  </button>
                </li>
              ))}
            </ul>
            <p className="hint">{list.length} shown</p>
          </aside>

          <section>
            {!draft ? (
              <p className="hint">
                Pick a card, or add a promo, chase or autograph. Season cards come from the checklist via{' '}
                <code>npm run import</code>, so they can't be edited here; fix them in <code>data/corrections.json</code>.
              </p>
            ) : (
              <div className="form">
                <h2>{draft.id ? draft.name : 'New card'}</h2>
                {official && <p className="hint">From the checklist. Read-only here.</p>}
                <fieldset disabled={official}>
                  <div className="grid">
                    <Field label="Name">
                      <input value={draft.name} onChange={(e) => update({ name: e.target.value })} />
                    </Field>
                    <Field label="Group">
                      <select value={draft.set} onChange={(e) => update({ set: e.target.value })}>
                        <option value="">—</option>
                        {manualSets.map((s) => (
                          <option key={s.code} value={s.code}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Type">
                      <select value={draft.category} onChange={(e) => update({ category: e.target.value as Category })}>
                        {CATEGORIES.map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Date (blank if unknown)">
                      <input type="date" value={draft.date ?? ''} onChange={(e) => update({ date: e.target.value || null })} />
                    </Field>
                    <Field label="Card number (optional)">
                      <input value={draft.cardNo} onChange={(e) => update({ cardNo: e.target.value })} />
                    </Field>
                    <Field label="Subjects, comma-separated">
                      <input
                        value={draft.subjects.join(', ')}
                        onChange={(e) => update({ subjects: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                      />
                    </Field>
                  </div>

                  <Field label="Parallels: leave the print run blank if unknown">
                    <div className="sources">
                      {draft.parallels.map((p, i) => (
                        <div className="source" key={i}>
                          <input
                            placeholder="Parallel name, e.g. Gold"
                            value={p.name}
                            onChange={(e) =>
                              update({ parallels: draft.parallels.map((q, j) => (j === i ? { ...q, name: e.target.value } : q)) })
                            }
                          />
                          <input
                            placeholder="Print run"
                            inputMode="numeric"
                            value={p.printRun ?? ''}
                            onChange={(e) => {
                              const n = e.target.value === '' ? null : Number(e.target.value)
                              update({ parallels: draft.parallels.map((q, j) => (j === i ? { ...q, printRun: n, headerPrintRun: n } : q)) })
                            }}
                          />
                          <button onClick={() => update({ parallels: draft.parallels.filter((_, j) => j !== i) })}>Remove</button>
                        </div>
                      ))}
                      <button
                        onClick={() => update({ parallels: [...draft.parallels, { name: '', printRun: null, headerPrintRun: null }] })}
                      >
                        + Parallel
                      </button>
                    </div>
                  </Field>

                  <Field label="Picture">
                    <div className="image-row">
                      {draft.image && <img src={`/card-images/${draft.image}`} alt="" />}
                      <input type="file" accept="image/*" onChange={onImage} />
                    </div>
                  </Field>
                  <Field label="Or a picture link to download later (scripts/fetch-images.mjs)">
                    <input value={draft.imageUrl ?? ''} onChange={(e) => update({ imageUrl: e.target.value || undefined })} />
                  </Field>

                  <Field label="Notes: say where a picture came from if it's a seller's listing">
                    <textarea rows={3} value={draft.notes} onChange={(e) => update({ notes: e.target.value })} />
                  </Field>
                  <Field label="To check, one per line (shown on the card's page)">
                    <textarea
                      rows={2}
                      value={draft.flags.join('\n')}
                      onChange={(e) => update({ flags: e.target.value.split('\n').filter((l) => l.trim()) })}
                    />
                  </Field>

                  <Field label="Sources: at least one">
                    <div className="sources">
                      {draft.sources.map((s, i) => (
                        <div className="source" key={i}>
                          <input
                            placeholder="Label"
                            value={s.label}
                            onChange={(e) =>
                              update({ sources: draft.sources.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })
                            }
                          />
                          <input
                            placeholder="https://…"
                            value={s.url}
                            onChange={(e) =>
                              update({ sources: draft.sources.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })
                            }
                          />
                          <button onClick={() => update({ sources: draft.sources.filter((_, j) => j !== i) })}>Remove</button>
                        </div>
                      ))}
                      <button onClick={() => update({ sources: [...draft.sources, { label: '', url: '' }] })}>+ Source</button>
                    </div>
                  </Field>
                </fieldset>

                {!official && (
                  <div className="actions">
                    <button className="primary" onClick={applyDraft}>
                      {draft.id ? 'Update card' : 'Add card'}
                    </button>
                    {draft.id && (
                      <button className="danger" onClick={remove}>
                        Remove
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {children}
    </label>
  )
}

function SetsEditor({ sets, onChange }: { sets: CardSet[]; onChange: (s: CardSet[]) => void }) {
  const edit = (i: number, patch: Partial<CardSet>) => onChange(sets.map((s, j) => (j === i ? { ...s, ...patch } : s)))
  return (
    <div className="sets-editor">
      <p className="hint">
        Groups for cards the checklist leaves out. Each group's note should say it isn't an official product code.
      </p>
      {sets.map((s, i) => (
        <div className="set-card" key={i}>
          <div className="grid">
            <Field label="Code">
              <input value={s.code} onChange={(e) => edit(i, { code: e.target.value.toUpperCase() })} />
            </Field>
            <Field label="Name">
              <input value={s.name} onChange={(e) => edit(i, { name: e.target.value })} />
            </Field>
            <Field label="Type">
              <select value={s.category} onChange={(e) => edit(i, { category: e.target.value as Category })}>
                {CATEGORIES.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Date">
              <input type="date" value={s.releaseDate} onChange={(e) => edit(i, { releaseDate: e.target.value })} />
            </Field>
          </div>
          <Field label="Note">
            <textarea rows={2} value={s.note ?? ''} onChange={(e) => edit(i, { note: e.target.value })} />
          </Field>
          <button className="danger" onClick={() => onChange(sets.filter((_, j) => j !== i))}>
            Remove group
          </button>
        </div>
      ))}
      <button
        onClick={() =>
          onChange([...sets, { code: '', name: '', category: 'promo', releaseDate: '', note: 'Not an official product code.' }])
        }
      >
        + New group
      </button>
    </div>
  )
}
