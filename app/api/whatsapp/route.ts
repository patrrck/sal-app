import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import twilio from 'twilio'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

// Contexto financeiro do usuário (em produção vem do banco de dados)
function getUserFinancialContext() {
  return {
    salario: 6500,
    gasto: 4030,
    pct: 62,
    disponivel: 2470,
    fixo: 2300,
    variavel: 1130,
    poupado: 600,
    diasRestantes: 12,
    transacoes: [
      'iFood R$47,90 - Alimentação',
      'Aluguel R$1.800 - Moradia',
      'Spotify R$21,90 - Assinatura',
      'Uber R$23,50 - Transporte',
      'Netflix R$55,90 - Assinatura',
    ]
  }
}

const SYSTEM_PROMPT = `Você é o "Sal", consultor financeiro pessoal via WhatsApp.
Você é direto, empático e brasileiro. Fala de forma natural, sem jargões.
Máximo 3 parágrafos curtos. Use emojis com moderação.

DADOS FINANCEIROS:
- Salário: R$ {salario}
- Gasto este mês: R$ {gasto} ({pct}% do salário)  
- Disponível: R$ {disponivel} | Dias restantes: {diasRestantes}
- Fixo: R$ {fixo} | Variável: R$ {variavel} | Guardado: R$ {poupado}
- Últimas transações: {transacoes}

Regras: NUNCA invente dados. Sugira máximo 3 ações concretas. Seja específico com valores.`

// POST /api/whatsapp → webhook do Twilio
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const body = formData.get('Body') as string
    const from = formData.get('From') as string // ex: "whatsapp:+5511999999999"

    if (!body || !from) {
      return new NextResponse('OK', { status: 200 })
    }

    console.log(`WhatsApp de ${from}: ${body}`)

    // Busca contexto financeiro do usuário
    const ctx = getUserFinancialContext()
    
    const systemFilled = SYSTEM_PROMPT
      .replace('{salario}', ctx.salario.toLocaleString('pt-BR'))
      .replace('{gasto}', ctx.gasto.toLocaleString('pt-BR'))
      .replace('{pct}', String(ctx.pct))
      .replace('{disponivel}', ctx.disponivel.toLocaleString('pt-BR'))
      .replace('{diasRestantes}', String(ctx.diasRestantes))
      .replace('{fixo}', ctx.fixo.toLocaleString('pt-BR'))
      .replace('{variavel}', ctx.variavel.toLocaleString('pt-BR'))
      .replace('{poupado}', ctx.poupado.toLocaleString('pt-BR'))
      .replace('{transacoes}', ctx.transacoes.join(' | '))

    // Chama Claude
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 800,
      system: systemFilled,
      messages: [{ role: 'user', content: body }],
    })

    const reply = response.content[0].type === 'text' ? response.content[0].text : 'Não consegui responder agora.'

    // Envia resposta via Twilio
    await twilioClient.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: from,
      body: reply,
    })

    return new NextResponse('OK', { status: 200 })
  } catch (error) {
    console.error('Erro no webhook WhatsApp:', error)
    return new NextResponse('OK', { status: 200 }) // Sempre retorna 200 pro Twilio
  }
}

// Função para enviar mensagem proativa (use em cron jobs)
export async function sendProactiveMessage(to: string, message: string) {
  await twilioClient.messages.create({
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
    to: `whatsapp:${to}`,
    body: message,
  })
}
