import dotenv from "dotenv"
dotenv.config()
import { OAuth2Client } from "google-auth-library"

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URL } = process.env;

const googleOauthClient = new OAuth2Client({
  clientId: GOOGLE_CLIENT_ID,
  clientSecret: GOOGLE_CLIENT_SECRET,
  redirectUri: GOOGLE_REDIRECT_URL,
});

export const generateOauth2Url = () =>
  googleOauthClient.generateAuthUrl({
    scope: ["https://www.googleapis.com/auth/userinfo.profile", "https://www.googleapis.com/auth/userinfo.email"],
  });

export const validateGoogleOauthCode = async (code) => {
  const response = await googleOauthClient.getToken(code)
  if (!response.tokens.id_token) {
    throw new Error("Code invalid")
  }

  const ticket = await googleOauthClient.verifyIdToken({
    idToken: response.tokens.id_token,
  })

  return ticket
}
export default googleOauthClient