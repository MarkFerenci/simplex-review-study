const {startLab} = require(process.cwd()+"/test/grouplab")
async function run(){
  const lab=await startLab({peers:1,port:0,turn:"none"})
  try {
    const page=await lab.pages[0].context().newPage()
    await page.goto(lab.url+"?name=loose")
    const observed=await page.evaluate(async () => {
      groupCallRelayOnly=false
      sendMessageToNative=()=>{}
      const send=async command=>(await processGroupCallCommand({command})).resp
      const start=await send({type:"groupStart",iceServers:[]})
      const original=RTCPeerConnection.prototype.createOffer
      let entered
      const creating=new Promise(resolve=>{entered=resolve})
      RTCPeerConnection.prototype.createOffer=function(...args){
        const result=original.apply(this,args)
        entered()
        return result
      }
      const first=send({type:"groupPeerStart",peerId:"x",aesKey:"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="})
      await creating
      const end=await send({type:"groupPeerEnd",peerId:"x"})
      const state=await Promise.race([first.then(r=>r.type),new Promise(resolve=>setTimeout(()=>resolve("unsettled"),3000))])
      const count=(await send({type:"groupStats"})).peers.length
      await send({type:"groupEnd"})
      return [start.type,end.type,state,count]
    })
    console.log(JSON.stringify(observed))
  } finally {await lab.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
