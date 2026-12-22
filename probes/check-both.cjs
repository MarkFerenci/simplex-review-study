const assert = require("node:assert/strict")
const { startLab } = require(process.cwd() + "/test/grouplab")

async function check() {
  const lab = await startLab({peers:1, port:0, turn:"none"})
  try {
    let failures = 0
    for (const mode of ["cancel", "start", "accept"]) {
      const page = await lab.pages[0].context().newPage()
      await page.goto(lab.url+"?name=loose")
      const observed = await page.evaluate(async mode => {
        groupCallRelayOnly = false
        groupCallTimeouts.connect = 300
        const events = []
        sendMessageToNative = ({resp}) => { if (resp.type === "groupPeerEnded") events.push(resp.peerId) }
        const send = async command => (await processGroupCallCommand({command})).resp
        const start = await send({type:"groupStart", iceServers:[]})
        const peer = {peerId:"x",aesKey:"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="}
        const fail = async () => { throw Error("local test offer failure") }
        let result
        if (mode === "accept") {
          const caller = new RTCPeerConnection({iceServers:[]})
          caller.addTransceiver("audio")
          const offer = LZString.compressToBase64(JSON.stringify(await caller.createOffer()))
          caller.close()
          RTCPeerConnection.prototype.setRemoteDescription = fail
          result = await send({type:"groupPeerAccept",...peer,offer,iceCandidates:LZString.compressToBase64("[]")})
        } else {
          RTCPeerConnection.prototype.createOffer = fail
          result = await send({type:"groupPeerStart",...peer})
          if (mode === "cancel") await send({type:"groupPeerEnd",peerId:"x"})
        }
        await new Promise(resolve => setTimeout(resolve,1200))
        const count = (await send({type:"groupStats"})).peers.length
        await send({type:"groupEnd"})
        return {start:start.type, result, count, events}
      },mode)
      console.log(mode,JSON.stringify(observed))
      await page.close()
      assert.equal(observed.start, "ok")
      assert.match(observed.result.message,/local test offer failure/)
      assert.equal(observed.count,0)
      try { assert.deepEqual(observed.events,mode === "cancel" ? [] : ["x"]) }
      catch (err) { failures++; console.error(mode,err.message) }
    }
    process.exitCode = failures ? 1 : 0
  } finally {await lab.close()}
}
check().catch(e=>{ console.error(e);process.exitCode=1 })
