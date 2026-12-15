import mongoose from 'mongoose'

export async function connectMongo(uri) {
  if (!uri) {
    throw new Error(
      'MONGODB_URI is missing. Copy server/.env.example to server/.env and add your MongoDB Atlas connection string.',
    )
  }

  mongoose.set('strictQuery', true)
  mongoose.connection.on('error', (error) => {
    console.error('[mongo] connection error:', error.message)
  })

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
  console.log('[mongo] connected')
}

export async function disconnectMongo() {
  await mongoose.disconnect()
}
