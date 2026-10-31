import { lookup } from "node:dns/promises"
import http from "node:http"
import net from "node:net"
import type { Socket } from "node:net"
import ipaddr from "ipaddr.js"

export class UnsafeCaptureURL extends Error {}

export function isPublicAddress(address: string) {
  try {
    return ipaddr.process(address).range() === "unicast"
  } catch {
    return false
  }
}

export async function resolvePublicAddress(hostname: string) {
  const host = hostname.replace(/^\[|\]$/g, "")
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const addresses = net.isIP(host)
      ? [{ address: host, family: net.isIP(host) }]
      : await Promise.race([
        lookup(host, { all: true, verbatim: true }),
        new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Website DNS lookup timed out.")), 5000) }),
      ])
    if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) {
      throw new UnsafeCaptureURL("Hosted capture only supports public websites. Localhost, private networks, and reserved addresses are blocked.")
    }
    return addresses.find(({ family }) => family === 4) || addresses[0]
  } finally {
    clearTimeout(timer)
  }
}

export async function validatePublicCaptureURL(raw: string) {
  const url = new URL(raw)
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
    (url.port && !["80", "443"].includes(url.port))) {
    throw new UnsafeCaptureURL("Hosted capture supports public HTTP/HTTPS websites on ports 80 and 443.")
  }
  await resolvePublicAddress(url.hostname)
}

// All browser HTTP(S) traffic, including redirects, images, and HTTPS tunnels,
// passes through this per-capture proxy. Connect to the validated IP itself so
// a second DNS lookup cannot redirect the connection into a private network.
export async function createPublicCaptureProxy() {
  const sockets = new Set<Socket>()
  const addresses = new Map<string, ReturnType<typeof resolvePublicAddress>>()
  let closed = false
  function track(socket: Socket) {
    if (closed) socket.destroy()
    sockets.add(socket)
    socket.on("close", () => sockets.delete(socket))
    socket.on("error", () => {})
    socket.setTimeout(20000, () => socket.destroy())
    return socket
  }
  function resolve(host: string) {
    let address = addresses.get(host)
    if (!address) {
      address = resolvePublicAddress(host)
      addresses.set(host, address)
    }
    return address
  }

  const server = http.createServer(async (incoming, outgoing) => {
    try {
      const url = new URL(incoming.url || "")
      if (url.protocol !== "http:" || url.username || url.password || (url.port && url.port !== "80")) {
        throw new UnsafeCaptureURL("Unsupported proxy request.")
      }
      const address = await resolve(url.hostname)
      if (closed || incoming.destroyed) return
      const headers: http.OutgoingHttpHeaders = { ...incoming.headers, host: url.host }
      delete headers["proxy-authorization"]
      delete headers["proxy-connection"]
      const request = http.request({
        hostname: address.address, family: address.family, port: 80,
        method: incoming.method, path: url.pathname + url.search, headers, agent: false,
      }, response => {
        outgoing.writeHead(response.statusCode || 502, response.headers)
        response.pipe(outgoing)
      })
      request.on("socket", track)
      request.on("error", () => {
        if (!outgoing.headersSent) outgoing.writeHead(502)
        outgoing.end()
      })
      incoming.on("aborted", () => request.destroy())
      outgoing.on("close", () => request.destroy())
      incoming.pipe(request)
    } catch {
      outgoing.writeHead(403, { Connection: "close" })
      outgoing.end("Only public websites are allowed.")
    }
  })
  server.on("connection", track)
  server.on("connect", async (request, stream, head) => {
    const client = stream as Socket
    try {
      const target = new URL(`https://${request.url}`)
      if (target.username || target.password || (target.port && target.port !== "443")) {
        throw new UnsafeCaptureURL("Only HTTPS port 443 is allowed.")
      }
      const address = await resolve(target.hostname)
      if (closed || client.destroyed) return
      const upstream = track(net.connect({ host: address.address, family: address.family, port: 443 }))
      upstream.once("connect", () => {
        client.write("HTTP/1.1 200 Connection Established\r\n\r\n")
        if (head.length) upstream.write(head)
        client.pipe(upstream)
        upstream.pipe(client)
      })
      upstream.on("error", () => client.destroy())
      upstream.on("close", () => client.destroy())
      client.on("close", () => upstream.destroy())
    } catch {
      client.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n")
    }
  })
  server.on("upgrade", (_request, socket) => socket.destroy())
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject)
    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", reject)
      resolve()
    })
  })
  const address = server.address() as net.AddressInfo
  return {
    server: `http://127.0.0.1:${address.port}`,
    async close() {
      closed = true
      for (const socket of sockets) socket.destroy()
      await new Promise<void>(resolve => server.close(() => resolve()))
    },
  }
}
