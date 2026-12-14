import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { getSession, setSession } from "@/lib/auth";
import User from "@/models/User";

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { username, email, oldPassword, newPassword } = await request.json();

    await connectDB();
    const user = await User.findById(session.id);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (newPassword) {
      if (!oldPassword) return NextResponse.json({ error: "Current password is required" }, { status: 400 });
      const valid = await bcrypt.compare(oldPassword, user.password);
      if (!valid) return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      user.password = await bcrypt.hash(newPassword, 12);
    }

    if (username && username.toLowerCase() !== user.username) {
      const exists = await User.findOne({ username: username.toLowerCase() });
      if (exists) return NextResponse.json({ error: "Username already taken" }, { status: 400 });
      user.username = username.toLowerCase();
    }

    if (email && email.toLowerCase() !== user.email) {
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) return NextResponse.json({ error: "Email already in use" }, { status: 400 });
      user.email = email.toLowerCase();
    }

    await user.save();
    await setSession({ id: user._id.toString(), username: user.username, email: user.email, role: user.role });

    return NextResponse.json({ success: true, user: { username: user.username, email: user.email } });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
