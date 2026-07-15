// Production bootstrap: creates the very first Admin account on a fresh
// install. Not a seeder — creates no stages/subjects/doctors/students/
// lectures/quizzes/uploads/notifications/subscriptions, and refuses to run
// if an admin already exists. Meant to be run once, interactively, by
// whoever is standing up the deployment.
require("../src/config/env");

const readline = require("readline");
const mongoose = require("mongoose");
const Joi = require("joi");

const connectDB = require("../src/config/database");
const Role = require("../src/modules/auth/role.model");
const User = require("../src/modules/users/user.model");
const { email: emailSchema, password: passwordSchema } = require("../src/modules/users/user.validation");

const nameSchema = Joi.string().trim().min(1).required();

const CHAR_CODE = { CTRL_C: 3, CTRL_D: 4, BACKSPACE: 8, DEL: 127 };

// Sequential rl.question() calls are unreliable once stdin isn't a TTY (a
// well-known Node quirk — only the first call ever resolves, the rest hang
// forever). Reading through the interface's async-iterator protocol instead
// works uniformly whether stdin is a real terminal or a pipe/redirected file.
const createLineReader = () => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const iterator = rl[Symbol.asyncIterator]();

  return {
    ask: async (question) => {
      process.stdout.write(question);
      const { value, done } = await iterator.next();
      return done ? "" : value.trim();
    },
    close: () => rl.close(),
  };
};

// Masks password input on a real terminal so a production credential never
// appears on screen or in scrollback history. Only used when stdin is a TTY
// — the line reader must already be closed before this runs, since both
// would otherwise fight over stdin's raw/flowing mode.
const askPasswordMasked = (question) => {
  const stdin = process.stdin;

  return new Promise((resolve) => {
    process.stdout.write(question);

    let value = "";
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    const onData = (chunk) => {
      const char = chunk.toString();
      const code = char.charCodeAt(0);

      if (char === "\n" || char === "\r" || code === CHAR_CODE.CTRL_D) {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        process.stdout.write("\n");
        resolve(value);
        return;
      }

      if (code === CHAR_CODE.CTRL_C) {
        process.stdout.write("\n");
        process.exit(1);
        return;
      }

      if (code === CHAR_CODE.DEL || code === CHAR_CODE.BACKSPACE) {
        value = value.slice(0, -1);
        return;
      }

      value += char;
    };

    stdin.on("data", onData);
  });
};

const validateOrExit = async (schema, value, label) => {
  const { error } = schema.validate(value);
  if (error) {
    console.error(`Invalid ${label}: ${error.message}`);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

const run = async () => {
  await connectDB();

  const adminRole = await Role.findOne({ name: "admin" });
  if (!adminRole) {
    console.error('Error: no Role with name "admin" exists. Run "npm run seed" first to create default roles.');
    await mongoose.disconnect();
    process.exit(1);
  }

  const existingAdmin = await User.findOne({ role: adminRole._id });
  if (existingAdmin) {
    console.log("An administrator already exists.");
    await mongoose.disconnect();
    process.exit(0);
  }

  const lineReader = createLineReader();
  const name = await lineReader.ask("Full Name: ");
  const email = await lineReader.ask("Email: ");

  // Non-TTY stdin (piped/redirected) has no terminal to mask against, and
  // raw mode isn't available on it — read the password as a plain line
  // through the same reader in that case.
  const password = process.stdin.isTTY
    ? await (async () => {
        lineReader.close();
        return askPasswordMasked("Password: ");
      })()
    : await lineReader.ask("Password: ");

  lineReader.close();

  await validateOrExit(nameSchema, name, "name");
  await validateOrExit(emailSchema, email, "email");
  await validateOrExit(passwordSchema, password, "password");

  // Plain assignment — User's pre("save") hook (triggered by Model.create())
  // hashes it with the project's standard SALT_ROUNDS. Never hash here.
  await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: adminRole._id,
  });

  console.log("First administrator created successfully.");

  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error("Bootstrap failed:", error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
