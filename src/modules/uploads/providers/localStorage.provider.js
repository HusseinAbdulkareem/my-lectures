const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Every storage provider must implement this contract:
//   upload(file, category) -> Promise<{ url, key, provider }>
//   remove(key)             -> Promise<void>
// `file` is a multer memory-storage file: { buffer, originalname, mimetype, size }.
// Nothing outside this folder is allowed to depend on how a provider stores bytes.

const UPLOAD_ROOT = path.resolve(__dirname, "../../../../uploads");

const upload = async (file, category) => {
  const ext = path.extname(file.originalname);
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
  const key = path.join(category, filename);
  const destination = path.join(UPLOAD_ROOT, key);

  await fs.promises.mkdir(path.dirname(destination), { recursive: true });
  await fs.promises.writeFile(destination, file.buffer);

  return {
    url: `/uploads/${key.split(path.sep).join("/")}`,
    key,
    provider: "local",
  };
};

const remove = async (key) => {
  const target = path.join(UPLOAD_ROOT, key);
  await fs.promises.unlink(target).catch(() => {});
};

module.exports = { upload, remove };
