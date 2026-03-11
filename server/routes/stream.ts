import { Router, type Request, type Response } from 'express';

const router = Router();

// Map of SSE client response objects
export const sseClients = new Set<Response>();

/**
 * GET /api/stream
 * Server-Sent Events endpoint that frontend listens to for real-time updates
 */
router.get('/', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    res.flushHeaders();

    sseClients.add(res);
    console.log(`📡 SSE client connected (total: ${sseClients.size})`);

    // Keep-alive ping every 25s
    const ping = setInterval(() => {
        res.write('event: ping\ndata: {}\n\n');
    }, 25_000);

    req.on('close', () => {
        clearInterval(ping);
        sseClients.delete(res);
        console.log(`📡 SSE client disconnected (total: ${sseClients.size})`);
    });
});

/**
 * Broadcast an event to all connected SSE clients
 */
export function broadcastEvent(event: string, data: unknown) {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const client of sseClients) {
        try {
            client.write(payload);
        } catch {
            sseClients.delete(client);
        }
    }
}

export default router;
