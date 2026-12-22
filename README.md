# shiftip-proxy-tester

Zero-dependency Node.js CLI to parse common proxy string formats (`host:port:user:pass`, `user:pass@host:port`, `http://`, `socks5://`) and measure TCP handshake latency.

For browser-based batch formatting (`Playwright`, `JSON`, `URI`, `CSV`), see [shiftip.io/proxy-tools](https://shiftip.io/proxy-tools).

## Usage

```bash
node index.mjs "http://td-customer-YOUR_USER-country-us:YOUR_PASS@gate.shiftip.io:9999"
```

```bash
node index.mjs "gate.shiftip.io:9999:td-customer-YOUR_USER-country-us:YOUR_PASS"
```

## Links

- [ShiftIP Rotating Residential Proxies](https://shiftip.io/residential-proxies)
- [ShiftIP Static ISP Proxies](https://shiftip.io/static-isp-proxies)
- [Proxy Formatter Tools](https://shiftip.io/proxy-tools)
