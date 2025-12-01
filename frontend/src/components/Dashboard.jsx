export default function Dashboard({messages}){
  return (
    <div style={{
      background:"#0a0a0a",
      color:"#fff",
      padding:"20px",
      fontFamily:"Arial",
      minHeight:"100vh"
    }}>
      <h1>🎮 Game Voice Toxicity Dashboard</h1>
      <div>
        {messages.map((msg,i)=>(
          <div key={i} style={{margin:"5px 0"}}>
            {msg.is_toxic ? (
              <span style={{color:"red"}}>⚠️ FLAGGED: {msg.text} → {msg.toxic_words.join(", ")}</span>
            ) : (
              <span>✔️ OK: {msg.text}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
