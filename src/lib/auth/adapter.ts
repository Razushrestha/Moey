import type { Adapter, AdapterAccount, AdapterUser } from "@auth/core/adapters";
import { dbConnect } from "@/lib/db/mongoose";
import { Admin, AuthAccount, VerificationToken } from "@/lib/db/models";

/*
 * Minimal Auth.js adapter on the existing Mongoose connection. Only the
 * methods the email magic-link flow calls are implemented. The allowlist
 * is the Admin collection: Auth.js users are those documents.
 */

function toUser(doc: { _id: unknown; email: string }): AdapterUser {
  return {
    id: String(doc._id),
    email: doc.email,
    emailVerified: new Date(),
  };
}

export function mongooseAuthAdapter(): Adapter {
  return {
    async createUser(user) {
      await dbConnect();
      const email = user.email.toLowerCase();
      const existing = await Admin.findOne({ email });
      if (existing) return toUser(existing);
      const created = await Admin.create({ email, role: "editor" });
      return toUser(created);
    },

    async getUser(id) {
      await dbConnect();
      if (!/^[a-f0-9]{24}$/i.test(id)) return null;
      const doc = await Admin.findById(id);
      return doc ? toUser(doc) : null;
    },

    async getUserByEmail(email) {
      await dbConnect();
      const doc = await Admin.findOne({ email: email.toLowerCase() });
      return doc ? toUser(doc) : null;
    },

    async getUserByAccount({ provider, providerAccountId }) {
      await dbConnect();
      const account = await AuthAccount.findOne({ provider, providerAccountId });
      if (!account) return null;
      const doc = await Admin.findById(account.userId);
      return doc ? toUser(doc) : null;
    },

    async updateUser(user) {
      await dbConnect();
      const doc = await Admin.findById(user.id);
      if (!doc) throw new Error("Admin user not found");
      return toUser(doc);
    },

    async linkAccount(account: AdapterAccount) {
      await dbConnect();
      await AuthAccount.updateOne(
        { provider: account.provider, providerAccountId: account.providerAccountId },
        {
          $setOnInsert: {
            userId: account.userId,
            type: account.type,
            provider: account.provider,
            providerAccountId: account.providerAccountId,
          },
        },
        { upsert: true },
      );
    },

    async createVerificationToken(verificationToken) {
      await dbConnect();
      await VerificationToken.create(verificationToken);
      return verificationToken;
    },

    async useVerificationToken({ identifier, token }) {
      await dbConnect();
      const doc = await VerificationToken.findOneAndDelete({ identifier, token });
      if (!doc) return null;
      return { identifier: doc.identifier, token: doc.token, expires: doc.expires };
    },
  };
}
