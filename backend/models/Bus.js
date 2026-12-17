import mongoose from 'mongoose'

const busSchema = new mongoose.Schema(
  {
    busNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    operator: {
      type: String,
      required: true,
      trim: true,
    },
    source: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    departureTime: {
      type: String,
      required: true,
      trim: true,
    },
    arrivalTime: {
      type: String,
      required: true,
      trim: true,
    },
    duration: {
      type: String,
      required: true,
      trim: true,
    },
    busType: {
      type: String,
      required: true,
      enum: ['Volvo AC Sleeper', 'Volvo AC Seater', 'AC Sleeper', 'AC Seater', 'Non-AC Seater'],
    },
    price: {
      type: Number,
      required: true,
      min: 50,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 16,
      max: 60,
      default: 40,
    },
    amenities: {
      type: [String],
      default: [],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4.5,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

busSchema.index({ source: 1, destination: 1, isActive: 1 })

export const Bus = mongoose.model('Bus', busSchema)

