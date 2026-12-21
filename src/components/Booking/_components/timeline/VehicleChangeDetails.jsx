import AmountRow from "./AmountRow";
import { formatPrice } from "../../../../utils/index";

const money = (v) => `₹${formatPrice(v || 0)}`;
const lineClass = "text-gray-700 leading-tight text-sm";

const DUE = {
  link: { label: "Customer to pay by link", tone: "danger" },
  balance: { label: "Balance to pay at pickup", tone: "danger" },
  refund: { label: "Refund to customer", tone: "danger" },
  none: { label: "Nothing to pay", tone: "success" },
};

const VehicleChangeDetails = ({ item }) => {
  const due = DUE[item.dueType] || DUE.none;
  const hasTotals = item.totalBefore != null && item.totalAfter != null;
  const isRentChanged =
    item.oldAmount != null && Number(item.oldAmount) !== Number(item.newAmount);

  return (
    <>
      {item.changeToVehicle && (
        <p className={`${lineClass} capitalize`}>{item.changeToVehicle}</p>
      )}

      {hasTotals ? (
        <p className={lineClass}>
          Booking total {money(item.totalBefore)}
          {Number(item.totalBefore) !== Number(item.totalAfter)
            ? ` → ${money(item.totalAfter)}`
            : " (no change)"}
        </p>
      ) : (
        isRentChanged && (
          <p className={lineClass}>
            Vehicle rent {money(item.oldAmount)} → {money(item.newAmount)}
          </p>
        )
      )}

      <AmountRow amount={item.dueAmount} label={due.label} tone={due.tone} />
    </>
  );
};

export default VehicleChangeDetails;
