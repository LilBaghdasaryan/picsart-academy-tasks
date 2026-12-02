const fs = require('node:fs')
const path = require('node:path')
const { once } = require('node:events')

const TOTAL_IPS = 1000000
function generateRandomIp() {
  const points = []
  for (let i = 0; i < 4; i++) {
    points.push(Math.floor(Math.random() * 256))
  }
  return points.join('.')
}

async function generateFile() {
  const filePath = path.join(__dirname, 'data', 'ips.txt')

  const stream = fs.createWriteStream(filePath)

  for (let i = 0; i < TOTAL_IPS; i++) {
    const ip = generateRandomIp()

    const canContinue = stream.write(ip + '\n')

    if (!canContinue) {
      await once(stream, 'drain')
    }
  }

  stream.end()

  await once(stream, 'finish')

  console.log(`Generated ${TOTAL_IPS} IP addresses`)
}

generateFile().catch(console.error)
