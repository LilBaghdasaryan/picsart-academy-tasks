const fs = require('node:fs/promises')
const path = require('node:path')

async function saveChunk(chunk, count, chunkIndex) {
  const data = chunk.subarray(0, count)

  data.sort()

  const buffer = Buffer.from(data.buffer, data.byteOffset, data.byteLength)

  const filePath = path.join(
    __dirname,
    '..',
    'chunks',
    `chunk_${chunkIndex}.bin`,
  )

  await fs.writeFile(filePath, buffer)

  console.log(`Saved chunk ${chunkIndex}`)
}

module.exports = { saveChunk }
