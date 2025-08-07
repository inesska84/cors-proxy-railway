const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

// Włącz CORS dla wszystkich domen
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'CORS Proxy for n8n webhook is running',
        timestamp: new Date().toISOString()
    });
});

// Main CORS proxy endpoint
app.post('/webhook', async (req, res) => {
    try {
        console.log('📨 Received request:', req.body);
        
        // n8n webhook URL
        const N8N_URL = 'https://anna2084.app.n8n.cloud/webhook/1221a370-32ad-4fd0-92d2-1a930407c2aa';
        
        // Forward request to n8n
        const response = await fetch(N8N_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(req.body)
        });
        
        console.log('📤 n8n response status:', response.status);
        
        // Get response text
        const responseText = await response.text();
        console.log('📥 n8n response:', responseText);
        
        // Try to parse as JSON, if fails send as text
        try {
            const jsonResponse = JSON.parse(responseText);
            res.status(response.status).json(jsonResponse);
        } catch (e) {
            res.status(response.status).send(responseText);
        }
        
    } catch (error) {
        console.error('❌ Proxy error:', error);
        res.status(500).json({ 
            error: 'Proxy error', 
            details: error.message 
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 CORS Proxy running on port ${PORT}`);
    console.log(`🎯 Proxying to: https://anna2084.app.n8n.cloud/webhook/1221a370-32ad-4fd0-92d2-1a930407c2aa`);
});