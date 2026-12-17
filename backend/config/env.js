import dotenv from 'dotenv'

dotenv.config()

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'test' ? 'test-jwt-secret-key' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  qrSecret: process.env.QR_SECRET || (process.env.NODE_ENV === 'test' ? 'test-qr-hmac-secret' : ''),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  instanceId: process.env.INSTANCE_ID || process.env.HOSTNAME || 'cloudbus-api-node',
}

export function validateEnv() {
  const missing = []
  if (!env.mongoUri) missing.push('MONGO_URI')
  if (!env.jwtSecret) missing.push('JWT_SECRET')
  if (!env.qrSecret) missing.push('QR_SECRET')

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }
}

