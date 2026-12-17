import mongoose from 'mongoose'

const passengerSchema = new mongoose.Schema(
  {
    seatNumber: { type: String, required: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 1, max: 110 },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Male' },
  },
  { _id: false },
)

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bus',
      required: true,
      index: true,
    },
    busSnapshot: {
      busNumber: String,
      operator: String,
      source: String,
      destination: String,
      departureTime: String,
      arrivalTime: String,
      duration: String,
      busType: String,
    },
    travelDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
      index: true,
    },
    seats: {
      type: [String],
      required: true,
    },
    passengers: {
      type: [passengerSchema],
      default: [],
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 50,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 50,
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
      index: true,
    },
    qrSignature: {
      type: String,
      required: true,
    },
    qrToken: {
      type: String,
      required: true,
    },
    qrCodeDataUrl: {
      type: String,
      required: true,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
)

bookingSchema.index({ user: 1, createdAt: -1 })

export const Booking = mongoose.model('Booking', bookingSchema)

