import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary'|'outline'|'danger'
}

const Button: React.FC<ButtonProps> = ({ variant='primary', children, className='', ...rest }) => {
  const cls = `btn ${variant === 'outline' ? 'btn-outline' : variant === 'danger' ? 'btn-danger' : 'btn-primary'} ${className}`
  return (
    <button className={cls} {...rest}>{children}</button>
  )
}

export default Button
