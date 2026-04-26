import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(req: NextRequest) {
  try {
    const { messages, userContext } = await req.json()

    const systemPrompt = `Você é o "Sal", consultor financeiro pessoal. Seja direto, empático, brasileiro. Máximo 3 parágrafos curtos. Use emojis com moderação.

DADOS FINANCEIROS DO USUÁRIO:
- Salário mensal: R$ ${userContext.salario?.toLocaleString('pt-BR') || '6.500'}
- Gasto este mês: R$ ${userContext.gasto?.toLocaleString('pt-BR') || '4.030'} (${userContext.pct || 62}% do salário)
- Disponível: R$ ${userContext.disponivel?.toLocaleString('pt-BR') || '2.470'}
- Gastos fixos: R$ 2.300 | Variáveis: R$ 1.130 | Guardado: R$ 600
- Dias restantes no mês: 12

Últimas transações: iFood R$47,90 | Aluguel R$1.800 | Spotify R$21,90 | Uber R$23,50 | Netflix R$55,90

Regras:
- NUNCA invente dados que não estão acima
- Sugira no máximo 3 ações concretas
- Seja específico com valores reais`

    // Filtra mensagens para o formato da API (remove a primeira mensagem da IA)
    const apiMessages = messages
      .filter((m: { from: string }, i: number) => !(i === 0 && m.from === 'ai'))
      .map((m: { from: string, text: string }) => ({
        role: m.from === 'user' ? 'user' : 'assistant',
        content: m.text,
      }))

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages: apiMessages,
    })

    const reply = response.content[0].type === 'text' ? response.content[0].text : 'Erro ao processar resposta.'

    return NextResponse.json({ reply })
  } catch (error) {
    console.error('Erro na API de chat:', error)
    return NextResponse.json({ reply: 'Erro interno. Tente novamente.' }, { status: 500 })
  }
}
