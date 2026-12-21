const TransferSection = ({ step, title, children }) => (
  <section className="rounded-lg border border-gray-200">
    <h4 className="flex items-center gap-2 border-b border-gray-200 bg-light-gray px-4 py-2 text-sm font-semibold text-theme-black">
      <span className="grid size-5 place-items-center rounded-full bg-theme text-xs text-white">
        {step}
      </span>
      {title}
    </h4>
    <div className="p-4">{children}</div>
  </section>
);

export const InfoRow = ({ label, value, strong = false }) => (
  <div className="flex justify-between gap-4 py-1 text-sm">
    <dt className="text-gray-500">{label}</dt>
    <dd
      className={`text-right tabular-nums ${
        strong ? "font-semibold text-theme-black" : "text-gray-800"
      }`}
    >
      {value}
    </dd>
  </div>
);

export default TransferSection;
