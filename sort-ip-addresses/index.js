const fs = require('node:fs')
const readline = require('node:readline')
const path = require('node:path')
const fsPromises = require('node:fs/promises')

const { ipToNumber } = require('./utility')
const { saveChunk } = require('./utility/chunk')

const CHUNK_MEMORY_MB = 100

const CHUNK_SIZE = Math.floor(
  (CHUNK_MEMORY_MB * 1024 * 1024) / Uint32Array.BYTES_PER_ELEMENT,
)

async function readFile() {
  const filePath = path.join(__dirname, 'data', 'ips.txt')
  const chunksDir = path.join(__dirname, 'chunks')
  console.log('Chunks directory:', chunksDir)
  await fsPromises.mkdir(chunksDir, {
    recursive: true,
  })

  const stream = fs.createReadStream(filePath, {
    encoding: 'utf-8',
  })

  const rl = readline.createInterface({
    input: stream,
    crlfDelay: Infinity,
  })

  const chunk = new Uint32Array(CHUNK_SIZE)
  let count = 0
  let chunkIndex = 0

  for await (const line of rl) {
    const ip = line.trim()
    if (!ip) continue
    let ipNumber = ipToNumber(ip)
    chunk[count] = ipNumber
    count++
    if (count == CHUNK_SIZE) {
      await saveChunk(chunk, count, chunkIndex)
      chunkIndex++
      count = 0
    }
  }
  if (count > 0) {
    await saveChunk(chunk, count, chunkIndex)
    chunkIndex++
  }
  console.log(`Total chunks: ${chunkIndex}`)
}
readFile().catch(console.error)
