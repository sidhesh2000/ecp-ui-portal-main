const express = require('express');
const router = express.Router();

// Health endpoints
router.get('/healthz', (req, res) => {
	res.json({
		"ok": true
	});
});

router.get('/health/redis', (req, res) => {
	res.json({
		"redis": "ok"
	});
});

module.exports = router;