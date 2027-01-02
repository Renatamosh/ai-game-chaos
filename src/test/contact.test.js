import { expect, test } from "bun:test";
import { solveChallenge } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import { handleMessage, newChallenge } from "../lib/contact.server";

const solved = async () => {
  const challenge = await newChallenge();
  const solution = await solveChallenge({ challenge, deriveKey });
  return btoa(JSON.stringify({ challenge, solution }));
};
const message = (altcha) => ({
  name: "Ada",
  email: "ada@example.test",
  message: "Hello, I have a question.",
  altcha,
});

test("the contact form accepts a solved spam check once", async () => {
  const altcha = await solved();
  // 503: everything was right, and only the mailbox password is missing here.
  expect((await handleMessage(message(altcha), "1")).status).toBe(503);
  expect((await handleMessage(message(altcha), "1")).status).toBe(400);
}, 30_000);

test("the contact form refuses a missing or made-up spam check and bad input", async () => {
  expect((await handleMessage(message(""), "2")).status).toBe(400);
  const fake = btoa(JSON.stringify({ challenge: { signature: "x" }, solution: {} }));
  expect((await handleMessage(message(fake), "2")).status).toBe(400);
  expect((await handleMessage({ ...message("x"), email: "nope" }, "2")).error).toContain("email");
  expect((await handleMessage(null, "2")).status).toBe(400);
});

test("no source file imports node:process, which breaks every page on Hostinger", async () => {
  // Hostinger starts the app with the web socket as standard input. Importing the process module
  // reopens it and throws EEXIST. The global `process` is safe.
  const files = [...new Bun.Glob("src/**/*.{ts,tsx}").scanSync(".")];
  expect(files.length).toBeGreaterThan(50);
  for (const file of files) {
    expect([file, /from ["'](node:)?process["']/.test(await Bun.file(file).text())]).toEqual([
      file,
      false,
    ]);
  }
});
