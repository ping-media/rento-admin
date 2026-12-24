import { formatPrice } from "../../../../utils";

const Line = ({ label, amount }) => (
  <p className="text-sm text-gray-700">
    {label}:{" "}
    <span className="font-semibold text-theme">₹{formatPrice(amount)}</span>
  </p>
);

const PaymentReceivedDetails = ({ item }) => {
  if (!item?.isPaymentReceived) return null;

  return (
    <div>
      {item.balanceAmount > 0 && (
        <Line label="Balance amount paid" amount={item.balanceAmount} />
      )}
      {item.extraDeposit > 0 && (
        <Line label="Additional deposit" amount={item.extraDeposit} />
      )}
      <Line label="Security deposit received" amount={item.securityDeposit} />
      {item.receivedThrough && (
        <p className="text-sm">
          Paid through:{" "}
          <span className="font-bold uppercase text-theme">
            {item.receivedThrough}
          </span>
        </p>
      )}
    </div>
  );
};

export default PaymentReceivedDetails;
