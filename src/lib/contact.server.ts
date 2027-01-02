// Spam protection and delivery for the contact form. Runs on the server only.
//
// The spam check is ALTCHA: the visitor's browser solves a small sum that we signed, which takes a
// person no effort and makes sending in bulk expensive. No other company is involved.
import process from "node:process";
import { createHmac, randomBytes } from "node:crypto";
import { createChallenge, randomInt, verifySolution } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import nodemailer from "nodemailer";
import { z } from "zod";
import { CONTACT_EMAIL } from "@/data/built-in-pages";

const HOUR = 60 * 60 * 1000;
const CHALLENGE_LIFE = 20 * 60 * 1000;
const PER_SENDER = 5;
const PER_SITE = 60;

// Read per request. Set in Hostinger as the password of the mailbox.
const password = () => process.env.CONTACT_EMAIL_PASSWORD;

// All server processes share the mailbox password, so they accept each other's challenges.
const fallback = randomBytes(32).toString("hex");
const secret = (use: string) =>
  createHmac("sha256", password() ?? fallback)
    .update(`contact-form:${use}`)
    .digest("hex");

export const newChallenge = () =>
  createChallenge({
    algorithm: "PBKDF2/SHA-256",
    cost: 5_000,
    counter: randomInt(1_500, 3_000),
    deriveKey,
    expiresAt: new Date(Date.now() + CHALLENGE_LIFE),
    hmacSignatureSecret: secret("challenge"),
    hmacKeySignatureSecret: secret("key"),
  });

const messageSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(254).pipe(z.email()),
  message: z.string().trim().min(10).max(5_000),
  /** A field people don't see. Programs that fill in every form do. */
  website: z.string().max(500).optional(),
  altcha: z.string().min(1).max(10_000),
});

const used = new Map<string, number>();
const sent = new Map<string, number[]>();

/** Counts a message. False when this sender, or the whole site, has sent too many this hour. */
function withinLimits(sender: string, now: number): boolean {
  for (const [who, times] of sent) {
    const recent = times.filter((t) => now - t < HOUR);
    if (recent.length) sent.set(who, recent);
    else sent.delete(who);
  }
  const mine = sent.get(sender) ?? [];
  const all = [...sent.values()].reduce((n, times) => n + times.length, 0);
  if (mine.length >= PER_SENDER || all >= PER_SITE) return false;
  sent.set(sender, [...mine, now]);
  return true;
}

async function isHuman(payload: string, now: number): Promise<boolean> {
  for (const [old, expires] of used) if (expires < now) used.delete(old);
  try {
    const { challenge, solution } = JSON.parse(Buffer.from(payload, "base64").toString("utf8"));
    const signature = String(challenge?.signature ?? "");
    if (!signature || used.has(signature)) return false;
    // Claimed before the slow check, so the same answer can't be sent twice at once.
    used.set(signature, now + CHALLENGE_LIFE);
    const { verified } = await verifySolution({
      challenge,
      solution,
      deriveKey,
      hmacSignatureSecret: secret("challenge"),
      hmacKeySignatureSecret: secret("key"),
    });
    if (!verified) used.delete(signature);
    return verified;
  } catch {
    return false;
  }
}

export interface ContactResult {
  status: number;
  /** What the visitor sees when it went wrong. */
  error?: string;
}
const WRITE_US = `Please write to ${CONTACT_EMAIL} instead.`;

export async function handleMessage(input: unknown, sender: string): Promise<ContactResult> {
  const parsed = messageSchema.safeParse(input);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    const error =
      {
        name: "Please fill in your name.",
        email: "That doesn't look like an email address.",
        message: "Please write a message of 10 to 5,000 characters.",
      }[String(field)] ?? "Please tick the “I'm not a robot” box.";
    return { status: 400, error };
  }
  const { name, email, message, website, altcha } = parsed.data;
  if (website) return { status: 200 };
  const now = Date.now();
  if (!(await isHuman(altcha, now)))
    return { status: 400, error: "The spam check has expired. Please tick the box again." };
  if (!withinLimits(sender, now))
    return { status: 429, error: `We have had too many messages from you. ${WRITE_US}` };
  const pass = password();
  if (!pass) {
    console.error("Contact form: CONTACT_EMAIL_PASSWORD is not set.");
    return { status: 503, error: `The form isn't working at the moment. ${WRITE_US}` };
  }
  try {
    await nodemailer
      .createTransport({
        host: process.env.CONTACT_SMTP_HOST ?? "smtp.hostinger.com",
        port: Number(process.env.CONTACT_SMTP_PORT ?? 465),
        secure: process.env.CONTACT_SMTP_PORT === undefined,
        auth: { user: CONTACT_EMAIL, pass },
        connectionTimeout: 10_000,
        socketTimeout: 15_000,
      })
      .sendMail({
        from: { name: "OMG Games contact form", address: CONTACT_EMAIL },
        to: CONTACT_EMAIL,
        replyTo: { name: name.replace(/[\r\n]+/g, " "), address: email },
        subject: `Message from ${name.replace(/[\r\n]+/g, " ")}`,
        text: `${message}\n\n---\nFrom: ${name} <${email}>\nSent with the form on omg-games.com/contact. Reply to this email to answer.`,
      });
    return { status: 200 };
  } catch (error) {
    console.error("Contact form:", (error as Error).message);
    return { status: 502, error: `We couldn't send your message. ${WRITE_US}` };
  }
}
