import Loader from '../common/Loader';

const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No records found.',
  rowKey = '_id',
}) => {
  if (loading) {
    return <Loader text="Loading records..." />;
  }

  if (!data || data.length === 0) {
    return (
      <div
        style={{
          padding: '44px 20px',
          textAlign: 'center',
          color: 'var(--color-text-muted)',
          fontSize: 14,
        }}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={col.thStyle}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={row[rowKey] || idx}>
              {columns.map((col) => (
                <td key={col.key} style={col.tdStyle}>
                  {col.render ? col.render(row, idx) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
