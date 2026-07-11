const localStorageProvider = require("./localStorage.provider");

// Add new providers here (e.g. s3.provider.js, r2.provider.js) as they're built.
// Each must implement the same { upload(file, category), remove(key) } contract
// as localStorage.provider.js. Nothing outside this file needs to change to
// switch providers — only STORAGE_PROVIDER in .env.
const PROVIDERS = {
  local: localStorageProvider,
};

const getStorageProvider = () => {
  const providerName = process.env.STORAGE_PROVIDER || "local";
  const provider = PROVIDERS[providerName];

  if (!provider) {
    throw new Error(`Unknown storage provider: ${providerName}`);
  }

  return provider;
};

module.exports = { getStorageProvider };
