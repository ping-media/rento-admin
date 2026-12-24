import { calculateBookingPrice } from "./calculateBookingPrice";

const getBalanceAmount = (booking) => {
  if (booking?.paymentMethod === "partiallyPay") {
    const left = booking.bookingPrice?.AmountLeftAfterUserPaid;
    return left?.status === "unpaid" ? Number(left.amount) || 0 : 0;
  }
  if (booking?.paymentMethod === "cash") {
    return calculateBookingPrice(booking.bookingPrice);
  }
  return 0;
};

export const buildRideStartTimeline = ({
  booking,
  isChange,
  role,
  user,
  vehicleNumber,
  paymentMode,
  securityDeposit,
}) => {
  const isFirstStart = booking?.rideStatus === "pending";
  const extraDeposit =
    securityDeposit - (Number(booking?.vehicleBasic?.refundableDeposit) || 0);
  const balanceAmount = isFirstStart ? getBalanceAmount(booking) : 0;

  const base = {
    date: Date.now(),
    createdBy: { id: user._id, firstName: user.firstName },
  };

  const entries = [];

  if (isFirstStart || extraDeposit > 0) {
    entries.push({
      ...base,
      title: `Payment Received by ${role}`,
      isPaymentReceived: true,
      balanceAmount,
      receivedThrough: balanceAmount > 0 ? paymentMode || "cash" : "",
      securityDeposit,
      extraDeposit: isFirstStart ? 0 : extraDeposit,
    });
  }

  entries.push({
    ...base,
    title:
      isChange && !isFirstStart
        ? `Ride Updated by ${role}`
        : `Ride Started by ${role}`,
    vehicleName: booking?.vehicleName,
    vehicleNumber,
  });

  return { currentBooking_id: booking?._id, timeLine: entries };
};
