import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { message, history } = body

        if (!message) {
            return NextResponse.json({ error: 'Message required' }, { status: 400 })
        }

        const webhookUrl = process.env.N8N_EMPLOYEE_CHAT_WEBHOOK

        if (!webhookUrl) {
            return NextResponse.json({
                reply: "Le système de chat n'est pas encore connecté à n8n. Veuillez configurer la variable d'environnement N8N_EMPLOYEE_CHAT_WEBHOOK."
            })
        }

        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message,
                history: history || [], // Pass history to n8n
                timestamp: new Date().toISOString()
            }),
        })

        if (!response.ok) {
            throw new Error('n8n webhook error')
        }

        const data = await response.json()

        // Parse OpenAI format from n8n (HTTP OpenAI Chat node output)
        const botReply = data.choices?.[0]?.message?.content || data.reply || data.output || JSON.stringify(data)

        return NextResponse.json({
            reply: botReply
        })

    } catch (error) {
        console.error('AI Chat Error:', error)
        return NextResponse.json({
            error: 'Failed to communicate with AI helper'
        }, { status: 500 })
    }
}
