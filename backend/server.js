import app from './app.js'
import { connectDB, disconnectDB } from './config/db.js'
import { env, validateEnv } from './config/env.js'
import { seedDatabase } from './services/seedService.js'

async function startServer() {
  validateEnv()
  await connectDB()
  console.log(`Connected to MongoDB (${env.nodeEnv})`)

  if (env.nodeEnv !== 'production') {
    await seedDatabase()
  }

  const server = app.listen(env.port, () => {
    console.log(`CloudBus API [${env.instanceId}] listening on port ${env.port}`)
  })

  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Gracefully shutting down...`)
    server.close(async () => {
      await disconnectDB()
      process.exit(0)
    })
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

startServer().catch((err) => {
  console.error('Failed to start CloudBus backend:', err.message)
  process.exit(1)
})

