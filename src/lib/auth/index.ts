import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { Resend as ResendClient } from "resend";
import { dbConnect } from "@/lib/db/mongoose";
import { Admin } from "@/lib/db/models";
import { parseSeedEmails } from "@/lib/admin/allowlist";
import { mongooseAuthAdapter } from "./adapter";

/** Inserts ADMIN_SEED_EMAILS as owners when they are not already listed. */
export async function ensureSeedAdmins(): Promise<void> {
  if (!process.env.MONGODB_URI) return;
  const emails = parseSeedEmails(process.env.ADMIN_SEED_EMAILS);
  if (emails.length === 0) return;
  await dbConnect();
  await Promise.all(
    emails.map((email) =>
      Admin.updateOne(
        { email },
        { $setOnInsert: { email, role: "owner" } },
        { upsert: true },
      ),
    ),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: mongooseAuthAdapter(),
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  pages: {
    signIn: "/admin/login",
    verifyRequest: "/admin/login?sent=1",
    error: "/admin/login",
  },
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: process.env.EMAIL_FROM ?? "Association Moey <onboarding@resend.dev>",
      async sendVerificationRequest({ identifier, url, provider }) {
        if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
          // Local development without email: the link is server-side only.
          console.info(`[admin] Magic link for ${identifier}: ${url}`);
          return;
        }
        const client = new ResendClient(process.env.RESEND_API_KEY);
        const { error } = await client.emails.send({
          from: provider.from ?? process.env.EMAIL_FROM,
          to: identifier,
          subject: "Connexion à l'administration — Association Moey",
          text: `Ouvrez ce lien pour vous connecter. Il expire dans 24 heures :\n${url}\n`,
        });
        if (error) {
          throw new Error("Resend rejected the magic-link email");
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      const email = user.email?.toLowerCase();
      if (!email) return false;
      await ensureSeedAdmins();
      await dbConnect();
      const allowed = await Admin.exists({ email });
      return Boolean(allowed);
    },
    async jwt({ token }) {
      if (token.email && process.env.MONGODB_URI) {
        await dbConnect();
        const admin = await Admin.findOne({ email: token.email.toLowerCase() }).lean();
        token.role = admin?.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role === "owner" || token.role === "editor" ? token.role : undefined;
      }
      return session;
    },
  },
});
