import { formatFullDateAndTime, formatPrice } from "../../utils";

const th = "py-3.5 text-xs lg:text-sm font-semibold text-gray-900";
const cell = "text-xs lg:text-sm text-gray-500 text-right";
const money = (v) => `${v < 0 ? "- " : ""}₹${formatPrice(Math.abs(v || 0))}`;

const FootRow = ({ label, value, strong = false }) => (
  <tr>
    <th
      scope="row"
      className={`pt-4 pr-3 text-right text-xs lg:text-sm ${
        strong ? "font-semibold text-gray-900" : "font-normal text-gray-500"
      }`}
    >
      {label}
    </th>
    <td
      className={`pt-4 text-right text-xs lg:text-sm ${
        strong ? "font-semibold text-gray-900" : "text-gray-500"
      }`}
    >
      {value}
    </td>
  </tr>
);

const InvoiceSummaryTable = ({ invoice }) => {
  const { summary, bookingId } = invoice;
  const { period } = summary;

  return (
    <div className="mt-8">
      <table className="min-w-full">
        <thead className="border-b border-gray-300">
          <tr>
            <th className={`${th} text-left`}>Booking Id & Vehicle Name</th>
            <th className={`${th} text-right`}>Amount</th>
          </tr>
        </thead>
        <tbody className="h-[26rem]">
          <tr className="align-top border-b border-gray-200">
            <td className="py-5 pr-3 text-xs lg:text-sm" colSpan={2}>
              <div className="font-medium capitalize text-gray-900">
                {`#${bookingId} (${summary.vehicle})`}
              </div>
              <div className="mt-1 text-gray-500">
                {summary.title}
                {period?.start &&
                  `: ${formatFullDateAndTime(period.start)} to ${formatFullDateAndTime(period.end)}`}
                {period?.days && ` (${period.days} day(s))`}
              </div>
              <table className="mt-4 w-full">
                <tbody>
                  {summary.items.map((item) => (
                    <tr key={item.label}>
                      <td className="py-1 text-gray-600">{item.label}</td>
                      <td className={`py-1 ${cell}`}>{money(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
        <tfoot>
          {summary.tax > 0 && (
            <FootRow label="Tax" value={`+ ${money(summary.tax)}`} />
          )}
          {summary.discount > 0 && (
            <FootRow label="Discount" value={`- ${money(summary.discount)}`} />
          )}
          <FootRow label="Total" value={money(summary.total)} strong />
        </tfoot>
      </table>
    </div>
  );
};

export default InvoiceSummaryTable;
