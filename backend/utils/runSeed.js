import { connectDB, disconnectDB } from '../config/db.js'
import { validateEnv } from '../config/env.js'
import { seedDatabase } from '../services/seedService.js'

async function run() {
  validateEnv()
  await connectDB()
  await seedDatabase()
  await disconnectDB()
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err.message)
    process.exit(1)
  })

