import dotenv from "dotenv"
dotenv.config()
import passport from "passport"
import { Strategy as GoogleStrategy } from "passport-google-oauth20"
import { MongoClient, ObjectId } from "mongodb"

const client = new MongoClient(process.env.MONGODB_URI)

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.BACKEND_URL || "http://localhost:5000"}/api/auth/google/callback`,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        await client.connect()
        const db = client.db("store-shoes-sport")
        const users = db.collection("users")

        // Check if user already exists
        let user = await users.findOne({ googleId: profile.id })

        if (user) {
          return done(null, user)
        }

        // Create new user
        const newUser = {
          googleId: profile.id,
          email: profile.emails[0].value,
          name: profile.displayName,
          avatar: profile.photos[0].value,
          createdAt: new Date(),
          shippingAddress: {
            street: "",
            city: "",
            postalCode: "",
            country: "",
          },
        }

        const result = await users.insertOne(newUser)
        user = { ...newUser, _id: result.insertedId }

        return done(null, user)
      } catch (error) {
        return done(error, null)
      }
    },
  ),
)

passport.serializeUser((user, done) => {
  done(null, user._id)
})

passport.deserializeUser(async (id, done) => {
  try {
    await client.connect()
    const db = client.db("store-shoes-sport")
    const user = await db.collection("users").findOne({ _id: new ObjectId(id) })
    done(null, user)
  } catch (error) {
    done(error, null)
  }
})

export default passport
