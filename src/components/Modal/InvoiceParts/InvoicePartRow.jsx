import { Link } from "react-router-dom";
import Spinner from "../../Spinner/Spinner";
import { formatFullDateAndTime, formatPrice } from "../../../utils/index";

const InvoicePartRow = ({ part, creating, disabled, onCreate }) => (
  <li className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-theme-black">
        {part.title}{" "}
        <span className="font-normal text-gray-500">
          ₹{formatPrice(part.amount)}
        </span>
      </p>
      {part.period?.start && (
        <p className="text-xs leading-tight text-gray-500">
          {formatFullDateAndTime(part.period.start)} to{" "}
          {formatFullDateAndTime(part.period.end)}
        </p>
      )}
      {part.invoice ? (
        <p className="text-xs leading-tight text-green-700">
          {part.invoice.invoiceNumber}
        </p>
      ) : (
        part.reason && (
          <p className="text-xs leading-tight text-amber-700">{part.reason}</p>
        )
      )}
    </div>

    {part.invoice ? (
      <Link
        to={`/all-invoices/details/${part.invoice._id}`}
        target="_blank"
        rel="noreferrer"
        className="shrink-0 rounded-md border border-theme px-3 py-1.5 text-sm font-medium text-theme hover:bg-red-50"
      >
        View
      </Link>
    ) : (
      <button
        type="button"
        onClick={() => onCreate(part)}
        disabled={!part.canCreate || disabled}
        className="shrink-0 rounded-md bg-theme px-3 py-1.5 text-sm font-medium text-white hover:bg-theme-dark disabled:bg-gray-400"
      >
        {creating ? <Spinner message="creating.." /> : "Create"}
      </button>
    )}
  </li>
);

export default InvoicePartRow;
