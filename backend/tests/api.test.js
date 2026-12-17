import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server'
import request from 'supertest'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'test-jwt-secret-key-for-cloudbus'
process.env.QR_SECRET = 'test-qr-hmac-secret-for-cloudbus'

const { default: app } = await import('../app.js')
const { connectDB, disconnectDB } = await import('../config/db.js')
const { seedDatabase } = await import('../services/seedService.js')
const { Bus } = await import('../models/Bus.js')

let mongod
let passengerToken
let adminToken
let testBusId
let testBusPrice
let createdBookingId
let createdQrToken

const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

describe('CloudBus Backend API & Security Suite', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create()
    await connectDB(mongod.getUri())
    await seedDatabase({ quiet: true })
  })

  after(async () => {
    await disconnectDB()
    if (mongod) await mongod.stop()
  })

  it('1. GET /api/health returns healthy status and DB connected', async () => {
    const res = await request(app).get('/api/health').expect(200)
    assert.equal(res.body.status, 'ok')
    assert.equal(res.body.database, 'connected')
    assert.ok(res.body.timestamp)
  })

  it('2. Registration, duplicate email rejection, and login with JWT', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Traveler',
        email: 'traveler@example.com',
        phone: '9876501234',
        password: 'Password123',
      })
      .expect(201)

    assert.ok(reg.body.token)
    assert.equal(reg.body.user.role, 'user')
    assert.equal(reg.body.user.passwordHash, undefined)

    // Duplicate registration rejected
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Traveler',
        email: 'traveler@example.com',
        phone: '9876501234',
        password: 'Password123',
      })
      .expect(409)

    // Login succeeds
    const login = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'traveler@example.com',
        password: 'Password123',
      })
      .expect(200)

    passengerToken = login.body.token
    assert.ok(passengerToken)

    // Admin login
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@cloudbus.com',
        password: 'Admin@123',
      })
      .expect(200)

    adminToken = adminLogin.body.token
    assert.equal(adminLogin.body.user.role, 'admin')
  })

  it('3. Bus search supports route filtering and pagination', async () => {
    const res = await request(app)
      .get('/api/buses')
      .query({ source: 'Hyderabad', destination: 'Bengaluru', date: futureDate, page: 1, limit: 2 })
      .expect(200)

    assert.equal(res.body.success, true)
    assert.ok(Array.isArray(res.body.buses))
    assert.ok(res.body.buses.length > 0 && res.body.buses.length <= 2)
    assert.equal(res.body.pagination.page, 1)
    assert.equal(res.body.pagination.limit, 2)

    testBusId = res.body.buses[0]._id
    testBusPrice = res.body.buses[0].price
  })

  it('4. Seat map returns live booked seats for a bus and date', async () => {
    const res = await request(app)
      .get(`/api/buses/${testBusId}`)
      .query({ date: futureDate })
      .expect(200)

    assert.equal(res.body.bus._id, testBusId)
    assert.ok(Array.isArray(res.body.bookedSeats))
    assert.equal(res.body.availableSeats, res.body.bus.totalSeats)
  })

  it('5. Booking ignores tampered client prices, locks seats, and issues signed QR pass', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${passengerToken}`)
      .send({
        busId: testBusId,
        travelDate: futureDate,
        seats: ['3A', '3B'],
        passengers: [
          { seatNumber: '3A', name: 'Test Traveler', age: 28, gender: 'Male' },
          { seatNumber: '3B', name: 'Companion Traveler', age: 26, gender: 'Female' },
        ],
        // Malicious price tampering attempt from client:
        price: 1,
        totalAmount: 2,
      })
      .expect(201)

    const booking = res.body.booking
    assert.ok(booking.bookingId.startsWith('CBP-'))
    assert.equal(booking.unitPrice, testBusPrice)
    assert.equal(booking.totalAmount, testBusPrice * 2)
    assert.ok(booking.qrToken)
    assert.ok(booking.qrCodeDataUrl.startsWith('data:image/png;base64,'))

    createdBookingId = booking.bookingId
    createdQrToken = booking.qrToken
  })

  it('6. Duplicate seat booking prevention under concurrent requests', async () => {
    const attempt = () =>
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${passengerToken}`)
        .send({
          busId: testBusId,
          travelDate: futureDate,
          seats: ['5C'],
          passengers: [{ seatNumber: '5C', name: 'Racer', age: 30, gender: 'Male' }],
        })

    const [r1, r2] = await Promise.all([attempt(), attempt()])
    const statuses = [r1.status, r2.status].sort()
    assert.deepEqual(statuses, [201, 409])
  })

  it('7. QR verification succeeds for active ticket and rejects tampered signatures', async () => {
    const validRes = await request(app)
      .post('/api/bookings/verify')
      .send({ qrToken: createdQrToken })
      .expect(200)

    assert.equal(validRes.body.valid, true)
    assert.equal(validRes.body.booking.bookingId, createdBookingId)

    const parsed = JSON.parse(createdQrToken)
    parsed.signature = '0'.repeat(64)
    const tamperedRes = await request(app)
      .post('/api/bookings/verify')
      .send({ qrToken: JSON.stringify(parsed) })
      .expect(200)

    assert.equal(tamperedRes.body.valid, false)
  })

  it('8. Booking cancellation updates status, invalidates QR, and releases seats', async () => {
    const cancelRes = await request(app)
      .patch(`/api/bookings/${createdBookingId}/cancel`)
      .set('Authorization', `Bearer ${passengerToken}`)
      .expect(200)

    assert.equal(cancelRes.body.booking.status, 'cancelled')

    // QR verify should now report invalid because ticket is cancelled
    const verifyAfterCancel = await request(app)
      .post('/api/bookings/verify')
      .send({ qrToken: createdQrToken })
      .expect(200)
    assert.equal(verifyAfterCancel.body.valid, false)

    // Released seats 3A & 3B should be bookable again
    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${passengerToken}`)
      .send({
        busId: testBusId,
        travelDate: futureDate,
        seats: ['3A'],
        passengers: [{ seatNumber: '3A', name: 'Rebooker', age: 29, gender: 'Male' }],
      })
      .expect(201)
  })

  it('9. Admin authorization blocks normal users and permits admin CRUD & stats', async () => {
    await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${passengerToken}`)
      .expect(403)

    await request(app)
      .post('/api/buses')
      .set('Authorization', `Bearer ${passengerToken}`)
      .send({
        busNumber: 'CB-999',
        operator: 'Unauthorized',
        source: 'A',
        destination: 'B',
        departureTime: '10:00',
        arrivalTime: '12:00',
        duration: '2h',
        busType: 'AC Seater',
        price: 500,
      })
      .expect(403)

    const createdBus = await request(app)
      .post('/api/buses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        busNumber: 'CB-999',
        operator: 'Cloud Admin Coach',
        source: 'Kochi',
        destination: 'Bengaluru',
        departureTime: '20:00',
        arrivalTime: '06:00',
        duration: '10h 00m',
        busType: 'Volvo AC Sleeper',
        price: 1450,
        totalSeats: 40,
      })
      .expect(201)

    const busDoc = await Bus.findById(createdBus.body.bus._id)
    assert.equal(busDoc.price, 1450)

    const stats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200)
    assert.ok(stats.body.totalRevenue > 0)
    assert.ok(stats.body.totalBookings >= 3)

    await request(app)
      .delete(`/api/buses/${createdBus.body.bus._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200)
  })

  it('10. API validation and error handling return clean HTTP status codes', async () => {
    await request(app).get('/api/bookings/my').expect(401)
    await request(app).get('/api/nonexistent-endpoint').expect(404)
    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${passengerToken}`)
      .send({ busId: testBusId, travelDate: 'invalid-date', seats: [] })
      .expect(400)
  })
})

