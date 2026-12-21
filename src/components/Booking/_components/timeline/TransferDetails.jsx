import CopyButton from "../../../Buttons/CopyButton";
import AmountRow from "./AmountRow";
import { formatPrice } from "../../../../utils/index";

const money = (v) => `₹${formatPrice(v || 0)}`;
const lineClass = "text-gray-700 leading-tight text-sm";

const TransferDetails = ({ item }) => {
  const adjustment = Number(item.adjustment || 0);
  const stationPrice = Number(item.newAmount || 0) - adjustment;

  return (
    <>
      <p className={`${lineClass} capitalize`}>{item.changeToVehicle}</p>

      <p className={lineClass}>
        {money(item.oldAmount)} → {money(stationPrice)}
        {adjustment !== 0 &&
          ` ${adjustment > 0 ? "+" : "−"} ${money(Math.abs(adjustment))} ${
            adjustment > 0 ? "extra charge" : "discount"
          }`}
      </p>

      <AmountRow amount={item.newAmount} label="New total" tone="danger" />

      {item.paymentAmount > 0 && (
        <div className="flex items-center gap-2">
          <p className={lineClass}>
            Customer pays extra {money(item.paymentAmount)}
          </p>
          {item.PaymentLink && <CopyButton textToCopy={item.PaymentLink} />}
        </div>
      )}

      {item.refundAmount > 0 && (
        <p className={lineClass}>
          Refund{" "}
          <span className="font-semibold text-theme">
            {money(item.refundAmount)}
          </span>
        </p>
      )}
    </>
  );
};

export default TransferDetails;
