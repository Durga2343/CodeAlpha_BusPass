import mongoose from 'mongoose'

/**
 * Dedicated atomic seat-lock collection.
 * The unique compound index on (bus, travelDate, seatNumber) prevents
 * two concurrent booking requests from ever reserving the same seat.
 */
const seatReservationSchema = new mongoose.Schema(
  {
    bus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bus',
      required: true,
    },
    travelDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    seatNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

seatReservationSchema.index({ bus: 1, travelDate: 1, seatNumber: 1 }, { unique: true })

export const SeatReservation = mongoose.model('SeatReservation', seatReservationSchema)

