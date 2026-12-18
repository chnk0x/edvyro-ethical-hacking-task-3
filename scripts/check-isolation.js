'use strict';
// Checks that lab ports answer on 127.0.0.1 and do NOT answer on this computer's own network addresses.
// Usage: node scripts/check-isolation.js [port ...]        (default: 4871)
// It connects only to addresses that belong to this computer. It never contacts another machine.
const net = require('node:net');
const os = require('node:os');

const ports = process.argv.slice(2).map(Number).filter((p) => Number.isInteger(p) && p > 0 && p < 65536);
if (!ports.length) ports.push(4871);

function probe(host, port, timeout = 1500) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    const done = (result) => {
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(timeout, () => done('no answer'));
    socket.once('connect', () => done('open'));
    socket.once('error', (err) => done(err.code === 'ECONNREFUSED' ? 'refused' : err.code || 'error'));
  });
}

function ownAddresses() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.internal) continue;
      if (a.family === 'IPv6' && a.address.toLowerCase().startsWith('fe80')) continue; // link-local: needs a zone, skip
      out.push({ name, address: a.address });
    }
  }
  return out;
}

(async () => {
  const addresses = ownAddresses();
  let failed = 0;
  console.log(`Isolation check, ${new Date().toISOString()}`);
  console.log(`Ports: ${ports.join(', ')}`);
  console.log(`This computer's network addresses: ${addresses.length ? addresses.map((a) => a.address).join(', ') : 'none found'}\n`);
  for (const port of ports) {
    const local = await probe('127.0.0.1', port);
    if (local === 'open') {
      console.log(`PASS  127.0.0.1:${port} answers (the lab is running)`);
    } else {
      failed += 1;
      console.log(`FAIL  127.0.0.1:${port} ${local}: start the lab first, then run this again`);
    }
    for (const { name, address } of addresses) {
      const result = await probe(address, port);
      const shown = address.includes(':') ? `[${address}]` : address;
      if (result === 'open') {
        failed += 1;
        console.log(`FAIL  ${shown}:${port} answers on "${name}": bind the lab to 127.0.0.1 only`);
      } else {
        console.log(`PASS  ${shown}:${port} ${result} on "${name}"`);
      }
    }
  }
  if (!addresses.length) console.log('\nNo network address found (offline?). Do the phone test from the guide once you are connected.');
  console.log(failed ? `\n${failed} check(s) failed: fix them before you test.` : '\nAll checks passed: the lab answers only on this computer.');
  process.exitCode = failed ? 1 : 0;
})();
