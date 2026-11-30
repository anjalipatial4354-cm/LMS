const dns = require("node:dns");
const mongoose = require("mongoose");

const DEFAULT_DNS_SERVERS = ["1.1.1.1", "8.8.8.8"];

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required");
  }

  const configuredDnsServers = process.env.MONGODB_DNS_SERVERS;
  const dnsServers = configuredDnsServers
    ? configuredDnsServers.split(",").map((server) => server.trim()).filter(Boolean)
    : DEFAULT_DNS_SERVERS;
  if (dnsServers.length === 0) {
    throw new Error("MONGODB_DNS_SERVERS must contain at least one DNS server");
  }

  dns.setServers(dnsServers);
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");
}

module.exports = connectDatabase;
