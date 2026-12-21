import TransferSection, { InfoRow } from "./TransferSection";
import { formatFullDateAndTime, formatPrice } from "../../../utils/index";
import { getCurrentTotal } from "../../../utils/stationTransfer";

const CurrentBookingSummary = ({ booking }) => (
  <TransferSection step={1} title="Current booking summary">
    <dl className="grid gap-x-8 sm:grid-cols-2">
      <InfoRow label="Booking ID" value={`#${booking.bookingId}`} />
      <InfoRow
        label="Vehicle"
        value={
          <span className="capitalize">
            {booking.vehicleName} ({booking.vehicleBasic?.vehicleNumber || "--"}
            )
          </span>
        }
      />
      <InfoRow
        label="Start"
        value={formatFullDateAndTime(booking.BookingStartDateAndTime)}
      />
      <InfoRow
        label="End"
        value={formatFullDateAndTime(booking.BookingEndDateAndTime)}
      />
      <InfoRow
        label="Station"
        value={<span className="capitalize">{booking.stationName}</span>}
      />
      <InfoRow
        label="Current total"
        value={`₹${formatPrice(getCurrentTotal(booking.bookingPrice))}`}
        strong
      />
    </dl>
  </TransferSection>
);

export default CurrentBookingSummary;
