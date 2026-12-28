interface DataTableColumn<T> {
  key: keyof T;
  header: string;
  className?: string;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  className?: string;
  loading?: boolean;
  emptyState?: React.ReactElement;
  onRowAction?: (row: T, id: string | number) => React.ReactNode;
  selectable?: boolean;
  onSelect?: (row: T) => void;
}

export function DataTable<T>({
  data,
  columns,
  className,
  loading = false,
  emptyState,
  onRowAction,
  selectable = false,
  onSelect,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="h-96 col-span-full">
        {columns.map((_, i) => (
          <div key={i} className="h-96 rounded-md bg-border animate-bounce" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return emptyState || (
      <div className="p-8 text-center">
        <Search className="w-6 h-6 mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-medium text-muted-foreground">No items found</h3>
        <p className="text-sm text-muted-foreground/60 mt-2">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-border border-border {className}">
      <table className="w-full">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className`
                  px-4 py-2 text-xs font-medium text-muted-foreground
                  align-${column.align || 'left'}
                  border-b border-border
                  font-medium
                `
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr
              key={index}
              className`
                border-b border-border transition-colors
                hover:bg-muted/20 select-none
                ${selectable && 'cursor-pointer'}
              `
              onClick={() => onSelect?.(row)}
            >
              {columns.map((column) => {
                const value = (row as any)[column.key];
                const formatted =
                  typeof value === 'object' && value !== null
                    ? JSON.stringify(value)
                    : value;

                return (
                  <td
                    key={column.key}
                    className`
                      px-4 py-2 text-sm align-${column.align || 'left'}
                      text-foreground
                      border-b border-border
                    `
                  >
                    {formatted}
                  </td>
                );
              })}
              {onRowAction && (
                <td className="px-4 py-2">
                  {onRowAction(row, index)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}