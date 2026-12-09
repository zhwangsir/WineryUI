
import asyncio
import websockets
import json

async def check():
    uri = "ws://localhost:9222/devtools/page/9A08101EECBC192E928EA6424922A6B1"
    async with websockets.connect(uri) as ws:
        await ws.send(json.dumps({"id": 1, "method": "Runtime.enable"}))
        await ws.send(json.dumps({"id": 2, "method": "Console.enable"}))
        await ws.send(json.dumps({"id": 3, "method": "Log.enable"}))
        await ws.send(json.dumps({"id": 4, "method": "Runtime.evaluate", "params": {"expression": "document.getElementById('root').innerHTML.length"}}))
        
        for _ in range(20):
            try:
                msg = await asyncio.wait_for(ws.recv(), timeout=1.0)
                data = json.loads(msg)
                if data.get("method") in ["Runtime.consoleAPICalled", "Log.entryAdded", "Runtime.exceptionThrown"]:
                    print(json.dumps(data, indent=2))
                if data.get("id") == 4:
                    print("Root innerHTML length:", data.get("result", {}).get("result", {}).get("value"))
            except asyncio.TimeoutError:
                break

asyncio.run(check())
