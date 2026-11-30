import { useState } from "react";
import { CataloguePage } from "../../../components/catalogue/CataloguePage.jsx";
import { useCatalogue } from "../../../hooks/useBrief2.js";

const EMPTY_FILTERS = {
  keyword: "",
  category: "",
  level: "",
  sortBy: "createdAt",
};

export function CatalogueScreen() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [retryKey, setRetryKey] = useState(0);
  const { data, error, status } = useCatalogue(filters, retryKey);

  function handleFilterChange(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function handleReset() {
    setFilters(EMPTY_FILTERS);
  }

  return (
    <CataloguePage
      courses={data || []}
      error={error}
      filters={filters}
      onFilterChange={handleFilterChange}
      onReset={handleReset}
      onRetry={() => setRetryKey((key) => key + 1)}
      status={status}
    />
  );
}
