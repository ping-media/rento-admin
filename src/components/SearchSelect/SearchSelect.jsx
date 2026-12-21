import { lazy, Suspense, useState } from "react";
import OptionList from "./OptionList";
import useMediaQuery from "../../hooks/use-media-query";
import { tableIcons } from "../../Data/Icons";

const OptionSheet = lazy(() => import("./OptionSheet"));

const SearchSelect = ({
  label,
  placeholder = "Select",
  options = [],
  value,
  onChange,
  onSearch,
  limit = 10,
  loading = false,
  disabled = false,
  require = false,
  emptyText = "No results found",
}) => {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(null);
  const isMobile = useMediaQuery("(max-width: 639px)");

  // keep label even if API search drops the picked item
  const selected =
    options.find((o) => o.value === value) ||
    (picked?.value === value ? picked : null);

  const close = () => setOpen(false);
  const select = (option) => {
    setPicked(option);
    onChange(option.value, option);
    close();
  };

  const listProps = {
    options,
    value,
    onSelect: select,
    onSearch,
    limit,
    loading,
    emptyText,
  };

  return (
    <div
      className="relative w-full"
      onBlur={(e) => {
        if (!isMobile && !e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.stopPropagation();
          close();
        }
      }}
    >
      <span className="block text-sm font-semibold capitalize text-gray-800">
        {label} {require && <span className="text-red-500">*</span>}
      </span>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        className="relative mt-2 block w-full rounded-md bg-white px-5 py-3 pr-10 text-left capitalize outline-none ring-1 ring-inset ring-gray-400 focus-visible:ring-2 focus-visible:ring-theme disabled:cursor-not-allowed disabled:bg-gray-300/30"
      >
        <span className={`block truncate ${selected ? "" : "text-gray-400"}`}>
          {selected?.label || placeholder}
        </span>
        <span
          className={`absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 ${
            open ? "rotate-180" : ""
          }`}
        >
          {tableIcons.downArrow}
        </span>
      </button>

      {open && !isMobile && (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-md border border-gray-300 bg-white shadow-md">
          <OptionList {...listProps} />
        </div>
      )}
      {open && isMobile && (
        <Suspense fallback={null}>
          <OptionSheet title={label} onClose={close} {...listProps} />
        </Suspense>
      )}
    </div>
  );
};

export default SearchSelect;
