const num = (v) => Number(v || 0);

const toMillis = (value) => {
  if (value == null || value === "") return null;
  const time = typeof value === "number" ? value : new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
};

const getBasePayable = (bp) => {
  if (bp?.isDiscountZero) return 0;
  return num(bp?.discountTotalPrice) || num(bp?.totalPrice);
};

const getExtensionTotal = (ext) =>
  num(ext?.amount) + num(ext?.tax) + num(ext?.addonTax);

// extensions made on or before this moment (no date saved = counted)
const getExtensionsBefore = (extensions, time) =>
  extensions
    .filter((ext) => {
      const made = toMillis(ext?.paymentInitiatedDate ?? ext?.paymentDate);
      return made === null || time === null || made <= time;
    })
    .reduce((sum, ext) => sum + getExtensionTotal(ext), 0);

// middle row: the real money movement for this change
const getMoneyRow = (d) => {
  if (num(d.refundAmount) > 0)
    return {
      label: "Refunded to customer",
      value: num(d.refundAmount),
      tone: "refund",
    };

  if (num(d.amount) > 0)
    return {
      label:
        d.status === "paid"
          ? "Extra amount paid online"
          : "Extra amount to pay online",
      value: num(d.amount),
      tone: d.status === "paid" ? "ok" : "due",
    };

  const added = num(d.newPendingAmount) - num(d.oldPendingAmount);
  if (d.mergedIntoBookingBalance && added > 0)
    return {
      label: "Amount to be collected at pickup for vehicle change",
      value: added,
      tone: "due",
    };

  return { label: "No extra amount", value: 0, tone: "none" };
};

// how much this entry moved the booking total (+ or -)
const getDelta = (d, moneyRow) => {
  if (d.isStationTransfer)
    return d.priceMode === "settle" ? num(d.newAmount) - num(d.oldAmount) : 0;
  return moneyRow.tone === "refund" ? -moneyRow.value : moneyRow.value;
};

export const getVehicleChangeBlocks = (bp) => {
  const diffs = Array.isArray(bp?.diffAmount) ? bp.diffAmount : [];
  const extensions = Array.isArray(bp?.extendAmount) ? bp.extendAmount : [];

  let running = getBasePayable(bp);
  const blocks = [];

  diffs.forEach((d, index) => {
    if (d?.title !== "changedVehicle") return;

    const moneyRow = getMoneyRow(d);
    const time = toMillis(d.paymentInitiatedDate);
    const before = running + getExtensionsBefore(extensions, time);
    const delta = getDelta(d, moneyRow);
    running += delta;

    if (d.isStationTransfer) return;

    blocks.push({
      id: d.id ?? index,
      number: blocks.length + 1,
      date: d.paymentInitiatedDate,
      isSameModel: Boolean(d.isSameMasterSwap),
      before,
      after: before + delta,
      money: moneyRow,
    });
  });

  return blocks;
};
