import EmptyState from './EmptyState';

export default function DataTable({ columns, loading, rows, renderRow, empty, skeletonRows = 4 }) {
  return (
    <div className="data-table-wrap">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr>
              {columns.map((col, index) => (
                <th key={col.label || 'acciones-' + index} className={col.align === 'right' ? 'px-5 py-4 text-right' : 'px-5 py-4'}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, i) => (
                <tr key={i}>
                  {columns.map((col, j) => (
                    <td key={col.label || j} className="px-5 py-5"><div className="skeleton h-4 w-full max-w-[170px]" /></td>
                  ))}
                </tr>
              ))
            ) : rows.length ? rows.map(renderRow) : (
              <tr><td colSpan={columns.length}><EmptyState {...empty} /></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
