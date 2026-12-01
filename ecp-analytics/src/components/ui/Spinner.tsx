import React from 'react'

const Spinner: React.FC<{size?: number}> = ({ size = 18 }) => (
  <span style={{display:'inline-block',width:size,height:size,border:'2px solid rgba(0,0,0,0.1)',borderTop:'2px solid rgba(0,0,0,0.6)',borderRadius:'50%',animation:'spin 1s linear infinite'}}/>
)

export default Spinner
