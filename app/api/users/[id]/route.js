import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { verifyToken } from "@/middleware/auth";
import mongoose from "mongoose";

async function checkAuth(req) {
  const { decoded, error } = await verifyToken(req);

  if (error) {
    return new Response(
      JSON.stringify({
        success: false,
        message: error,
      }),
      { status: 401 },
    );
  }

  return decoded;
}

export async function GET(req, context) {
  try {
    const auth = await checkAuth(req);
    if (auth instanceof Response) return auth;

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid user ID",
        }),
        { status: 400 },
      );
    }

    await connectDB();

    const user = await User.findById(id).select("-password").lean();

    if (!user) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "User not found",
        }),
        { status: 404 },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: user,
      }),
      { status: 200 },
    );
  } catch (err) {
    console.error("GET USER ERROR:", err);

    return new Response(
      JSON.stringify({
        success: false,
        message: "Internal server error",
      }),
      { status: 500 },
    );
  }
}

export async function PUT(req, context) {
  try {
    const auth = await checkAuth(req);
    if (auth instanceof Response) return auth;

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid user ID",
        }),
        { status: 400 },
      );
    }

    const { name, age, email, password } = await req.json();

    if (!name || !age || !email) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Name, age, and email are required",
        }),
        { status: 400 },
      );
    }

    if (isNaN(age) || age < 1) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid age value",
        }),
        { status: 400 },
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid email format",
        }),
        { status: 400 },
      );
    }

    await connectDB();

    const updateData = {
      name: name.trim(),
      age,
      email: email.trim(),
    };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const user = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .select("-password")
      .lean();

    if (!user) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "User not found",
        }),
        { status: 404 },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "User updated successfully",
        data: user,
      }),
      { status: 200 },
    );
  } catch (err) {
    console.error("PUT USER ERROR:", err);

    return new Response(
      JSON.stringify({
        success: false,
        message: "Internal server error",
      }),
      { status: 500 },
    );
  }
}

export async function PATCH(req, context) {
  try {
    const auth = await checkAuth(req);
    if (auth instanceof Response) return auth;

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid user ID",
        }),
        { status: 400 },
      );
    }

    const body = await req.json();

    const allowedFields = ["name", "age", "email", "password"];

    const updateData = {};

    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updateData[key] = body[key];
      }
    }

    if (updateData.age && (isNaN(updateData.age) || updateData.age < 1)) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid age value",
        }),
        { status: 400 },
      );
    }

    if (updateData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(updateData.email)) {
        return new Response(
          JSON.stringify({
            success: false,
            message: "Invalid email format",
          }),
          { status: 400 },
        );
      }

      updateData.email = updateData.email.trim();
    }

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    await connectDB();

    const user = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .select("-password")
      .lean();

    if (!user) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "User not found",
        }),
        { status: 404 },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "User updated successfully",
        data: user,
      }),
      { status: 200 },
    );
  } catch (err) {
    console.error("PATCH USER ERROR:", err);

    return new Response(
      JSON.stringify({
        success: false,
        message: "Internal server error",
      }),
      { status: 500 },
    );
  }
}

export async function DELETE(req, context) {
  try {
    const auth = await checkAuth(req);
    if (auth instanceof Response) return auth;

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid user ID",
        }),
        { status: 400 },
      );
    }

    await connectDB();

    const user = await User.findByIdAndDelete(id).lean();

    if (!user) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "User not found",
        }),
        { status: 404 },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "User deleted successfully",
      }),
      { status: 200 },
    );
  } catch (err) {
    console.error("DELETE USER ERROR:", err);

    return new Response(
      JSON.stringify({
        success: false,
        message: "Internal server error",
      }),
      { status: 500 },
    );
  }
}
