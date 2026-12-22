import { useDispatch, useSelector } from "react-redux";
import Button from "../../Buttons/Button";
import React, { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  toggleAddonModal,
  toggleBookingExtendModal,
  toggleChangeVehicleModal,
  togglePickupImageModal,
  toggleRescheduleModal,
  toggleRideEndModal,
  toogleKycModalActive,
} from "../../../Redux/SideBarSlice/SideBarSlice";
// import GenerateInvoiceButton from "../../Table/GenerateInvoiceButton";
import { getData } from "../../../Data/index";
import { handleAsyncError } from "../../../utils/Helper/handleAsyncError";
import { addTempVehicleData } from "../../../Redux/VehicleSlice/VehicleSlice";
import { handleWhatsappLink } from "../../../utils/whatsapp";
import { canTransferStation } from "../../../utils/stationTransfer";

const StationTransferModal = lazy(
  () => import("../../Modal/StationTransfer/StationTransferModal"),
);
const InvoicePartsModal = lazy(
  () => import("../../Modal/InvoiceParts/InvoicePartsModal"),
);

const BookingDetailsButton = ({
  booking,
  handleCancelBooking,
  vehicleLoading,
  setRateCustomer,
  setWhatsappModal,
  onTransferred,
}) => {
  const { isUploadPickupImageActive } = useSelector((state) => state.sideBar);
  const [reminderLoading, setReminderLoading] = useState(false);
  // const [loadingStates, setLoadingStates] = useState({});
  const [transferOpen, setTransferOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const { token, loggedInRole } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const diffData = useMemo(
    () => booking?.bookingPrice?.diffAmount?.slice(-1)[0] ?? null,
    [booking],
  );
  const isChange = useMemo(() => diffData?.rideStatus === false, [diffData]);
  const isBookingCanceled = booking?.bookingStatus === "canceled";
  const customer = booking?.userId;

  const isOnlinePaymentMode = booking?.paymentMethod === "online";
  const ispartiallyPayMode = booking?.paymentMethod === "partiallyPay";
  const hasValidPaySuccessId =
    !!booking?.paySuccessId?.trim() &&
    booking?.paySuccessId?.trim().toLowerCase() !== "na";
  const isFullPaymentPending =
    (isOnlinePaymentMode || ispartiallyPayMode) && !hasValidPaySuccessId;

  const isStartRideVisible = useMemo(() => {
    const rideStatus = booking?.rideStatus;
    const lastDiff = booking?.bookingPrice?.diffAmount?.slice(-1)[0];
    return (
      (lastDiff && !lastDiff.rideStatus) ||
      (rideStatus !== "ongoing" && rideStatus !== "completed")
    );
  }, [booking]);

  //   for opening start ride modal
  const handleStartRideAndAddImages = () => {
    dispatch(addTempVehicleData(booking));
    dispatch(togglePickupImageModal());
  };

  // show customer not verified message and open kyc modal instead of ride start modal
  const openKycModal = () => {
    handleAsyncError(dispatch, "Customer verification pending!");
    dispatch(toogleKycModalActive());
  };

  // this will triggr the start ride modal after vehicle change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (vehicleLoading || !booking || !diffData) return;

      if (isChange && !isBookingCanceled) {
        handleStartRideAndAddImages();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [booking, diffData, vehicleLoading, isChange]);

  // make modal state goes to default state
  useEffect(() => {
    return () => {
      if (isUploadPickupImageActive === true) {
        dispatch(togglePickupImageModal());
      }
    };
  }, []);

  // for sending remainder
  const handleSendRemainder = async () => {
    try {
      setReminderLoading(true);
      const response = await getData(
        `/booking/${booking?._id}/reminder-link`,
        // token,
      );
      if (response?.status === 200 && response?.whatsappUrl) {
        handleWhatsappLink(
          response.whatsappUrl,
          "Reminder link ready!",
          setWhatsappModal,
        );
      } else {
        return handleAsyncError(dispatch, response?.message);
      }
    } catch (error) {
      handleAsyncError(dispatch, error?.message);
    } finally {
      setReminderLoading(false);
    }
  };

  return (
    <div className="overflow-hidden pb-0">
      <div className="flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide bg-white -mb-4 pb-4">
        {/* for starting & completing ride  */}
        {isStartRideVisible && (
          <Button
            title={
              booking?.rideStatus === "completed"
                ? "Ride Finished"
                : "Start Ride"
            }
            fn={
              customer?.kycApproved === "yes"
                ? handleStartRideAndAddImages
                : openKycModal
            }
            disable={
              isFullPaymentPending ||
              booking?.bookingStatus === "canceled" ||
              booking?.rideStatus === "completed"
            }
            onDisabledClick={() =>
              isFullPaymentPending &&
              handleAsyncError(
                dispatch,
                "Booking not confirmed yet! Confirm the payment first.",
              )
            }
          />
        )}
        {/* for completing ride  */}
        {booking?.rideStatus === "ongoing" && !isChange && (
          <Button
            title={"End Ride"}
            fn={() => dispatch(toggleRideEndModal())}
            disable={
              booking?.rideStatus === "pending" ||
              booking?.bookingStatus === "canceled"
            }
            loading={vehicleLoading}
          />
        )}

        {!(
          booking?.rideStatus === "completed" ||
          booking?.bookingStatus === "canceled"
        ) && (
          <button
            className="text-sm font-medium bg-theme text-gray-100 px-1.5 rounded shadow-md py-1 disabled:bg-theme/75"
            type="button"
            onClick={() => dispatch(toggleChangeVehicleModal())}
          >
            Change Vehicle
          </button>
        )}

        {!["completed", "canceled"].includes(booking?.rideStatus) && (
          <Button
            title={"Send Reminder"}
            fn={handleSendRemainder}
            disable={
              booking?.bookingStatus === "canceled" ||
              booking?.rideStatus === "completed"
            }
            loading={reminderLoading}
            customLoadingMessage="sending"
          />
        )}

        {canTransferStation(booking, loggedInRole) && (
          <Button title={"Transfer Booking"} fn={() => setTransferOpen(true)} />
        )}

        {/* for cancel ride */}
        {((loggedInRole === "admin" && booking?.rideStatus !== "completed") ||
          !(
            booking?.bookingStatus == "canceled" ||
            booking?.rideStatus == "ongoing" ||
            booking?.rideStatus == "completed"
          )) && (
          <Button
            title={"Cancel Ride"}
            fn={() => handleCancelBooking()}
            disable={
              booking?.bookingStatus === "canceled" ||
              (loggedInRole !== "admin" &&
                (booking?.bookingStatus === "canceled" ||
                  booking?.rideStatus === "ongoing" ||
                  booking?.rideStatus === "completed"))
            }
          />
        )}
        {/* for extend booking  */}
        {!(
          booking?.bookingStatus === "canceled" ||
          booking?.bookingStatus === "completed" ||
          booking?.rideStatus == "completed"
        ) && (
          <Button
            title={"Extend Ride"}
            fn={() => dispatch(toggleBookingExtendModal())}
          />
        )}

        {/* for now disabling the reschudle option as it is making conflict  */}
        {booking?.bookingStatus !== "canceled" &&
          booking?.rideStatus !== "completed" &&
          // booking?.rideStatus === "pending" &&
          loggedInRole === "admin" && (
            <Button
              title={"Reschedule"}
              fn={() => dispatch(toggleRescheduleModal())}
            />
          )}

        {booking?.bookingStatus !== "canceled" &&
          booking?.rideStatus === "pending" &&
          loggedInRole === "admin" && (
            <Button title={"Add-On"} fn={() => dispatch(toggleAddonModal())} />
          )}

        {booking?.rideStatus === "completed" && booking?.isRated === false && (
          <Button title={"Rate Customer"} fn={() => setRateCustomer(true)} />
        )}

        {booking?.bookingStatus !== "canceled" &&
          booking?.paymentStatus !== "pending" && (
            <Button title={"Invoices"} fn={() => setInvoiceOpen(true)} />
          )}
        {/* <GenerateInvoiceButton
                        item={booking}
                        loadingStates={loadingStates}
                        setLoadingStates={setLoadingStates}
                      /> */}
      </div>
      {transferOpen && (
        <Suspense fallback={null}>
          <StationTransferModal
            booking={booking}
            onClose={() => setTransferOpen(false)}
            onTransferred={onTransferred}
          />
        </Suspense>
      )}
      {invoiceOpen && (
        <Suspense fallback={null}>
          <InvoicePartsModal
            booking={booking}
            onClose={() => setInvoiceOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default BookingDetailsButton;
