import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

const PLUGGY_BASE = 'https://api.pluggy.ai'

// Autentica com o Pluggy e retorna um access token
async function getAccessToken(): Promise<string> {
  const res = await axios.post(`${PLUGGY_BASE}/auth`, {
    clientId: process.env.PLUGGY_CLIENT_ID,
    clientSecret: process.env.PLUGGY_CLIENT_SECRET,
  })
  return res.data.apiKey
}

// GET /api/pluggy?action=connect-token → gera token para o widget de conexão
// GET /api/pluggy?action=accounts      → lista contas
// GET /api/pluggy?action=transactions  → extrato
export async function GET(req: NextRequest) {
  const action = req.nextUrl.searchParams.get('action')

  try {
    const token = await getAccessToken()
    const headers = { 'X-API-KEY': token }

    if (action === 'connect-token') {
      // Widget de conexão de banco
      const res = await axios.post(`${PLUGGY_BASE}/connect_token`, {}, { headers })
      return NextResponse.json({ connectToken: res.data.accessToken })
    }

    if (action === 'accounts') {
      const itemId = req.nextUrl.searchParams.get('itemId')
      const res = await axios.get(`${PLUGGY_BASE}/accounts?itemId=${itemId}`, { headers })
      return NextResponse.json(res.data)
    }

    if (action === 'transactions') {
      const accountId = req.nextUrl.searchParams.get('accountId')
      const from = req.nextUrl.searchParams.get('from') || new Date(new Date().setDate(1)).toISOString().split('T')[0]
      const to = req.nextUrl.searchParams.get('to') || new Date().toISOString().split('T')[0]
      const res = await axios.get(`${PLUGGY_BASE}/transactions?accountId=${accountId}&from=${from}&to=${to}`, { headers })
      return NextResponse.json(res.data)
    }

    return NextResponse.json({ error: 'Ação inválida' }, { status: 400 })
  } catch (error: unknown) {
    console.error('Erro Pluggy:', error)
    return NextResponse.json({ error: 'Erro ao comunicar com Pluggy' }, { status: 500 })
  }
}

// POST /api/pluggy → webhook do Pluggy (atualizações em tempo real)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log('Webhook Pluggy recebido:', body.event, body.id)

    // Aqui você processa os eventos:
    // - item:updated → sincroniza transações novas
    // - item:error → notifica o usuário
    if (body.event === 'item/updated') {
      // TODO: buscar novas transações e salvar no banco
      console.log('Item atualizado:', body.id)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    return NextResponse.json({ error: 'Erro no webhook' }, { status: 500 })
  }
}
