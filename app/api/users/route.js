// app/api/users/route.js
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { verifyToken } from "@/middleware/auth";

// Helper to check JWT token
async function checkAuth(req) {
  const { decoded, error } = await verifyToken(req);
  if (error) return { error };
  return { decoded };
}


export async function GET(req) {
  try {
    const auth = await checkAuth(req);
    if (auth.error) {
      return new Response(JSON.stringify({ message: auth.error }), { status: 401 });
    }

    await connectDB();

    const users = await User.find().select("-password").lean();

    return new Response(
      JSON.stringify({
        success: true,
        data: users
      }),
      { status: 200 }
    );

  } catch (err) {
    console.error("GET users error:", err);

    return new Response(
      JSON.stringify({ message: "Internal server error" }),
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const auth = await checkAuth(req);
    if (auth.error) {
      return new Response(JSON.stringify({ message: auth.error }), { status: 401 });
    }

    const { name, age, email, password } = await req.json();

    if (!name || !age || !email || !password) {
      return new Response(JSON.stringify({ message: "All fields are required" }), { status: 400 });
    }

    if (isNaN(age) || age < 1) {
      return new Response(JSON.stringify({ message: "Invalid age" }), { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(JSON.stringify({ message: "Invalid email format" }), { status: 400 });
    }

    if (password.length < 6) {
      return new Response(JSON.stringify({ message: "Password must be at least 6 characters" }), { status: 400 });
    }

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return new Response(JSON.stringify({ message: "User already exists" }), { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      age,
      email,
      password: hashedPassword
    });

    const userObj = user.toObject();
    delete userObj.password;

    return new Response(
      JSON.stringify({
        success: true,
        message: "User created",
        data: userObj
      }),
      { status: 201 }
    );

  } catch (err) {
    console.error("POST user error:", err);

    return new Response(
      JSON.stringify({ message: "Internal server error" }),
      { status: 500 }
    );
  }
}