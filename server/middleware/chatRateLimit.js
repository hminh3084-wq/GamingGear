const requests = new Map();

function chatRateLimit(req, res, next) {
    const limit = Math.max(1, Number(process.env.CHAT_RATE_LIMIT_PER_MIN) || 15);
    const now = Date.now();
    const windowStart = now - 60_000;
    const timestamps = (requests.get(req.ip) || []).filter(time => time > windowStart);
    if (timestamps.length >= limit) {
        return res.status(429).json({ error: 'Bạn gửi hơi nhanh, đợi vài giây rồi thử lại nhé.', code: 'RATE_LIMITED' });
    }
    timestamps.push(now);
    requests.set(req.ip, timestamps);
    next();
}

module.exports = chatRateLimit;
