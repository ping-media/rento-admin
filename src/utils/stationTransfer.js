import { calculateBookingPrice } from "./calculateBookingPrice";

export const canTransferStation = (booking, role) =>
  role === "admin" &&
  booking?.rideStatus === "pending" &&
  !["canceled", "extended"].includes(booking?.bookingStatus);

export const hasCoupon = (bp) =>
  Number(bp?.discountPrice || 0) > 0 || Boolean(bp?.isDiscountZero);

export const getCurrentTotal = (bp) => {
  const last = bp?.diffAmount?.filter((d) => d.isStationTransfer).at(-1);
  if (last) return last.newAmount;
  if (bp?.isDiscountZero) return 0;
  return Number(bp?.discountTotalPrice || bp?.totalPrice || 0);
};

export const getAdjustmentError = (value, couponUsed) => {
  if (value === "") return "";
  const amount = Number(value);
  if (!Number.isInteger(amount))
    return "Enter a whole number, like 100 or -100.";
  if (amount < 0 && couponUsed)
    return "Coupon already applied. You can only add charges.";
  return "";
};

// extra charge or discount baked into the total (nothing paid yet case)
// export const getTransferAdjustment = (bp) => {
//   const last = bp?.diffAmount?.filter((d) => d.isStationTransfer).at(-1);
//   return ["reprice", "balance"].includes(last?.priceMode)
//     ? Number(last.adjustment || 0)
//     : 0;
// };

const getLastTransfer = (bp) =>
  bp?.diffAmount?.filter((d) => d.isStationTransfer).at(-1);

// extra charge or discount inside the new total
export const getTransferAdjustment = (bp) =>
  Number(getLastTransfer(bp)?.adjustment || 0);

const getSettledTransfer = (bp) => {
  const last = getLastTransfer(bp);
  return last?.priceMode === "settle" ? last : null;
};

// fully paid booking: show new price rows, ledger stays as is
export const withSettledDisplay = (bp) => {
  const last = getSettledTransfer(bp);
  const snap = last?.newVehicleSnapshot;
  if (!bp || !snap) return bp;

  return {
    ...bp,
    bookingPrice: snap.rentalCost,
    vehiclePrice: snap.rentalCost,
    tax: snap.tax,
    ...(snap.addOnPrice != null && {
      extraAddonPrice: snap.addOnPrice,
      addonTax: snap.addOnTax,
    }),
    totalPrice: last.newAmount,
    discountTotalPrice: 0,
    isDiscountZero: false,
  };
};

// swap old base + paid extras for new total, keep extensions and late fees
export const getAdjustedTotal = (bp, total) => {
  const last = getSettledTransfer(bp);
  if (!last) return total;

  const baseOnly = calculateBookingPrice({
    ...bp,
    diffAmount: [],
    extendAmount: [],
    lateFeeBasedOnHour: 0,
    lateFeeBasedOnKM: 0,
  });
  const paidExtras = (bp.diffAmount || [])
    .filter(
      (d) => d.status === "paid" && d.amount > 0 && d.oldAmount !== d.newAmount,
    )
    .reduce((sum, d) => sum + Number(d.amount), 0);

  return total - baseOnly - paidExtras + Number(last.newAmount);
};
