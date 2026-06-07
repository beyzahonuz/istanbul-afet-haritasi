function FilterPanel({
  categories,
  districts,
  filteredCount,
  filters,
  onClear,
  onFilterChange,
  totalCount,
}) {
  return (
    <aside className="filter-panel" aria-label="Harita filtreleri">
      <div className="panel-title">
        <div>
          <h2>Filtreler</h2>
          <p>İlçe, kategori veya metin araması ile haritadaki noktaları daraltın.</p>
        </div>

        <button className="clear-button" type="button" onClick={onClear}>
          Temizle
        </button>
      </div>

      <div className="stats-grid" aria-label="Lokasyon sayıları">
        <div className="stat-box">
          <span>Toplam lokasyon</span>
          <strong>{totalCount}</strong>
        </div>

        <div className="stat-box">
          <span>Filtrelenen</span>
          <strong>{filteredCount}</strong>
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="search">Arama</label>
        <input
          id="search"
          placeholder="Ad, ilçe, mahalle veya açıklama"
          type="search"
          value={filters.search}
          onChange={(event) => onFilterChange('search', event.target.value)}
        />
        <span className="field-note">Örn. park, meydan, Kadıköy, sahil</span>
      </div>

      <div className="field-group">
        <label htmlFor="district">İlçe</label>
        <select
          id="district"
          value={filters.district}
          onChange={(event) => onFilterChange('district', event.target.value)}
        >
          <option value="">Tüm ilçeler</option>
          {districts.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
      </div>

      <div className="field-group">
        <label htmlFor="category">Kategori</label>
        <select
          id="category"
          value={filters.category}
          onChange={(event) => onFilterChange('category', event.target.value)}
        >
          <option value="">Tüm kategoriler</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
    </aside>
  )
}

export default FilterPanel
