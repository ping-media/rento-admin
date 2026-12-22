import { lazy, Suspense } from "react";
import ModalWrapper from "../ModalWrapper";
import CurrentBookingSummary from "./CurrentBookingSummary";
import useStationTransfer from "../../../hooks/use-station-transfer";

const DestinationStation = lazy(() => import("./DestinationStation"));
const PricingDetails = lazy(() => import("./PricingDetails"));

const SectionLoader = () => (
  <div className="h-24 animate-pulse rounded-lg bg-gray-100" />
);

const StationTransferModal = ({ booking, onClose, onTransferred }) => {
  const transfer = useStationTransfer({
    booking,
    onSuccess: () => {
      onTransferred?.();
      onClose();
    },
  });
  const close = () => !transfer.saving && onClose();

  return (
    <ModalWrapper
      active
      onClose={close}
      title="Transfer Booking"
      size="2xl"
      position="center"
      closeOnOverlay={false}
      className="flex h-[85dvh] flex-col overflow-hidden sm:h-[80vh]"
    >
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-4">
        <CurrentBookingSummary booking={booking} />
        <Suspense fallback={<SectionLoader />}>
          <DestinationStation booking={booking} transfer={transfer} />
        </Suspense>
        <Suspense fallback={<SectionLoader />}>
          <PricingDetails transfer={transfer} />
        </Suspense>
      </div>

      <div className="flex shrink-0 justify-end gap-2 border-t border-gray-200 px-4 py-3">
        <button
          type="button"
          onClick={close}
          disabled={transfer.saving}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={transfer.confirm}
          disabled={!transfer.price || transfer.saving}
          className="rounded-md bg-theme px-4 py-2 text-sm font-medium text-white hover:bg-theme-dark disabled:opacity-60"
        >
          {transfer.saving ? "Transferring…" : "Transfer booking"}
        </button>
      </div>
    </ModalWrapper>
  );
};

export default StationTransferModal;
