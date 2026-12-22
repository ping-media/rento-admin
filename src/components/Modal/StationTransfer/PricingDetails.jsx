import TransferSection, { InfoRow } from "./TransferSection";
import { formatPrice } from "../../../utils/index";

const money = (v) => `₹${formatPrice(v)}`;
const signed = (v) => `${v < 0 ? "−" : "+"}${money(Math.abs(v))}`;

const getResult = (price) => {
  if (price.refundAmount)
    return {
      label: "Refund to customer by hand",
      amount: price.refundAmount,
      tone: "bg-amber-50 text-amber-800",
    };
  if (price.extraAmount)
    return {
      label: "Extra payment from customer",
      amount: price.extraAmount,
      tone: "bg-red-50 text-theme-seconday-dark",
    };
  if (price.mode === "balance")
    return {
      label: "Collect at counter",
      amount: price.balanceAmount,
      tone: "bg-gray-100 text-theme-black",
    };
  if (price.mode === "reprice")
    return {
      label: "Customer pays (nothing paid yet)",
      amount: price.newPayable,
      tone: "bg-gray-100 text-theme-black",
    };
  return {
    label: "Nothing to collect or refund",
    amount: 0,
    tone: "bg-green-50 text-green-800",
  };
};

const PricingDetails = ({ transfer }) => {
  const {
    price,
    priceLoading,
    priceError,
    adjustment,
    setAdjustment,
    adjustmentError,
    couponUsed,
    modelId,
  } = transfer;
  const result = price && getResult(price);

  return (
    <TransferSection step={3} title="Pricing details">
      {!modelId ? (
        <p className="text-sm text-gray-500">
          Select a station and model to see the new price.
        </p>
      ) : (
        <>
          <label className="block text-sm font-medium text-gray-700">
            Charges/Discount
            <input
              type="text"
              inputMode="text"
              value={adjustment}
              onChange={(e) => setAdjustment(e.target.value.trim())}
              placeholder={couponUsed ? "100" : "100 or -100"}
              aria-invalid={Boolean(adjustmentError)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-theme focus:outline-none focus:ring-1 focus:ring-theme"
            />
          </label>
          <p
            className={`mt-1 text-xs ${
              adjustmentError ? "text-theme" : "text-gray-500"
            }`}
          >
            {adjustmentError ||
              (couponUsed
                ? "Coupon applied, so no extra discount."
                : "100 adds ₹100. -100 takes off ₹100.")}
          </p>

          <div aria-live="polite" className="mt-3">
            {priceLoading && <PricingDetailsSkeleton />}
            {priceError && <p className="text-sm text-theme">{priceError}</p>}

            {price && (
              <>
                <dl>
                  <InfoRow label="Vehicle rent" value={money(price.rental)} />
                  {[
                    ["GST", price.tax],
                    ["Add-ons", price.addOnPrice],
                    ["Add-on GST", price.addOnTax],
                  ]
                    .filter(([, amount]) => amount > 0)
                    .map(([label, amount]) => (
                      <InfoRow
                        key={label}
                        label={label}
                        value={money(amount)}
                      />
                    ))}
                  {price.discount > 0 && (
                    <InfoRow label="Coupon" value={signed(-price.discount)} />
                  )}
                  {price.adjustment !== 0 && (
                    <InfoRow
                      label="Charges/Discount"
                      value={signed(price.adjustment)}
                    />
                  )}
                  <div className="my-1 border-t border-dashed border-gray-300" />
                  <InfoRow
                    label="New total"
                    value={money(price.newPayable)}
                    strong
                  />
                  <InfoRow label="Old total" value={money(price.oldPayable)} />
                  <InfoRow label="Already paid" value={money(price.paid)} />
                </dl>

                <div
                  className={`mt-3 flex items-center justify-between gap-3 rounded-lg px-4 py-3 ${result.tone}`}
                >
                  <span className="text-sm font-medium">{result.label}</span>
                  <span className="text-xl font-bold tabular-nums">
                    {money(result.amount)}
                  </span>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </TransferSection>
  );
};

export default PricingDetails;

const PricingDetailsSkeleton = () => (
  <div className="space-y-3 animate-pulse">
    {[1, 2, 3, 4].map((item) => (
      <div key={item} className="flex items-center justify-between gap-4">
        <div className="h-3 w-24 rounded bg-gray-200" />
        <div className="h-3 w-16 rounded bg-gray-200" />
      </div>
    ))}
    <div className="border-t border-dashed border-gray-300 pt-3">
      <div className="flex items-center justify-between">
        <div className="h-4 w-20 rounded bg-gray-200" />
        <div className="h-5 w-24 rounded bg-gray-200" />
      </div>
    </div>
  </div>
);
