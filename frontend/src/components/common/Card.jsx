import React from 'react'

function Card ({ title, value }) {
  return (
    <div style={{
        background:"#fff",
        padding:"20px",
        borderRadius:"10px",
        boxShadow: "0 2px 8px rgba(0,0,0,1)",
        minWidth:"220px"
    }}>
        <h3>{title}</h3>
         <h3>{value}</h3>
    </div>
  )
}

export default Card;