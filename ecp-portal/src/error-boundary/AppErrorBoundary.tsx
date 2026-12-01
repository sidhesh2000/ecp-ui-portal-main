import type { JSX, ReactNode } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { useLocation } from 'react-router-dom'
import ErrorFallback from './Errorfallback'

 
interface AppErrorBoundaryProps {
  children: ReactNode
}
 
const AppErrorBoundary = ({
  children
}: AppErrorBoundaryProps): JSX.Element => {
  const location = useLocation()
 
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      resetKeys={[location.pathname]}
      onError={(error, info) => {
        console.error("CRITICAL ERROR IN ROUTER:", error, info);
      }}
      onReset={() => {
        console.log('Error boundary reset')
      }}
    >
      {children}
    </ErrorBoundary>
  )
}
 
export default AppErrorBoundary