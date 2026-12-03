import { formatFullDateAndTime } from "../../../../utils";
import AmountRow from "./AmountRow";
import { NoteAction } from "./TimelineParts";
import { getExtensionRange } from "./timelineUtils";

export const ExtensionPayment = ({ item }) => (
  <>
    <h3 className="font-bold text-gray-800 text-sm">
      Extension Payment Received
    </h3>
    <AmountRow amount={item?.paymentAmount} />
    {item?.paymentId && (
      <p className="text-gray-900 leading-tight text-xs">
        TxID: {item.paymentId}
      </p>
    )}
  </>
);

export const ExtensionDetails = ({ item, extension, onAddNote }) => {
  const { from, till } = getExtensionRange(extension, item);

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-bold text-gray-800 text-sm">Extension by User</h3>
        <NoteAction item={item} onAdd={onAddNote} />
      </div>

      {from && (
        <p className="text-gray-800 leading-tight text-sm">
          From {formatFullDateAndTime(from)}
        </p>
      )}
      {till && (
        <p className="text-gray-800 leading-tight text-sm">
          Till {formatFullDateAndTime(till)}
        </p>
      )}
    </>
  );
};
