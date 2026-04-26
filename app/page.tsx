'use client'

import { useState, useEffect, useRef } from 'react'

// ─── Tipos ───────────────────────────────────────────────
interface Transaction {
  id: number
  name: string
  category: string
  icon: string
  value: number
  essential: boolean
  time: string
}

interface Message {
  from: 'user' | 'ai'
  text: string
}

// ─── Dados mock (substituir pela API do Pluggy) ──────────
const mockTransactions: Transaction[] = [
  { id: 1, name: 'iFood', category: 'Alimentação', icon: '🍔', value: -47.90, essential: false, time: 'hoje, 12:34' },
  { id: 2, name: 'Nubank', category: 'Aluguel', icon: '🏠', value: -1800.00, essential: true, time: 'hoje, 08:00' },
  { id: 3, name: 'Spotify', category: 'Assinatura', icon: '🎵', value: -21.90, essential: false, time: 'ontem' },
  { id: 4, name: 'Mercado Pago', category: 'Transferência', icon: '💸', value: 200.00, essential: true, time: 'ontem' },
  { id: 5, name: 'Uber', category: 'Transporte', icon: '🚗', value: -23.50, essential: true, time: 'seg' },
  { id: 6, name: 'Farmácia', category: 'Saúde', icon: '💊', value: -89.00, essential: true, time: 'seg' },
  { id: 7, name: 'Netflix', category: 'Assinatura', icon: '🎬', value: -55.90, essential: false, time: 'dom' },
  { id: 8, name: 'Padaria', category: 'Alimentação', icon: '☕', value: -18.00, essential: true, time: 'dom' },
]

// ─── Componentes auxiliares ──────────────────────────────
function MiniChart({ data }: { data: number[] }) {
  const max = Math.max(...data)
  const h = 44, w = 200
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`).join(' ')
  return (
    <svg width={w} height={h} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill="url(#cg)" />
      <polyline points={pts} fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ProgressRing({ value, size = 130, stroke = 10, color = '#3B82F6' }: { value: number, size?: number, stroke?: number, color?: string }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const dash = (value / 100) * circ
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.34,1.56,0.64,1)' }} />
    </svg>
  )
}

// ─── App principal ───────────────────────────────────────
export default function SalApp() {
  const [tab, setTab] = useState<'home' | 'tx' | 'metas'>('home')
  const [showChat, setShowChat] = useState(false)
  const [chatMsg, setChatMsg] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    { from: 'ai', text: 'Oi! 👋 Sou o Sal. Você usou 62% do salário e faltam 12 dias pro mês acabar. Quer uma estratégia?' }
  ])
  const [loading, setLoading] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setTimeout(() => setAnimIn(true), 80) }, [])
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  const salario = 6500
  const gasto = 4030
  const pct = 62
  const disponivel = salario - gasto
  const weekData = [40, 65, 30, 80, 55, 90, 45]
  const weekLabels = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']

  async function sendMessage() {
    if (!chatMsg.trim() || loading) return
    const userMsg = chatMsg.trim()
    setChatMsg('')
    const newMessages: Message[] = [...messages, { from: 'user', text: userMsg }]
    setMessages(newMessages)
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, userContext: { salario, gasto, pct, disponivel } })
      })
      const data = await res.json()
      setMessages(m => [...m, { from: 'ai', text: data.reply || 'Erro ao responder.' }])
    } catch {
      setMessages(m => [...m, { from: 'ai', text: 'Problema de conexão. Tente de novo! 😅' }])
    }
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100dvh', background: 'linear-gradient(170deg, #090915 0%, #04040d 100%)', color: '#fff' }}>

      {/* ─── Barra de status fake iOS (em produção fica invisível) ─── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 24px 0', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>
        <span>9:41</span>
        <span style={{ letterSpacing: 3, fontSize: 8 }}>▪▪▪▪▪</span>
        <span>100%</span>
      </div>

      {/* ─── Área de scroll ─── */}
      <div style={{ paddingBottom: 90, overflowY: 'auto' }}>

        {/* ════ HOME ════ */}
        {tab === 'home' && (
          <>
            {/* Header */}
            <div style={{ padding: '10px 20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.38)' }}>Olá, Lucas 👋</div>
                <div style={{ fontSize: 21, fontWeight: 800, letterSpacing: -0.5 }}>Abril 2026</div>
              </div>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700 }}>L</div>
            </div>

            {/* Hero card */}
            <div style={{ margin: '14px 20px 0', background: 'linear-gradient(135deg, rgba(26,36,80,0.85), rgba(12,18,50,0.92))', borderRadius: 28, padding: '22px 22px 20px', border: '1px solid rgba(59,130,246,0.22)', position: 'relative', overflow: 'hidden', opacity: animIn ? 1 : 0, transform: animIn ? 'translateY(0)' : 'translateY(18px)', transition: 'all 0.65s cubic-bezier(0.34,1.56,0.64,1)' }}>
              <div style={{ position: 'absolute', top: -50, right: -40, width: 180, height: 180, background: 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.42)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 2 }}>disponível agora</div>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.05 }}>R$ {disponivel.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 3 }}>de R$ {salario.toLocaleString('pt-BR')} • 12 dias restantes</div>
              <div style={{ marginTop: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(255,255,255,0.35)', marginBottom: 5 }}>
                  <span>progresso mensal</span>
                  <span style={{ color: pct > 80 ? '#f87171' : '#60a5fa' }}>{pct}% gasto</span>
                </div>
                <div style={{ height: 5, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, borderRadius: 99, background: 'linear-gradient(90deg, #3B82F6, #60a5fa)', boxShadow: '0 0 10px rgba(59,130,246,0.5)', transition: 'width 1s ease' }} />
                </div>
              </div>
            </div>

            {/* Pilares */}
            <div style={{ display: 'flex', gap: 9, margin: '10px 20px 0' }}>
              {[{ l: 'Fixo', v: 'R$ 2,3k', c: '#f87171', icon: '🔴' }, { l: 'Variável', v: 'R$ 1,1k', c: '#fbbf24', icon: '🟡' }, { l: 'Guardado', v: 'R$ 600', c: '#34d399', icon: '🟢' }].map((p, i) => (
                <div key={p.l} style={{ flex: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 20, padding: '14px 12px', border: `1px solid ${p.c}1a`, opacity: animIn ? 1 : 0, transform: animIn ? 'translateY(0)' : 'translateY(14px)', transition: `all 0.5s ease ${0.45 + i * 0.08}s` }}>
                  <div style={{ fontSize: 14, marginBottom: 6 }}>{p.icon}</div>
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.38)', marginBottom: 2 }}>{p.l}</div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{p.v}</div>
                </div>
              ))}
            </div>

            {/* Gráfico */}
            <div style={{ margin: '10px 20px 0', background: 'rgba(255,255,255,0.035)', borderRadius: 22, padding: '18px', border: '1px solid rgba(255,255,255,0.055)', opacity: animIn ? 1 : 0, transition: 'opacity 0.6s ease 0.55s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.32)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: 0.8 }}>gastos — últimos 7 dias</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>R$ 354,20</div>
                </div>
                <span style={{ fontSize: 10, color: '#34d399', background: 'rgba(52,211,153,0.1)', padding: '4px 10px', borderRadius: 99, border: '1px solid rgba(52,211,153,0.2)' }}>↓ 12% vs anterior</span>
              </div>
              <MiniChart data={weekData} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                {weekLabels.map(l => <span key={l} style={{ fontSize: 9, color: 'rgba(255,255,255,0.22)', width: 28, textAlign: 'center' }}>{l}</span>)}
              </div>
            </div>

            {/* Transações recentes */}
            <div style={{ padding: '0 20px', marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ fontSize: 17, fontWeight: 700 }}>Recentes</div>
                <button onClick={() => setTab('tx')} style={{ background: 'none', border: 'none', color: '#3B82F6', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>ver tudo</button>
              </div>
              {mockTransactions.slice(0, 4).map((tx, i) => (
                <TransactionRow key={tx.id} tx={tx} animIn={animIn} delay={0.6 + i * 0.06} />
              ))}
            </div>
          </>
        )}

        {/* ════ EXTRATO ════ */}
        {tab === 'tx' && (
          <div style={{ padding: '0 20px' }}>
            <div style={{ paddingTop: 14, marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>Abril 2026</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>Extrato</div>
            </div>
            <div style={{ display: 'flex', gap: 7, marginBottom: 14, overflowX: 'auto', paddingBottom: 2 }}>
              {['Todos', 'Alimentação', 'Transporte', 'Lazer', 'Assinaturas'].map((f, i) => (
                <div key={f} style={{ flexShrink: 0, fontSize: 12, fontWeight: 600, padding: '6px 14px', borderRadius: 99, background: i === 0 ? '#3B82F6' : 'rgba(255,255,255,0.07)', color: i === 0 ? '#fff' : 'rgba(255,255,255,0.45)', cursor: 'pointer' }}>{f}</div>
              ))}
            </div>
            {mockTransactions.map((tx, i) => (
              <TransactionRow key={tx.id} tx={tx} animIn delay={0} />
            ))}
          </div>
        )}

        {/* ════ METAS ════ */}
        {tab === 'metas' && (
          <div style={{ padding: '0 20px' }}>
            <div style={{ paddingTop: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>Abril 2026</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>Metas do Mês</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20, position: 'relative' }}>
              <ProgressRing value={62} />
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1 }}>62%</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.32)', marginTop: 2 }}>do salário</div>
              </div>
            </div>
            {[
              { label: '🏠 Gastos Fixos', atual: 2300, meta: 2500, color: '#f87171', pct: 92 },
              { label: '🎮 Gastos Variáveis', atual: 1130, meta: 1500, color: '#fbbf24', pct: 75 },
              { label: '💰 Reserva de Emergência', atual: 600, meta: 1000, color: '#34d399', pct: 60 },
              { label: '✈️ Viagem Dezembro', atual: 250, meta: 800, color: '#a78bfa', pct: 31 },
            ].map(m => (
              <div key={m.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 20, padding: '15px', marginBottom: 9, border: `1px solid ${m.color}18` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{m.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: m.color }}>{m.pct}%</div>
                </div>
                <div style={{ height: 5, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${m.pct}%`, borderRadius: 99, background: m.color, boxShadow: `0 0 6px ${m.color}88`, transition: 'width 1s ease' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 6 }}>
                  <span>R$ {m.atual.toLocaleString('pt-BR')}</span>
                  <span>meta R$ {m.meta.toLocaleString('pt-BR')}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── FAB WhatsApp / IA ─── */}
      {!showChat && (
        <button onClick={() => setShowChat(true)} style={{ position: 'fixed', bottom: 96, right: 20, width: 50, height: 50, borderRadius: '50%', background: 'linear-gradient(135deg, #25D366, #128C7E)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, boxShadow: '0 4px 24px rgba(37,211,102,0.45)', zIndex: 10 }}>💬</button>
      )}

      {/* ─── Tab Bar ─── */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, height: 82, background: 'rgba(8,8,18,0.96)', backdropFilter: 'blur(30px)', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-around', paddingBottom: 14, zIndex: 5 }}>
        {[{ id: 'home', icon: '⊞', label: 'Início' }, { id: 'tx', icon: '↕', label: 'Extrato' }, { id: 'metas', icon: '◎', label: 'Metas' }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as 'home' | 'tx' | 'metas')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, background: 'none', border: 'none', cursor: 'pointer', color: tab === t.id ? '#3B82F6' : 'rgba(255,255,255,0.28)', fontSize: 10, fontWeight: tab === t.id ? 700 : 500, padding: '6px 16px' }}>
            <span style={{ fontSize: 22 }}>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* ─── Chat IA ─── */}
      {showChat && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,4,14,0.97)', backdropFilter: 'blur(30px)', display: 'flex', flexDirection: 'column', zIndex: 50 }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '50px 20px 14px', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginRight: 12, flexShrink: 0 }}>💸</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>Sal — IA Financeira</div>
              <div style={{ fontSize: 11, color: '#34d399' }}>● online agora</div>
            </div>
            <button onClick={() => setShowChat(false)} style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.08)', border: 'none', color: 'rgba(255,255,255,0.6)', fontSize: 16, cursor: 'pointer', width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ maxWidth: '82%', alignSelf: m.from === 'user' ? 'flex-end' : 'flex-start', background: m.from === 'user' ? 'linear-gradient(135deg, #2563EB, #3B82F6)' : 'rgba(255,255,255,0.07)', borderRadius: m.from === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px', padding: '10px 14px', fontSize: 13, lineHeight: 1.55, border: m.from === 'user' ? 'none' : '1px solid rgba(255,255,255,0.09)' }}>{m.text}</div>
            ))}
            {loading && <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.07)', borderRadius: '18px 18px 18px 4px', padding: '10px 14px', fontSize: 13, color: 'rgba(255,255,255,0.35)', border: '1px solid rgba(255,255,255,0.09)', fontStyle: 'italic' }}>digitando...</div>}
            <div ref={messagesEndRef} />
          </div>
          <div style={{ display: 'flex', gap: 10, padding: '12px 16px 28px', borderTop: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
            <input style={{ flex: 1, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 22, padding: '10px 16px', color: '#fff', fontSize: 14, outline: 'none' }} placeholder="Pergunte ao Sal..." value={chatMsg} onChange={e => setChatMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} />
            <button onClick={sendMessage} style={{ width: 42, height: 42, borderRadius: '50%', background: loading ? 'rgba(59,130,246,0.3)' : 'linear-gradient(135deg, #2563EB, #3B82F6)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0, alignSelf: 'flex-end' }}>➤</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Componente de linha de transação ────────────────────
function TransactionRow({ tx, animIn, delay }: { tx: Transaction, animIn: boolean, delay: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.035)', borderRadius: 16, padding: '11px 13px', marginBottom: 7, border: '1px solid rgba(255,255,255,0.055)', opacity: animIn ? 1 : 0, transform: animIn ? 'translateX(0)' : 'translateX(-12px)', transition: `all 0.4s ease ${delay}s` }}>
      <div style={{ width: 38, height: 38, borderRadius: 11, background: 'rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{tx.icon}</div>
      <div style={{ flex: 1, marginLeft: 11 }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>{tx.name}</div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 1 }}>{tx.category} • {tx.time}</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: tx.value < 0 ? '#f87171' : '#34d399' }}>{tx.value < 0 ? '-' : '+'}R$ {Math.abs(tx.value).toFixed(2)}</div>
        <div style={{ fontSize: 10, color: tx.essential ? '#34d399' : '#fbbf24', marginTop: 1 }}>{tx.essential ? '✓ essencial' : '⚡ opcional'}</div>
      </div>
    </div>
  )
}
