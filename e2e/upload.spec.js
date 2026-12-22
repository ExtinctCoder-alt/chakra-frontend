const http = require('http')
const { test, expect } = require('@playwright/test')
const { rewrites } = require('../.next/routes-manifest.json')

const MB = 1024 * 1024

const apiRewrite = [rewrites].flat().concat(rewrites.afterFiles ?? []).find(rule => rule.source?.startsWith('/api/'))
const backendPort = Number(apiRewrite.destination.match(/:(\d+)\//)?.[1])

const startBackend = () => new Promise((resolve, reject) => {
  const server = http.createServer(async (request, response) => {
    const chunks = []
    for await (const chunk of request) chunks.push(chunk)
    const body = Buffer.concat(chunks)
    response.setHeader('Content-Type', 'application/json')
    response.end(JSON.stringify({ size: body.length, hasFolder: body.includes('name="folder"') }))
  })
  server.once('error', reject).listen(backendPort, () => resolve(server))
})

test('a large upload reaches the backend whole', async ({ request }) => {
  expect(backendPort, 'build with PROXY=localhost:<port>').toBeGreaterThan(0)
  const backend = await startBackend()
  try {
    const response = await request.post('/api/filemanager/files/zip/', {
      multipart: {
        upload: { name: 'site.zip', mimeType: 'application/zip', buffer: Buffer.alloc(12 * MB) },
        folder: '7'
      },
      timeout: 20000
    })
    const received = await response.json()
    expect(received.size).toBeGreaterThan(12 * MB)
    expect(received.hasFolder).toBe(true)
  } finally {
    backend.closeAllConnections()
    backend.close()
  }
})
