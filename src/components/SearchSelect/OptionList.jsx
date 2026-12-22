import { useEffect, useState } from "react";
import { filterOptions } from "../../utils/searchOptions";

const OptionList = ({
  options,
  value,
  onSelect,
  onSearch, // pass only for API search
  limit,
  loading,
  emptyText,
  listClassName = "max-h-60",
}) => {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const visible = onSearch
    ? options.slice(0, limit)
    : filterOptions(options, query, limit);

  useEffect(() => {
    if (!onSearch) return;
    const timer = setTimeout(() => onSearch(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const pick = (option) => !option.disabled && onSelect(option);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, visible.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (visible[active]) pick(visible[active]);
    }
  };

  return (
    <>
      <input
        autoFocus
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Search..."
        aria-label="Search"
        className="w-full border-b border-gray-200 px-4 py-3 text-base outline-none sm:py-2 sm:text-sm"
      />
      <ul role="listbox" className={`overflow-y-auto ${listClassName}`}>
        {loading && (
          <li className="px-4 py-3 text-sm italic text-gray-500">Loading...</li>
        )}
        {!loading && !visible.length && (
          <li className="px-4 py-3 text-sm italic text-gray-500">
            {emptyText}
          </li>
        )}
        {!loading &&
          visible.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled}
            >
              <button
                type="button"
                disabled={option.disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(option)}
                className={`w-full px-4 py-3 text-left text-sm capitalize hover:bg-gray-100 disabled:opacity-50 sm:py-2 ${
                  index === active ? "bg-gray-100" : ""
                } ${option.value === value ? "font-semibold text-theme" : ""}`}
              >
                {option.label}
                {option.badge && (
                  <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 align-middle text-[10px] font-medium normal-case text-gray-600">
                    {option.badge}
                  </span>
                )}
                {option.hint && (
                  <span className="block text-xs font-normal text-gray-500">
                    {option.hint}
                  </span>
                )}
              </button>
            </li>
          ))}
      </ul>
    </>
  );
};

export default OptionList;
