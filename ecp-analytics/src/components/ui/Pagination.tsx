import React from 'react'

interface PaginationProps {
  current: number
  total: number
  onPrevious: () => void
  onNext: () => void
}

const Pagination: React.FC<PaginationProps> = ({ current, total, onPrevious, onNext }) => {
  if (total <= 1) return null
  return (
    <div className="pagination-container">
      <div className="pagination">
        <button className="btn btn-sm" disabled={current === 1} onClick={onPrevious}>Previous</button>
        <div className="page-info">Page {current} of {total}</div>
        <button className="btn btn-sm" disabled={current === total} onClick={onNext}>Next</button>
      </div>
    </div>
  )
}

export default Pagination
