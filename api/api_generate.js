/**
 * ELISEO STUDIO - SERVERLESS INFRASTRUCTURE
 * Archivo: /api/generate.js (Desplegado en Vercel)
 * Soporta peticiones desde dominios externos (GitHub Pages)
 */

export default async function handler(req, res) {
    // 1. CONFIGURACIÓN DE CORS
    // Reemplaza '*' por 'https://tu-usuario.github.io' para máxima seguridad
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*'); 
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    // Manejar petición preflight (OPTIONS)
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_KEY;
    const { name, industry, details } = req.body;

    const systemPrompt = `Eres el Arquitecto de IA Senior de Eliseo Studio. 
    Diseña una arquitectura operativa de autoridad máxima. Responde solo en JSON.`;

    const userPrompt = `Brief: ${name}, Rubro: ${industry}, Desafíos: ${details}`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: userPrompt }] }],
                systemInstruction: { parts: [{ text: systemPrompt }] },
                generationConfig: { responseMimeType: "application/json" }
            })
        });

        const result = await response.json();
        
        if (!result.candidates) {
            throw new Error("Respuesta inválida de Gemini");
        }

        const jsonText = result.candidates[0].content.parts[0].text;
        return res.status(200).json(JSON.parse(jsonText));
    } catch (error) {
        console.error("Error:", error);
        return res.status(500).json({ error: 'Fallo en el motor Pulse' });
    }
}