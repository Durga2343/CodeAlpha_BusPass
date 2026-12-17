import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { Booking } from '../models/Booking.js'
import { Bus } from '../models/Bus.js'
import { Route } from '../models/Route.js'
import { SeatReservation } from '../models/SeatReservation.js'
import { User } from '../models/User.js'
import { generateBookingId } from '../utils/crypto.js'
import { generateBookingQr } from './qrService.js'

const SEED_ROUTES = [
  { from: 'Hyderabad', to: 'Bengaluru', duration: '8h 45m', priceFrom: 649 },
  { from: 'Mumbai', to: 'Pune', duration: '3h 20m', priceFrom: 499 },
  { from: 'Delhi', to: 'Jaipur', duration: '5h 10m', priceFrom: 799 },
  { from: 'Chennai', to: 'Bengaluru', duration: '6h 00m', priceFrom: 699 },
  { from: 'Bengaluru', to: 'Goa', duration: '10h 30m', priceFrom: 1499 },
  { from: 'Hyderabad', to: 'Chennai', duration: '11h 15m', priceFrom: 1099 },
]

const SEED_BUSES = [
  {
    busNumber: 'CB-101',
    operator: 'Cloud Express',
    source: 'Hyderabad',
    destination: 'Bengaluru',
    departureTime: '21:30',
    arrivalTime: '06:15',
    duration: '8h 45m',
    busType: 'Volvo AC Sleeper',
    price: 1299,
    totalSeats: 40,
    amenities: ['WiFi', 'USB charging', 'Blanket', 'Water'],
    rating: 4.8,
  },
  {
    busNumber: 'CB-102',
    operator: 'Sunset Travels',
    source: 'Hyderabad',
    destination: 'Bengaluru',
    departureTime: '22:45',
    arrivalTime: '07:30',
    duration: '8h 45m',
    busType: 'AC Seater',
    price: 899,
    totalSeats: 40,
    amenities: ['WiFi', 'Reading light'],
    rating: 4.4,
  },
  {
    busNumber: 'CB-103',
    operator: 'Amber Line',
    source: 'Hyderabad',
    destination: 'Bengaluru',
    departureTime: '06:00',
    arrivalTime: '14:20',
    duration: '8h 20m',
    busType: 'Non-AC Seater',
    price: 649,
    totalSeats: 40,
    amenities: ['Charging point'],
    rating: 4.1,
  },
  {
    busNumber: 'CB-201',
    operator: 'Cloud Express',
    source: 'Mumbai',
    destination: 'Pune',
    departureTime: '07:15',
    arrivalTime: '10:35',
    duration: '3h 20m',
    busType: 'Volvo AC Seater',
    price: 599,
    totalSeats: 40,
    amenities: ['WiFi', 'USB charging', 'Snacks'],
    rating: 4.8,
  },
  {
    busNumber: 'CB-202',
    operator: 'Deccan Rider',
    source: 'Mumbai',
    destination: 'Pune',
    departureTime: '18:00',
    arrivalTime: '21:25',
    duration: '3h 25m',
    busType: 'AC Seater',
    price: 499,
    totalSeats: 40,
    amenities: ['USB charging'],
    rating: 4.3,
  },
  {
    busNumber: 'CB-301',
    operator: 'Royal Cloud',
    source: 'Delhi',
    destination: 'Jaipur',
    departureTime: '08:30',
    arrivalTime: '13:40',
    duration: '5h 10m',
    busType: 'Volvo AC Sleeper',
    price: 999,
    totalSeats: 40,
    amenities: ['WiFi', 'Blanket', 'Water'],
    rating: 4.6,
  },
  {
    busNumber: 'CB-302',
    operator: 'Amber Line',
    source: 'Delhi',
    destination: 'Jaipur',
    departureTime: '16:45',
    arrivalTime: '22:00',
    duration: '5h 15m',
    busType: 'AC Seater',
    price: 799,
    totalSeats: 40,
    amenities: ['USB charging'],
    rating: 4.2,
  },
  {
    busNumber: 'CB-401',
    operator: 'Cloud Express',
    source: 'Chennai',
    destination: 'Bengaluru',
    departureTime: '23:00',
    arrivalTime: '05:00',
    duration: '6h 00m',
    busType: 'Volvo AC Sleeper',
    price: 1099,
    totalSeats: 40,
    amenities: ['WiFi', 'USB charging', 'Blanket'],
    rating: 4.5,
  },
  {
    busNumber: 'CB-402',
    operator: 'Coastal Coach',
    source: 'Chennai',
    destination: 'Bengaluru',
    departureTime: '09:15',
    arrivalTime: '15:30',
    duration: '6h 15m',
    busType: 'AC Seater',
    price: 699,
    totalSeats: 40,
    amenities: ['Water'],
    rating: 4.0,
  },
  {
    busNumber: 'CB-501',
    operator: 'Sunset Travels',
    source: 'Bengaluru',
    destination: 'Goa',
    departureTime: '20:00',
    arrivalTime: '06:30',
    duration: '10h 30m',
    busType: 'Volvo AC Sleeper',
    price: 1699,
    totalSeats: 40,
    amenities: ['WiFi', 'Blanket', 'Snacks', 'Water'],
    rating: 4.9,
  },
  {
    busNumber: 'CB-601',
    operator: 'Royal Cloud',
    source: 'Hyderabad',
    destination: 'Chennai',
    departureTime: '19:45',
    arrivalTime: '07:00',
    duration: '11h 15m',
    busType: 'Volvo AC Sleeper',
    price: 1399,
    totalSeats: 40,
    amenities: ['WiFi', 'USB charging', 'Blanket'],
    rating: 4.6,
  },
  {
    busNumber: 'CB-701',
    operator: 'Deccan Rider',
    source: 'Pune',
    destination: 'Mumbai',
    departureTime: '06:30',
    arrivalTime: '09:50',
    duration: '3h 20m',
    busType: 'AC Seater',
    price: 549,
    totalSeats: 40,
    amenities: ['USB charging', 'Water'],
    rating: 4.4,
  },
  {
    busNumber: 'CB-801',
    operator: 'Cloud Express',
    source: 'Bengaluru',
    destination: 'Hyderabad',
    departureTime: '22:00',
    arrivalTime: '06:40',
    duration: '8h 40m',
    busType: 'Volvo AC Sleeper',
    price: 1249,
    totalSeats: 40,
    amenities: ['WiFi', 'Blanket'],
    rating: 4.5,
  },
]

export async function seedDatabase({ quiet = false } = {}) {
  const adminEmail = 'admin@cloudbus.com'
  const passengerEmail = 'passenger@cloudbus.com'

  let adminUser = await User.findOne({ email: adminEmail })
  if (!adminUser) {
    adminUser = await User.create({
      name: 'CloudBus Admin',
      email: adminEmail,
      phone: '9000000001',
      passwordHash: await bcrypt.hash('Admin@123', 10),
      role: 'admin',
    })
  }

  let passengerUser = await User.findOne({ email: passengerEmail })
  if (!passengerUser) {
    passengerUser = await User.create({
      name: 'Aarav Mehta',
      email: passengerEmail,
      phone: '9876543210',
      passwordHash: await bcrypt.hash('Pass@123', 10),
      role: 'user',
    })
  }

  for (const route of SEED_ROUTES) {
    await Route.updateOne(
      { from: route.from, to: route.to },
      { $setOnInsert: route },
      { upsert: true },
    )
  }

  for (const bus of SEED_BUSES) {
    await Bus.updateOne(
      { busNumber: bus.busNumber },
      { $setOnInsert: bus },
      { upsert: true },
    )
  }

  const bookingCount = await Booking.countDocuments()
  if (bookingCount === 0) {
    const sampleBus = await Bus.findOne({ busNumber: 'CB-101' })
    if (sampleBus) {
      const today = new Date().toISOString().slice(0, 10)
      const seats = ['1A', '1B']
      const bookingObjectId = new mongoose.Types.ObjectId()
      const bookingId = generateBookingId(today)
      const qr = await generateBookingQr({
        bookingId,
        busId: sampleBus._id,
        travelDate: today,
        seats,
      })

      await SeatReservation.insertMany(
        seats.map((seatNumber) => ({
          bus: sampleBus._id,
          travelDate: today,
          seatNumber,
          booking: bookingObjectId,
          user: passengerUser._id,
        })),
      )

      await Booking.create({
        _id: bookingObjectId,
        bookingId,
        user: passengerUser._id,
        bus: sampleBus._id,
        busSnapshot: {
          busNumber: sampleBus.busNumber,
          operator: sampleBus.operator,
          source: sampleBus.source,
          destination: sampleBus.destination,
          departureTime: sampleBus.departureTime,
          arrivalTime: sampleBus.arrivalTime,
          duration: sampleBus.duration,
          busType: sampleBus.busType,
        },
        travelDate: today,
        seats,
        passengers: [
          { seatNumber: '1A', name: 'Aarav Mehta', age: 27, gender: 'Male' },
          { seatNumber: '1B', name: 'Riya Mehta', age: 25, gender: 'Female' },
        ],
        unitPrice: sampleBus.price,
        totalAmount: seats.length * sampleBus.price,
        status: 'confirmed',
        ...qr,
      })
    }
  }

  if (!quiet) {
    console.log('Seed completed: Admin, Demo Passenger, 6 Routes, 13 Buses, Sample Booking.')
  }
}

