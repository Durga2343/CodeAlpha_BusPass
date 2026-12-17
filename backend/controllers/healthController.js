import { getDbState } from '../config/db.js'
import { env } from '../config/env.js'

export function getHealth(_req, res) {
  const dbState = getDbState()
  const isHealthy = dbState === 'connected'

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    service: 'cloudbus-api',
    database: dbState,
    instanceId: env.instanceId,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  })
}

