const categoryFields = {
  Fashion: [['size', 'Size'], ['model', 'Style'], ['gender', 'Gender']],
  Mobiles: [['ram', 'RAM'], ['storage', 'Storage']],
  Electronics: [['type', 'Product type'], ['connectivity', 'Connectivity']],
  Home: [['type', 'Product type'], ['material', 'Material']],
  Accessories: [['type', 'Product type'], ['material', 'Material']],
}

export default function ProductFilters({ category, products, filters, onChange, onClear }) {
  const fields = [['brand', 'Brand'], ['color', 'Color'], ...(categoryFields[category] || [])]

  return (
    <section className="product-filters" aria-label="Filter products">
      <div className="filters-heading">
        <strong>Filters</strong>
        <button type="button" onClick={onClear}>Clear all</button>
      </div>
      <div className="filter-fields">
        <label>Min price (₹)
          <input type="number" min="0" placeholder="No minimum" value={filters.minPrice || ''} onChange={(event) => onChange('minPrice', event.target.value)} />
        </label>
        <label>Max price (₹)
          <input type="number" min="0" placeholder="No maximum" value={filters.maxPrice || ''} onChange={(event) => onChange('maxPrice', event.target.value)} />
        </label>
        {fields.map(([key, label]) => {
          const values = [...new Set(products.flatMap((product) => {
            const value = product[key]
            return Array.isArray(value) ? value : value ? [value] : []
          }))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
          return (
            <label key={key}>{label}
              <select value={filters[key] || ''} onChange={(event) => onChange(key, event.target.value)}>
                <option value="">All {label.toLowerCase()}s</option>
                {values.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
          )
        })}
      </div>
    </section>
  )
}
