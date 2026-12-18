import EmptyState from './EmptyState';

export default function DataTable({ columns, loading, rows, renderRow, empty, skeletonRows = 4 }) {
  return (
    <div className="panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-ink text-[11px] uppercase tracking-wider text-slate-300">
            <tr>
              {columns.map((col) => (
                <th key={col.label || 'acciones'} className={col.align === 'right' ? 'px-5 py-3.5 text-right font-semibold' : 'px-5 py-3.5 font-semibold'}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white">
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, i) => (
                <tr key={i}>
                  {columns.map((col, j) => (
                    <td key={col.label || j} className="px-5 py-4"><div className="skeleton h-4 w-full max-w-[160px]" /></td>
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
