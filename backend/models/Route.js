import mongoose from 'mongoose'

const routeSchema = new mongoose.Schema(
  {
    from: {
      type: String,
      required: true,
      trim: true,
    },
    to: {
      type: String,
      required: true,
      trim: true,
    },
    duration: {
      type: String,
      required: true,
      trim: true,
    },
    priceFrom: {
      type: Number,
      required: true,
      min: 50,
    },
  },
  {
    timestamps: true,
  },
)

routeSchema.index({ from: 1, to: 1 }, { unique: true })

export const Route = mongoose.model('Route', routeSchema)

