const assert = require("node:assert/strict");
const dns = require("node:dns");
const mongoose = require("mongoose");
const { afterEach, test } = require("node:test");
const connectDatabase = require("../src/config/db");

const originalSetServers = dns.setServers;
const originalConnect = mongoose.connect;
const originalMongoUri = process.env.MONGODB_URI;
const originalDnsServers = process.env.MONGODB_DNS_SERVERS;

afterEach(() => {
  dns.setServers = originalSetServers;
  mongoose.connect = originalConnect;

  if (originalMongoUri === undefined) {
    delete process.env.MONGODB_URI;
  } else {
    process.env.MONGODB_URI = originalMongoUri;
  }
  if (originalDnsServers === undefined) {
    delete process.env.MONGODB_DNS_SERVERS;
  } else {
    process.env.MONGODB_DNS_SERVERS = originalDnsServers;
  }
});

test("configures DNS servers before connecting to MongoDB", async () => {
  const calls = [];
  process.env.MONGODB_URI = "mongodb://placeholder.test/database";
  process.env.MONGODB_DNS_SERVERS = " 9.9.9.9, 8.8.4.4 ";
  dns.setServers = (servers) => calls.push(["dns", servers]);
  mongoose.connect = async (uri) => calls.push(["mongo", uri]);

  await connectDatabase();

  assert.deepEqual(calls, [
    ["dns", ["9.9.9.9", "8.8.4.4"]],
    ["mongo", "mongodb://placeholder.test/database"],
  ]);
});

test("uses the default DNS servers when no override is configured", async () => {
  const calls = [];
  process.env.MONGODB_URI = "mongodb://placeholder.test/database";
  delete process.env.MONGODB_DNS_SERVERS;
  dns.setServers = (servers) => calls.push(servers);
  mongoose.connect = async () => {};

  await connectDatabase();

  assert.deepEqual(calls, [["1.1.1.1", "8.8.8.8"]]);
});
