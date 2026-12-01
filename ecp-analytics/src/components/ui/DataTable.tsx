import React, {useMemo, useState} from 'react'
import './data-table.css'

export interface ColumnDef<T = any> {
  key: string
  label: string
  render?: (row: T) => React.ReactNode
  className?: string
  width?: string
  /** optional accessor for sorting/searching, e.g. 'metadata.username' or 'sessionId' */
  accessor?: string
}

interface DataTableProps<T = any> {
  columns: ColumnDef<T>[]
  data: T[]
  className?: string
  onRowClick?: (row: T) => void
  emptyMessage?: string
  limit?: number
  /** Client-side search input */
  searchable?: boolean
  /** Allow clicking headers to sort (client-side) */
  sortable?: boolean
  /** Enable built-in pagination controls */
  pagination?: boolean
  /** initial page size for pagination */
  initialPageSize?: number
  /** options for page size select */
  pageSizeOptions?: number[]
  /** callbacks for external/server-side control */
  onPageChange?: (page: number, pageSize: number) => void
  onSortChange?: (key: string | null, order: 'asc' | 'desc' | null) => void
  onSearch?: (query: string) => void
  /** if true, DataTable will not perform client-side filtering/sorting/paging and will rely on props/callbacks */
  serverSide?: boolean
  /** when serverSide, the parent can provide current page and total pages */
  currentPage?: number
  totalPages?: number
  /** when serverSide, the parent can provide total record count */
  totalRecords?: number
}

const defaultPageSizes = [10, 15, 25, 50]

const getValueByAccessor = (row: any, accessor?: string) => {
  if (!accessor) return row
  const parts = accessor.split('.')
  let cur = row
  for (const p of parts) {
    if (cur == null) return undefined
    cur = cur[p]
  }
  return cur
}

function DataTable<T extends any>(props: DataTableProps<T>) {
  const {
    columns,
    data,
    className = '',
    onRowClick,
    emptyMessage = 'No data available',
    limit,
    searchable = false,
    sortable = false,
    pagination = false,
    initialPageSize = 15,
    pageSizeOptions = defaultPageSizes,
    onPageChange,
    onSortChange,
    onSearch,
    serverSide = false,
    currentPage,
    totalPages,
    totalRecords
  } = props
  // Local UI state (used when not serverSide)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | null>(null)
  const [page, setPage] = useState(1)
  const effectiveInitialPageSize = pageSizeOptions && pageSizeOptions.includes(initialPageSize) ? initialPageSize : (pageSizeOptions && pageSizeOptions.length ? pageSizeOptions[0] : initialPageSize)
  const [pageSize, setPageSize] = useState(effectiveInitialPageSize)

  const rowsBase = typeof limit === 'number' ? data.slice(0, limit) : data

  const filtered = useMemo(() => {
    if (serverSide) return rowsBase
    if (!searchable || !searchQuery) return rowsBase
    const q = searchQuery.toLowerCase()
    return rowsBase.filter(r => {
      try {
        return JSON.stringify(r).toLowerCase().includes(q)
      } catch {
        return false
      }
    })
  }, [rowsBase, searchable, searchQuery, serverSide])

  const sorted = useMemo(() => {
    if (serverSide) return filtered
    if (!sortable || !sortKey) return filtered
    const col = columns.find(c => c.key === sortKey)
    const accessor = col?.accessor || col?.key
    const sortedCopy = [...filtered].sort((a: any, b: any) => {
      const va = getValueByAccessor(a, accessor)
      const vb = getValueByAccessor(b, accessor)
      if (va == null && vb == null) return 0
      if (va == null) return 1
      if (vb == null) return -1
      if (typeof va === 'number' && typeof vb === 'number') return va - vb
      const sa = String(va).toLowerCase()
      const sb = String(vb).toLowerCase()
      if (sa < sb) return -1
      if (sa > sb) return 1
      return 0
    })
    if (sortOrder === 'desc') sortedCopy.reverse()
    return sortedCopy
  }, [filtered, sortable, sortKey, sortOrder, columns, serverSide])

  const totalItems = sorted.length
  const clientTotalPages = Math.max(1, Math.ceil(totalItems / pageSize))

  // Sync local `page` state with parent-provided `currentPage` when using server-side pagination
  React.useEffect(() => {
    if (!serverSide) return
    if (typeof currentPage === 'number' && currentPage !== page) setPage(currentPage)
  }, [serverSide, currentPage, page])

  const paged = useMemo(() => {
    if (serverSide || !pagination) return sorted
    const start = (page - 1) * pageSize
    return sorted.slice(start, start + pageSize)
  }, [sorted, page, pageSize, pagination, serverSide])

  // Handlers
  const handleSearch = (q: string) => {
    setSearchQuery(q)
    setPage(1)
    onSearch && onSearch(q)
  }

  const handleSort = (key: string) => {
    let order: 'asc' | 'desc' | null = 'asc'
    if (sortKey === key) {
      order = sortOrder === 'asc' ? 'desc' : (sortOrder === 'desc' ? null : 'asc')
    }
    setSortKey(order ? key : null)
    setSortOrder(order)
    onSortChange && onSortChange(order ? key : null, order)
  }

  const handlePageChange = (newPage: number) => {
    if (serverSide) {
      onPageChange && onPageChange(newPage, pageSize)
    } else {
      setPage(newPage)
      onPageChange && onPageChange(newPage, pageSize)
    }
  }

  const handlePageSizeChange = (s: number) => {
    setPageSize(s)
    if (serverSide) {
      onPageChange && onPageChange(1, s)
    } else {
      setPage(1)
      onPageChange && onPageChange(1, s)
    }
  }

  const rows = paged

  const visibleTotalPages = serverSide && typeof totalPages === 'number' ? totalPages : clientTotalPages
  const displayedCurrent = serverSide && typeof currentPage === 'number' ? currentPage : page
  const totalRecordsDisplay = serverSide ? (typeof totalRecords === 'number' ? totalRecords : totalItems) : totalItems

  return (
    <div className={`data-table-wrapper ${className}`}>
      {/* Toolbar: search + page size */}
      <div className="data-table-toolbar">
        <div className="table-left">
          {searchable && (
            <div className="table-search">
              <input type="search" placeholder="Search..." value={searchQuery} onChange={e => handleSearch(e.target.value)} />
            </div>
          )}
          {pagination && (
            <div className="table-pagination-controls">
              <label>
                Show
                <select value={pageSize} onChange={e => handlePageSizeChange(parseInt(e.target.value, 10))}>
                  {pageSizeOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                Entries
              </label>
            </div>
          )}
        </div>

        {pagination && (
          <div className="table-right">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="table-pagination">
                <button className="btn btn-sm" onClick={() => handlePageChange(Math.max(1, displayedCurrent - 1))} disabled={displayedCurrent === 1}>Previous</button>
                <div className="page-numbers">
                  {(() => {
                    const tp = visibleTotalPages
                    const current = displayedCurrent
                    if (tp <= 5) return Array.from({ length: tp }).map((_, i) => {
                      const p = i + 1
                      return <button key={p} className={`btn btn-sm ${p === current ? 'active' : ''}`} onClick={() => handlePageChange(p)}>{p}</button>
                    })

                    const pages: (number | string)[] = [1]
                    let start = Math.max(2, current - 1)
                    let end = Math.min(tp - 1, current + 1)
                    if (start > 2) pages.push('...')
                    for (let p = start; p <= end; p++) pages.push(p)
                    if (end < tp - 1) pages.push('...')
                    pages.push(tp)
                    return pages.map((p, idx) => typeof p === 'number' ? (
                      <button key={p} className={`btn btn-sm ${p === current ? 'active' : ''}`} onClick={() => handlePageChange(p)}>{p}</button>
                    ) : (
                      <span key={`el-${idx}`} className="ellipsis">{p}</span>
                    ))
                  })()}
                </div>
                <button className="btn btn-sm" onClick={() => handlePageChange(Math.min(visibleTotalPages, displayedCurrent + 1))} disabled={displayedCurrent === visibleTotalPages}>Next</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="no-data"><p>{emptyMessage}</p></div>
      ) : (
        <table className="modern-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key} className={col.className} style={col.width ? { width: col.width } : undefined} onClick={() => sortable ? handleSort(col.key) : undefined}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                    <span>{col.label}</span>
                    {sortable && sortKey === col.key && sortOrder && (
                      <span className={`sort-indicator ${sortOrder}`}>{sortOrder === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={(row as any).id || idx} onClick={() => onRowClick && onRowClick(row)} style={onRowClick ? { cursor: 'pointer' } : undefined}>
                {columns.map(col => (
                  <td key={col.key} className={col.className}>{col.render ? col.render(row) : getValueByAccessor(row, col.accessor || col.key)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* bottom footer: total records */}
      <div style={{ marginTop: 8, color: '#666', fontSize: 13 }}>
        Total records: {totalRecordsDisplay}
      </div>

    </div>
  )
}

export default DataTable
