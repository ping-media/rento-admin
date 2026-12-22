import ModalWrapper from "../ModalWrapper";
import InvoicePartRow from "./InvoicePartRow";
import useInvoiceParts from "../../../hooks/use-invoice-parts";

const InvoicePartsModal = ({ booking, onClose }) => {
  const { parts, loading, error, creatingKey, create } = useInvoiceParts(
    booking._id,
  );

  return (
    <ModalWrapper
      active
      onClose={onClose}
      title="Generate Invoice"
      size="lg"
      position="responsive"
      className="flex max-h-[85dvh] flex-col overflow-hidden"
    >
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 pb-4">
        <p className="text-sm text-gray-500">
          Pick the part you want an invoice for.
        </p>

        {loading && (
          <div className="h-16 animate-pulse rounded-lg bg-gray-100" />
        )}
        {error && <p className="text-sm text-theme">{error}</p>}

        <ul className="space-y-2">
          {parts.map((part) => (
            <InvoicePartRow
              key={part.key}
              part={part}
              creating={creatingKey === part.key}
              disabled={Boolean(creatingKey)}
              onCreate={create}
            />
          ))}
        </ul>
      </div>
    </ModalWrapper>
  );
};

export default InvoicePartsModal;
