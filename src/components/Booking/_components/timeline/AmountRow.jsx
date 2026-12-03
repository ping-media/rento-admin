import { formatPrice } from "../../../../utils";
import StatusText from "./StatusText";

const AmountRow = ({ amount, label, tone }) => (
  <div className="flex flex-wrap items-baseline gap-2">
    <span className="text-base font-semibold leading-tight text-gray-700">
      ₹{formatPrice(amount || 0)}
    </span>
    {label && <StatusText tone={tone}>{label}</StatusText>}
  </div>
);

export default AmountRow;
