const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
BigInt.prototype.toJSON = function () {
  return this.toString();
};
BigInt.prototype.toJSON = function () {
  return this.toString();
};

Date.prototype.toJSON = function () {
  return this.toISOString();
};
module.exports = prisma;