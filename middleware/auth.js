import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

export async function verifyToken(req) {
  try {
    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      return { decoded: null, error: "Authorization header missing" };
    }

    const parts = authHeader.split(" ");

    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return { decoded: null, error: "Invalid authorization format" };
    }

    const token = parts[1];

    const decoded = jwt.verify(token, JWT_SECRET);

    return { decoded, error: null };

  } catch (err) {

    if (err.name === "TokenExpiredError") {
      return { decoded: null, error: "Token expired" };
    }

    if (err.name === "JsonWebTokenError") {
      return { decoded: null, error: "Invalid token" };
    }

    return { decoded: null, error: "Authentication failed" };
  }
}