export function exportToCSV(filename, rows, headers) {
  if (!rows || rows.length === 0) return false;

  const cols = headers || Object.keys(rows[0]).map((key) => ({ key, label: key }));
  const escapeCell = (val) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const csvLines = [
    cols.map((c) => escapeCell(c.label)).join(','),
    ...rows.map((row) => cols.map((c) => escapeCell(typeof c.accessor === 'function' ? c.accessor(row) : row[c.key])).join(',')),
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
