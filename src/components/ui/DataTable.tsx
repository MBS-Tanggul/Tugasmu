'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { cn } from '@/lib/cn';
import { ChevronUp, ChevronDown, ChevronsUpDown, Search, Filter, X, Download, ChevronLeft, ChevronRight, MoreHorizontal, ColumnDef } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export interface Column<T> {
  key: string;
  header: string;
  accessor?: (row: T) => React.ReactNode;
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyAccessor: (row: T) => string;
  searchKey?: string;
  searchPlaceholder?: string;
  filterOptions?: Record<string, { label: string; value: string }[]>;
  defaultFilters?: Record<string, string>;
  defaultSort?: { key: string; direction: 'asc' | 'desc' };
  pageSize?: number;
  pageSizeOptions?: number[];
  showSearch?: boolean;
  showFilters?: boolean;
  showPagination?: boolean;
  showExport?: boolean;
  exportFilename?: string;
  emptyMessage?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  rowClassName?: (row: T) => string;
  onRowClick?: (row: T) => void;
  actions?: {
    label: string;
    icon?: React.ReactNode;
    onClick: (row: T) => void;
    variant?: 'default' | 'outline' | 'ghost' | 'destructive';
    className?: string;
  }[];
  rowActions?: (row: T) => React.ReactNode;
  loading?: boolean;
  skeletonRows?: number;
  className?: string;
  stickyHeader?: boolean;
  striped?: boolean;
  hoverable?: boolean;
  bordered?: boolean;
  compact?: boolean;
  selectable?: boolean;
  selectedKeys?: Set<string>;
  onSelectionChange?: (keys: Set<string>) => void;
}

function SortIcon({ direction }: { direction: 'asc' | 'desc' | 'none' }) {
  if (direction === 'asc') return <ChevronUp size={12} className="text-blue-600" />;
  if (direction === 'desc') return <ChevronDown size={12} className="text-blue-600" />;
  return <ChevronsUpDown size={12} className="text-gray-300" />;
}

function FilterIcon({ active }: { active: boolean }) {
  return <Filter size={14} className={active ? 'text-blue-600' : 'text-gray-400'} />;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  keyAccessor,
  searchKey,
  searchPlaceholder = 'Cari...',
  filterOptions = {},
  defaultFilters = {},
  defaultSort,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  showSearch = true,
  showFilters = true,
  showPagination = true,
  showExport = false,
  exportFilename = 'data',
  emptyMessage = 'Tidak ada data',
  emptyDescription = 'Belum ada data yang tersedia',
  emptyAction,
  rowClassName,
  onRowClick,
  actions,
  rowActions,
  loading = false,
  skeletonRows = 5,
  className = '',
  stickyHeader = true,
  striped = true,
  hoverable = true,
  bordered = true,
  compact = false,
  selectable = false,
  selectedKeys = new Set(),
  onSelectionChange,
}: DataTableProps<T>) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(
    defaultSort ? { key: defaultSort.key, direction: defaultSort.direction } : null
  );
  const [filters, setFilters] = useState<Record<string, string>>(defaultFilters);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [showColumnMenu, setShowColumnMenu] = useState<string | null>(null);
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>(
    () => Object.fromEntries(columns.map(c => [c.key, true]))
  );

  const handleSort = useCallback((key: string) => {
    const column = columns.find(c => c.key === key);
    if (!column?.sortable) return;
    setSortConfig(prev => ({
      key,
      direction: prev?.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  }, [columns]);

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setPage(1);
  }, []);

  const filteredAndSortedData = useMemo(() => {
    let result = [...data];

    if (search && searchKey) {
      const searchLower = search.toLowerCase();
      result = result.filter(row => {
        const value = row[searchKey];
        return value?.toString().toLowerCase().includes(searchLower);
      });
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        result = result.filter(row => {
          const cellValue = row[key];
          return cellValue?.toString().toLowerCase().includes(value.toLowerCase());
        });
      }
    });

    if (sortConfig) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return 1;
        if (bVal == null) return -1;
        const comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        return sortConfig.direction === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [data, search, searchKey, filters, sortConfig]);

  const paginatedData = useMemo(() => {
    if (!showPagination) return filteredAndSortedData;
    const start = (page - 1) * pageSize;
    return filteredAndSortedData.slice(start, start + pageSize);
  }, [filteredAndSortedData, page, pageSize, showPagination]);

  const totalPages = Math.ceil(filteredAndSortedData.length / pageSize);

  useEffect(() => {
    if (page > totalPages && totalPages > 0) {
      setPage(totalPages);
    }
  }, [totalPages, page]);

  const handleExport = useCallback(() => {
    const headers = columns.filter(c => columnVisibility[c.key]).map(c => c.header);
    const rows = filteredAndSortedData.map(row =>
      columns.filter(c => columnVisibility[c.key]).map(c => c.accessor ? c.accessor(row) : row[c.key] ?? '')
    );
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${exportFilename}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }, [columns, columnVisibility, filteredAndSortedData, exportFilename]);

  const visibleColumns = columns.filter(c => columnVisibility[c.key]);

  if (loading) {
    return (
      <div className={cn('overflow-hidden rounded-xl border border-gray-200 bg-white', className)}>
        <table className="w-full" role="table">
          <thead className="bg-gray-50">
            <tr>
              {visibleColumns.map(col => (
                <th key={col.key} className={cn('px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider', col.className)}>
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: skeletonRows }).map((_, i) => (
              <tr key={i}>
                {visibleColumns.map(col => (
                  <td key={col.key} className={cn('px-4 py-3', col.className)}>
                    <div className="h-4 bg-gray-100 animate-pulse rounded w-3/4" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const isAnyFilterActive = Object.values(filters).some(v => v) || search;

  return (
    <div className={cn('overflow-hidden rounded-xl border border-gray-200 bg-white', className)}>
      {/* Toolbar */}
      {(showSearch || showFilters || showExport || selectable) && (
        <div className="flex flex-wrap items-center gap-3 p-4 border-b border-gray-100 bg-gray-50/50">
          {showSearch && (
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={search}
                onChange={e => handleSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          )}
          {showFilters && Object.keys(filterOptions).length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {Object.entries(filterOptions).map(([key, options]) => (
                <select
                  key={key}
                  value={filters[key] || ''}
                  onChange={e => handleFilterChange(key, e.target.value)}
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                >
                  <option value="">Semua {key}</option>
                  {options.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              ))}
              {isAnyFilterActive && (
                <Button variant="ghost" size="sm" onClick={() => { setFilters({}); setSearch(''); }}>
                  <X size={14} className="mr-1" /> Hapus Filter
                </Button>
              )}
            </div>
          )}
          <div className="flex-1" />
          {showExport && (
            <Button variant="outline" size="sm" onClick={handleExport} icon={<Download size={14} />}>
              Export CSV
            </Button>
          )}
          {selectable && selectedKeys.size > 0 && (
            <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
              {selectedKeys.size} terpilih
            </Button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full" role="table">
          <thead className={cn('bg-gray-50', stickyHeader && 'sticky top-0 z-10')}>
            <tr className="border-b border-gray-100">
              {selectable && (
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={paginatedData.length > 0 && paginatedData.every(row => selectedKeys.has(keyAccessor(row)))}
                    onChange={e => {
                      if (e.target.checked) {
                        onSelectionChange?.(new Set([...selectedKeys, ...paginatedData.map(keyAccessor)]));
                      } else {
                        onSelectionChange?.(new Set([...selectedKeys].filter(k => !paginatedData.map(keyAccessor).includes(k))));
                      }
                    }}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
              )}
              {visibleColumns.map(col => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider',
                    col.sortable && 'cursor-pointer select-none hover:bg-gray-100',
                    col.align === 'center' && 'text-center',
                    col.align === 'right' && 'text-right',
                    col.headerClassName
                  )}
                  style={{ width: col.width }}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1">
                    <span>{col.header}</span>
                    {col.sortable && <SortIcon direction={sortConfig?.key === col.key ? sortConfig.direction : 'none'} />}
                  </div>
                </th>
              ))}
              {(actions || rowActions) && (
                <th className="w-36 px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Aksi
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0) + ((actions || rowActions) ? 1 : 0)} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center gap-3 text-gray-500">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                      <MoreHorizontal size={24} className="text-gray-400" />
                    </div>
                    <p className="text-lg font-medium text-gray-900">{emptyMessage}</p>
                    <p className="text-sm">{emptyDescription}</p>
                    {emptyAction}
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => {
                const rowKey = keyAccessor(row);
                const isSelected = selectedKeys.has(rowKey);
                return (
                  <tr
                    key={rowKey}
                    className={cn(
                      'transition-colors',
                      striped && rowIndex % 2 === 0 && 'bg-gray-50/50',
                      hoverable && 'hover:bg-blue-50/30',
                      bordered && 'border-b border-gray-100',
                      compact && 'py-2',
                      !compact && 'py-3',
                      isSelected && 'bg-blue-50/50',
                      onRowClick && 'cursor-pointer',
                      rowClassName?.(row)
                    )}
                    onClick={() => onRowClick?.(row)}
                    onKeyDown={e => e.key === 'Enter' && onRowClick?.(row)}
                    tabIndex={onRowClick ? 0 : undefined}
                  >
                    {selectable && (
                      <td className="px-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={e => {
                            const newKeys = new Set(selectedKeys);
                            if (e.target.checked) newKeys.add(rowKey);
                            else newKeys.delete(rowKey);
                            onSelectionChange?.(newKeys);
                          }}
                          onClick={e => e.stopPropagation()}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                    )}
                    {visibleColumns.map(col => (
                      <td
                        key={col.key}
                        className={cn(
                          'px-4',
                          compact ? 'py-2' : 'py-3',
                          col.align === 'center' && 'text-center',
                          col.align === 'right' && 'text-right',
                          col.className
                        )}
                      >
                        {col.cell ? col.cell(row) : col.accessor ? col.accessor(row) : (row[col.key] ?? '-')}
                      </td>
                    ))}
                    {(actions || rowActions) && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {actions?.map((action, i) => (
                            <Button
                              key={i}
                              variant={action.variant || 'ghost'}
                              size="sm"
                              icon={action.icon}
                              className={cn('h-8 w-8 p-0', action.className)}
                              onClick={e => { e.stopPropagation(); action.onClick(row); }}
                            >
                              {action.label}
                            </Button>
                          ))}
                          {rowActions && rowActions(row)}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {showPagination && totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/50">
          <div className="text-sm text-gray-500">
            Menampilkan {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, filteredAndSortedData.length)} dari {filteredAndSortedData.length}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              onChange={e => handlePageSizeChange(Number(e.target.value))}
              className="px-2 py-1 rounded border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {pageSizeOptions.map(size => (
                <option key={size} value={size}>{size} per halaman</option>
              ))}
            </select>
            <Button variant="outline" size="sm" icon={<ChevronLeft size={14} />} onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} />
            <span className="px-2 text-sm text-gray-600">{page} / {totalPages}</span>
            <Button variant="outline" size="sm" icon={<ChevronRight size={14} />} onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} />
          </div>
        </div>
      )}
    </div>
  );
}

export function createColumnHelper<T>() {
  return {
    text: (key: keyof T, header: string, options?: Partial<Column<T>>): Column<T> => ({
      key: String(key),
      header,
      accessor: row => row[key],
      sortable: true,
      filterable: true,
      ...options,
    }),
    number: (key: keyof T, header: string, options?: Partial<Column<T>>): Column<T> => ({
      key: String(key),
      header,
      accessor: row => row[key],
      sortable: true,
      align: 'right',
      cell: row => <span className="font-mono tabular-nums">{row[key]}</span>,
      ...options,
    }),
    date: (key: keyof T, header: string, options?: Partial<Column<T>>): Column<T> => ({
      key: String(key),
      header,
      accessor: row => row[key] ? new Date(row[key] as string).toLocaleDateString('id-ID') : '-',
      sortable: true,
      ...options,
    }),
    badge: (key: keyof T, header: string, variants: Record<string, { label: string; className: string }>, options?: Partial<Column<T>>): Column<T> => ({
      key: String(key),
      header,
      cell: row => {
        const value = row[key] as string;
        const variant = variants[value] || { label: value, className: 'badge-gray' };
        return <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', variant.className)}>{variant.label}</span>;
      },
      sortable: true,
      filterable: true,
      ...options,
    }),
    actions: (key: keyof T, header: string, render: (row: T) => React.ReactNode): Column<T> => ({
      key: String(key),
      header,
      cell: render,
      sortable: false,
      filterable: false,
      align: 'center',
      width: '120px',
    }),
  };
}