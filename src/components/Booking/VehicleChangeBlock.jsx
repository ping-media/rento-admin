import { formatPrice, millisecToReadableFormat } from "../../utils/index";

const TONE = {
  due: "text-theme",
  ok: "text-green-700",
  refund: "text-amber-700",
  none: "text-gray-700",
};

const money = (v) => `₹${formatPrice(v || 0)}`;

const Row = ({ label, value, tone = "none", strong = false }) => (
  <div className="flex items-start justify-between gap-3 py-2">
    <dt
      className={`text-sm ${strong ? "font-semibold text-gray-900" : "text-gray-600"}`}
    >
      {label}
    </dt>
    <dd
      className={`shrink-0 text-sm tabular-nums ${
        strong ? "font-bold" : "font-semibold"
      } ${TONE[tone]}`}
    >
      {value}
    </dd>
  </div>
);

const VehicleChangeBlock = ({ block }) => (
  <div className="rounded-lg border border-gray-200 px-3">
    {block.date && (
      <p className="border-b border-gray-100 py-2 text-xs text-gray-500">
        {millisecToReadableFormat(block.date)}
      </p>
    )}
    <dl className="divide-y divide-gray-100">
      {block.isSameModel ? (
        <Row label="Same model, no price change" value={money(0)} />
      ) : (
        <>
          <Row
            label="Payable amount before vehicle change"
            value={money(block.before)}
          />
          <Row
            label={block.money.label}
            value={money(block.money.value)}
            tone={block.money.tone}
          />
          <Row
            label="Payable amount after vehicle change"
            value={money(block.after)}
            strong
          />
        </>
      )}
    </dl>
  </div>
);

export default VehicleChangeBlock;
