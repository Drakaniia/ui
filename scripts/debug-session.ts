import { prisma } from "../src/lib/prisma";
// better-call ships no type declarations for its internal crypto module and
// doesn't expose it via the package exports map, so import the file directly.
// @ts-expect-error - no declarations for better-call/dist/crypto.mjs
import {
  getCryptoKey,
  signCookieValue,
  verifySignature,
} from "../node_modules/better-call/dist/crypto.mjs";

const secret = process.env.BETTER_AUTH_SECRET!;
console.log("secret length:", secret.length, "first4:", secret.slice(0, 4));

const token = "dbg3_verify_me";
const signed = await signCookieValue(token, secret);
console.log("signed:", signed);

const decoded = decodeURIComponent(signed);
const lastDot = decoded.lastIndexOf(".");
const value = decoded.substring(0, lastDot);
const signature = decoded.substring(lastDot + 1);
console.log("value:", value, "| signature len:", signature.length);
console.log(
  "signature ok:",
  await verifySignature(signature, value, await getCryptoKey(secret)),
);

const user = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
if (!user) throw new Error("no user");
const dbToken = `dbg3_${crypto.randomUUID().replace(/-/g, "")}`;
await prisma.session.create({
  data: {
    expiresAt: new Date(Date.now() + 3600_000),
    id: `dbg3_ses_${crypto.randomUUID().replace(/-/g, "")}`,
    token: dbToken,
    userId: user.id,
  },
});
const signedDb = await signCookieValue(dbToken, secret);
const res = await fetch("http://localhost:3000/api/auth/get-session", {
  headers: { Cookie: `drakaniia-auth.session_token=${signedDb}` },
});
console.log("server status:", res.status, (await res.text()).slice(0, 200));

await prisma.session.deleteMany({ where: { token: { startsWith: "dbg3_" } } });
await prisma.$disconnect();
