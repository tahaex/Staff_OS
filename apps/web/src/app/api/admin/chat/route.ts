import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const { message } = await request.json()

        const n8nUrl = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/chat'

        // Basic Auth for n8n — configure via env vars
        const username = process.env.N8N_USER || 'admin@example.com'
        const password = process.env.N8N_PASSWORD || 'changeme'
        const auth = Buffer.from(`${username}:${password}`).toString('base64')

        const response = await fetch(n8nUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${auth}`
            },
            body: JSON.stringify({ chatInput: message }),
        })

        if (!response.ok) {
            throw new Error(`n8n error: ${response.statusText}`)
        }

        const data = await response.json()

        console.log("DEBUG: n8n raw response:", JSON.stringify(data, null, 2));

        let answer = "";

        // Handle various n8n response formats
        if (Array.isArray(data) && data.length > 0) {
            // Default n8n behavior: returns an array of items
            const item = data[0];
            answer = item.output || item.answer || JSON.stringify(item);
        } else if (data && typeof data === 'object') {
            // Custom response: returns a single object
            answer = data.answer || data.output || JSON.stringify(data);
        } else {
            // Fallback
            answer = String(data);
        }

        // Clean up quotes if n8n returned a JSON stringified string
        if (answer.startsWith('"') && answer.endsWith('"')) {
            try {
                answer = JSON.parse(answer);
            } catch (e) {
                // ignore
            }
        }

        return NextResponse.json({ answer })
    } catch (error) {
        console.error('Chat API Error:', error)
        return NextResponse.json(
            { answer: "Desole, je n'arrive pas a joindre mon cerveau (n8n). Verifiez que le workflow est actif." },
            { status: 500 }
        )
    }
}
