const pageSizeOptions = [5, 10, 20];

const getPageNumbers = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);

  return pages;
};

const base = "px-3 py-1 rounded border text-sm transition";
const activeCls = "bg-blue-600 text-white border-blue-600 font-medium";
const normalCls = "bg-white text-gray-700 border-gray-300 hover:bg-gray-100 cursor-pointer";
const disabledCls = "opacity-50 cursor-not-allowed bg-white text-gray-400 border-gray-200";

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  setPage,
  setPageSize,
}) => {
  if (totalItems === 0) return null;

  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, totalItems);
  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-3 mt-4 text-sm text-gray-600">
      <div className="flex items-center gap-3">
        <span>
          Menampilkan <strong>{from}-{to}</strong> dari <strong>{totalItems}</strong> data
        </span>
        <select
          value={pageSize}
          onChange={(e) => setPageSize(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {pageSizeOptions.map((size) => (
            <option key={size} value={size}>
              {size} / halaman
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1 flex-wrap">
        <button
          type="button"
          onClick={() => setPage(currentPage - 1)}
          disabled={currentPage <= 1}
          className={`${base} ${currentPage <= 1 ? disabledCls : normalCls}`}
        >
          Sebelumnya
        </button>

        {pages.map((p, idx) =>
          p === "..." ? (
            <span key={`dots-${idx}`} className="px-2 py-1 text-gray-400">
              ...
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`${base} ${p === currentPage ? activeCls : normalCls}`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => setPage(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className={`${base} ${currentPage >= totalPages ? disabledCls : normalCls}`}
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
};

export default Pagination;
