#!/usr/bin/env node
// WineryUI MCP stdio 服务端入口。
// stdout 只写 JSON-RPC 消息，一行一条且不含换行；任何日志都必须走 stderr。
// stdin 关闭即退出。只读：不写文件、不联网。
import { createInterface } from 'node:readline';
import { SERVER_INFO, createHandler } from './protocol.mjs';

const argv = process.argv.slice(2);
if (argv.indexOf('--version') !== -1) {
  process.stdout.write(SERVER_INFO.name + ' ' + SERVER_INFO.version + '\n');
  process.exit(0);
}
if (argv.indexOf('--help') !== -1) {
  process.stdout.write(
    'WineryUI MCP server (stdio)\n' +
      '用法：node mcp/server.mjs\n' +
      '由 MCP 客户端作为子进程启动，从 stdin 读 JSON-RPC 消息、向 stdout 写响应。\n'
  );
  process.exit(0);
}

const handle = createHandler();

function send(message) {
  process.stdout.write(JSON.stringify(message) + '\n');
}

let chain = Promise.resolve();
const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on('line', function (line) {
  const text = line.trim();
  if (text === '') {
    return;
  }
  chain = chain.then(async function () {
    let message;
    try {
      message = JSON.parse(text);
    } catch (e) {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error: ' + e.message } });
      return;
    }
    let response;
    try {
      response = await handle(message);
    } catch (e) {
      const id = message && message.id !== undefined ? message.id : null;
      send({
        jsonrpc: '2.0',
        id: id,
        error: { code: -32603, message: 'Internal error: ' + (e && e.message ? e.message : String(e)) },
      });
      return;
    }
    if (response) {
      send(response);
    }
  });
});

rl.on('close', function () {
  chain.then(
    function () {
      process.exit(0);
    },
    function () {
      process.exit(0);
    }
  );
});

process.stdout.on('error', function () {
  process.exit(0);
});

process.on('SIGTERM', function () {
  process.exit(0);
});
