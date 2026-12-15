import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { dbConnect } from "@/lib/db/mongoose";
import { Admin, type AdminRole } from "@/lib/db/models";

export async function requireAdmin(): Promise<{ email: string; role: AdminRole }> {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email || !process.env.MONGODB_URI) {
    redirect("/admin/login");
  }
  await dbConnect();
  const admin = await Admin.findOne({ email }).lean();
  if (!admin || (admin.role !== "owner" && admin.role !== "editor")) {
    redirect("/admin/login");
  }
  return { email, role: admin.role };
}

export async function requireOwner(): Promise<{ email: string; role: "owner" }> {
  const admin = await requireAdmin();
  if (admin.role !== "owner") {
    redirect("/admin");
  }
  return { email: admin.email, role: "owner" };
}
