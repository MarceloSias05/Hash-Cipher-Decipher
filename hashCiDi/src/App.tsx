import { useState, useCallback } from 'react'
import './App.css'

// ─── Cipher Algorithms ────────────────────────────────────────────────────────

/** Caesar cipher: shifts each letter by `shift` positions in the alphabet */
function caesarCipher(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch >= 'a' ? 97 : 65
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base)
  })
}

function caesarDecipher(text: string, shift: number): string {
  return caesarCipher(text, -shift)
}

/** ROT13 — always shift by 13 */
function rot13(text: string): string {
  return caesarCipher(text, 13)
}

/** Atbash: A↔Z, B↔Y, … */
function atbash(text: string): string {
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch >= 'a' ? 97 : 65
    return String.fromCharCode(base + 25 - (ch.charCodeAt(0) - base))
  })
}

// ─── Types ────────────────────────────────────────────────────────────────────

type Algorithm = 'caesar' | 'rot13' | 'atbash'

interface AlgoOption {
  id: Algorithm
  label: string
  description: string
}

const ALGO_OPTIONS: AlgoOption[] = [
  { id: 'caesar', label: '🔐 Caesar', description: 'Shifts letters by N positions' },
  { id: 'rot13',  label: '🔄 ROT-13',  description: 'Rotates letters by 13 positions' },
  { id: 'atbash', label: '🔁 Atbash',  description: 'Mirrors the alphabet A↔Z' },
]

// ─── Component ───────────────────────────────────────────────────────────────

function App() {
  const [inputText, setInputText]   = useState('')
  const [cipheredText, setCiphered] = useState('')
  const [decipheredText, setDecipher] = useState('')
  const [algorithm, setAlgorithm]   = useState<Algorithm>('caesar')
  const [shift, setShift]           = useState(3)
  const [toast, setToast]           = useState(false)
  const [opCount, setOpCount]       = useState(0)

  const showToast = () => {
    setToast(true)
    setTimeout(() => setToast(false), 2000)
  }

  const handleCipher = useCallback(() => {
    if (!inputText.trim()) return
    let result = ''
    switch (algorithm) {
      case 'caesar': result = caesarCipher(inputText, shift); break
      case 'rot13':  result = rot13(inputText); break
      case 'atbash': result = atbash(inputText); break
    }
    setCiphered(result)
    setDecipher('')   // clear previous decipher when re-ciphering
    setOpCount(c => c + 1)
  }, [inputText, algorithm, shift])

  const handleDecipher = useCallback(() => {
    const source = cipheredText.trim()
    if (!source) return
    let result = ''
    switch (algorithm) {
      case 'caesar': result = caesarDecipher(source, shift); break
      case 'rot13':  result = rot13(source); break         // rot13 is self-inverse
      case 'atbash': result = atbash(source); break        // atbash is self-inverse
    }
    setDecipher(result)
    setOpCount(c => c + 1)
  }, [cipheredText, algorithm, shift])

  const handleClear = () => {
    setInputText('')
    setCiphered('')
    setDecipher('')
  }

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text).then(showToast)
  }

  const charCount = inputText.length
  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header__badge">
          <span className="header__badge-dot" />
          Lab 3 · Security &amp; Cryptography
        </div>
        <h1 className="header__title">Cipher &amp; Decipher</h1>
        <p className="header__subtitle">
          Encode and decode text using classical encryption algorithms
        </p>
      </header>

      {/* Algorithm Selector */}
      <div className="algo-selector" role="group" aria-label="Select algorithm">
        {ALGO_OPTIONS.map(opt => (
          <button
            key={opt.id}
            id={`algo-${opt.id}`}
            className={`algo-btn${algorithm === opt.id ? ' active' : ''}`}
            onClick={() => { setAlgorithm(opt.id); setCiphered(''); setDecipher('') }}
            title={opt.description}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Main Card */}
      <main className="card">

        {/* Shift input — only for Caesar */}
        {algorithm === 'caesar' && (
          <div className="shift-wrapper">
            <label className="field__label" htmlFor="shift-input">
              <span className="field__label-icon">↔</span>
              Shift value
            </label>
            <input
              id="shift-input"
              type="number"
              className="shift-input"
              min={1}
              max={25}
              value={shift}
              onChange={e => setShift(Number(e.target.value))}
            />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              (1 – 25)
            </span>
          </div>
        )}

        {/* Plain text input */}
        <div className="field">
          <label className="field__label" htmlFor="plain-text">
            <span className="field__label-icon">📝</span>
            Plain text
          </label>
          <textarea
            id="plain-text"
            className="field__textarea"
            placeholder="Type or paste your message here…"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            rows={4}
          />
        </div>

        {/* Action Buttons */}
        <div className="actions">
          <button id="btn-cipher" className="btn btn--cipher" onClick={handleCipher}>
            🔒 Cipher
          </button>
          <button
            id="btn-decipher"
            className="btn btn--decipher"
            onClick={handleDecipher}
            disabled={!cipheredText}
          >
            🔓 Decipher
          </button>
          <button id="btn-clear" className="btn btn--clear" onClick={handleClear}>
            🗑 Clear all
          </button>
        </div>

        {/* Divider */}
        <div className="divider">
          <div className="divider__line" />
          <span className="divider__label">Results</span>
          <div className="divider__line" />
        </div>

        {/* Results */}
        <section className="result-section" aria-label="Results">
          {/* Ciphered */}
          <div className={`result-card result-card--cipher${cipheredText ? ' has-content' : ''}`}>
            <div className="result-card__header">
              <span className="result-card__title">🔒 Ciphered text</span>
              {cipheredText && (
                <button
                  id="copy-cipher"
                  className="result-card__copy"
                  title="Copy to clipboard"
                  onClick={() => copyText(cipheredText)}
                  aria-label="Copy ciphered text"
                >
                  📋
                </button>
              )}
            </div>
            {cipheredText
              ? <p id="cipher-output" className="result-card__text">{cipheredText}</p>
              : <p className="result-card__placeholder">Ciphered text will appear here</p>
            }
          </div>

          {/* Deciphered */}
          <div className={`result-card result-card--decipher${decipheredText ? ' has-content' : ''}`}>
            <div className="result-card__header">
              <span className="result-card__title">🔓 Original text</span>
              {decipheredText && (
                <button
                  id="copy-decipher"
                  className="result-card__copy"
                  title="Copy to clipboard"
                  onClick={() => copyText(decipheredText)}
                  aria-label="Copy deciphered text"
                >
                  📋
                </button>
              )}
            </div>
            {decipheredText
              ? <p id="decipher-output" className="result-card__text">{decipheredText}</p>
              : <p className="result-card__placeholder">Deciphered text will appear here</p>
            }
          </div>
        </section>
      </main>

      {/* Stats */}
      <div className="stats" aria-label="Statistics">
        <div className="stat">
          <div className="stat__value">{charCount}</div>
          <div className="stat__label">Characters</div>
        </div>
        <div className="stat">
          <div className="stat__value">{wordCount}</div>
          <div className="stat__label">Words</div>
        </div>
        <div className="stat">
          <div className="stat__value">{opCount}</div>
          <div className="stat__label">Operations</div>
        </div>
      </div>

      {/* Copy Toast */}
      <div className={`copy-toast${toast ? ' show' : ''}`} role="status">
        ✓ Copied to clipboard
      </div>
    </div>
  )
}

export default App
