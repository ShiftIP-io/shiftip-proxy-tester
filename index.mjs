#!/usr/bin/env node
import net from 'node:net';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';

export function parseProxyLine(rawLine) {
  const trimmed = String(rawLine || '').trim();
  if (!trimmed) return null;

  if (/^[a-z0-9]+:\/\//i.test(trimmed)) {
    const url = new URL(trimmed);
    return {
      protocol: url.protocol.replace(':', '').toLowerCase(),
      host: url.hostname,
      port: Number(url.port || (url.protocol === 'https:' ? 443 : 80)),
      username: decodeURIComponent(url.username || ''),
      password: decodeURIComponent(url.password || ''),
    };
  }

  if (trimmed.includes('@')) {
    const [creds, hostPort] = trimmed.split('@');
    const [username, ...pwParts] = creds.split(':');
    const [host, portStr] = hostPort.split(':');
    return {
      protocol: 'http',
      host,
      port: Number(portStr),
      username,
      password: pwParts.join(':'),
    };
  }

  const parts = trimmed.split(':');
  if (parts.length >= 4) {
    return {
      protocol: 'http',
      host: parts[0],
      port: Number(parts[1]),
      username: parts[2],
      password: parts.slice(3).join(':'),
    };
  }

  if (parts.length === 2) {
    return {
      protocol: 'http',
      host: parts[0],
      port: Number(parts[1]),
      username: '',
      password: '',
    };
  }

  throw new Error(`Unsupported proxy format: ${trimmed}`);
}

export function testTcpLatency(host, port, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const socket = net.createConnection({ host, port });
    socket.setTimeout(timeoutMs);

    socket.once('connect', () => {
      const ms = Math.round(performance.now() - start);
      socket.destroy();
      resolve(ms);
    });
    socket.once('timeout', () => {
      socket.destroy();
      reject(new Error(`TCP timeout after ${timeoutMs}ms`));
    });
    socket.once('error', (err) => {
      socket.destroy();
      reject(err);
    });
  });
}

async function main() {
  const input = process.argv[2];
  if (!input || input === '--help' || input === '-h') {
    console.log('Usage: node index.mjs "<protocol://user:pass@host:port | host:port:user:pass>"');
    console.log('Free GUI tool: https://shiftip.io/proxy-tools');
    process.exit(0);
  }

  const parsed = parseProxyLine(input);
  if (!parsed || !parsed.host || !Number.isInteger(parsed.port) || parsed.port <= 0) {
    console.error('Invalid proxy input');
    process.exit(1);
  }

  const latencyMs = await testTcpLatency(parsed.host, parsed.port);
  console.log(JSON.stringify({
    ok: true,
    protocol: parsed.protocol,
    host: parsed.host,
    port: parsed.port,
    authenticated: Boolean(parsed.username),
    tcpLatencyMs: latencyMs,
  }, null, 2));
}

const isDirectRun =
  Boolean(process.argv[1]) && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((err) => {
    console.error(JSON.stringify({ ok: false, error: err.message }));
    process.exit(1);
  });
}
