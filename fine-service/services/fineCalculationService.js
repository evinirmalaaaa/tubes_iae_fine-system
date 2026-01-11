function calculateFine(hari, tarif) {
  return Number(hari) * Number(tarif);
}

module.exports = { calculateFine };
