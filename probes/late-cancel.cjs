const assert = require("node:assert/strict")
const { startLab } = require(process.cwd() + "/test/grouplab")
async function check() {
  const lab = await startLab({peers:1,port:0,turn:"none"})
  try {
    const page = await lab.pages[0].context().newPage()
    await page.goto(lab.url+"?name=loose")
    const observed = await page.evaluate(async () => {
      groupCallRelayOnly = false
      sendMessageToNative = () => {}
      const send = async command => (await processGroupCallCommand({command})).resp
      const start = () => send({type:"groupStart",iceServers:[]})
      const media = navigator.mediaDevices
      const getMedia = media.getUserMedia.bind(media)
      let mic = 0
      media.getUserMedia = (...args) => { mic++; return getMedia(...args) }
      activeCall = {}
      const a = await start()
      activeCall = undefined
      notConnectedCall = {}
      const b = await start()
      notConnectedCall = undefined
      const early = mic
      const started = await start()
      const command = {type:"groupPeerStart",peerId:"x",aesKey:"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="}
      const first = send(command)
      const second = await send(command)
      await send({type:"groupPeerEnd",peerId:"x"})
      const settled = await Promise.race([first.then(r => r.type), new Promise(resolve => setTimeout(() => resolve("unsettled"),3000))])
      const retry = await send(command)
      await send({type:"groupEnd"})
      return [a.message,b.message,early,started.type,second.message,retry.type,settled]
    })
    console.log(JSON.stringify(observed))
    assert.deepEqual(observed,["groupStart: a 1:1 call is in progress","groupStart: a 1:1 call is in progress",0,"ok","groupPeerStart: already connected to this participant","groupPeerOffer","error"])
  } finally { await lab.close() }
}
check().catch(e=>{ console.error(e);process.exitCode=1 })
