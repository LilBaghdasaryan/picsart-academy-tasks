function ipToNumber(ip) {
  const [a, b, c, d] = ip.split('.').map(Number)

  return a * 256 ** 3 + b * 256 ** 2 + c * 256 + d
}
function numberToIp(number) {
  const a = Math.floor(number / 256 ** 3) % 256
  const b = Math.floor(number / 256 ** 2) % 256
  const c = Math.floor(number / 256) % 256
  const d = number % 256

  return `${a}.${b}.${c}.${d}`
}

module.exports = { ipToNumber, numberToIp }
