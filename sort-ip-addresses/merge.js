const fs = require('node:fs/promises')
const path = require('node:path')

const { numberToIp } = require('./utility')

// 1. Read one number from binary file

async function readNumber(file, position) {
  const buffer = Buffer.alloc(4)

  let totalRead = 0

  while (totalRead < 4) {
    const { bytesRead } = await file.read(
      buffer,
      totalRead,
      4 - totalRead,
      position + totalRead,
    )

    if (bytesRead === 0) {
      if (totalRead === 0) return null

      throw new Error('Incomplete number')
    }

    totalRead += bytesRead
  }

  return buffer.readUInt32LE(0)
}

// 2. Find mimimum index

function findMinIndex(values) {
  let minIndex = -1
  let minValue = Infinity

  for (let i = 0; i < values.length; i++) {
    if (values[i] === null) continue

    if (values[i] < minValue) {
      minValue = values[i]
      minIndex = i
    }
  }

  return minIndex
}

// 3. Combine all files

async function mergeFiles() {
  const chunksDir = path.join(__dirname, 'chunks')

  const fileNames = await fs.readdir(chunksDir)

  const files = []
  const positions = []
  const currentValues = []

  const outputFile = await fs.open(path.join(__dirname, 'sorted.txt'), 'w')

  try {
    // 4. Open all chunks and read first number each
    // of them

    for (const name of fileNames) {
      if (!/^chunk_\d+\.bin$/.test(name)) continue

      const filePath = path.join(chunksDir, name)

      const file = await fs.open(filePath, 'r')

      files.push(file)

      const number = await readNumber(file, 0)

      currentValues.push(number)
      positions.push(4)
    }

    // 5. Main Merge cycle

    while (true) {
      const minIndex = findMinIndex(currentValues)

      if (minIndex === -1) break

      const minValue = currentValues[minIndex]

      //6. Read smallest IP address

      const ip = numberToIp(minValue)
      console.log(ip)

      await outputFile.writeFile(ip + '\n')

      //7. Read next number from the same file

      currentValues[minIndex] = await readNumber(
        files[minIndex],
        positions[minIndex],
      )

      //8. Update reading position

      positions[minIndex] += 4
    }

    console.log('Merge completed successfully!')
  } finally {
    // 9. Close all open files

    await Promise.all([
      ...files.map((file) => file.close()),
      outputFile.close(),
    ])
  }
}

mergeFiles().catch(console.error)
