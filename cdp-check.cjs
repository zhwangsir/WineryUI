const WebSocket = require('ws');
const ws = new WebSocket('ws://localhost:9222/devtools/page/9A08101EECBC192E928EA6424922A6B1');
ws.on('open', () => {
  ws.send(JSON.stringify({id: 1, method: 'Runtime.enable'}));
  ws.send(JSON.stringify({id: 2, method: 'Console.enable'}));
  ws.send(JSON.stringify({id: 3, method: 'Log.enable'}));
});
ws.on('message', (data) => {
  const msg = JSON.parse(data);
  if (msg.method === 'Runtime.consoleAPICalled' || msg.method === 'Log.entryAdded' || msg.method === 'Runtime.exceptionThrown') {
    console.log(JSON.stringify(msg));
  }
});
setTimeout(() => { ws.close(); process.exit(0); }, 5000);
