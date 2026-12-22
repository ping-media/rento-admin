import { lazy, memo, Suspense, useMemo, useState } from "react";
import { formatFullDateAndTime } from "../../utils/index";
import { DetailsSkeleton } from "../../components/Skeleton/DetailSkeleton";
// import CancelNoteSection from "./_components/left-booking-details/CancelNoteSection";
import CustomerSection from "./_components/left-booking-details/CustomerSection";
import RightSection from "./_components/right-booking-details/RightSection";
import { Star } from "@mui/icons-material";

const ChangeVehicleModal = lazy(
  () => import("../../components/Modal/ChangeVehicleModal"),
);
const ExtendBookingModal = lazy(
  () => import("../../components/Modal/ExtendBookingModal"),
);

const OdometerReadingModal = lazy(
  () => import("../../components/Modal/OdometerReadingModal"),
);

const buildBookingData = (booking, setOdometerModal) => {
  if (!booking) return null;
  const vm = booking;

  const diffAmount = vm?.bookingPrice?.diffAmount
    ? vm?.bookingPrice?.diffAmount[vm?.bookingPrice?.diffAmount?.length - 1]
    : null;

  const OriginalEndDate = vm?.extendBooking?.originalEndDate?.trim();
  const BookingEnd = OriginalEndDate
    ? vm.extendBooking.originalEndDate
    : vm?.BookingEndDateAndTime;

  return {
    user: [
      {
        key: "Full Name",
        value: `${vm?.userId?.firstName} ${vm?.userId?.lastName}` || "",
        isVisible: true,
      },
      {
        key: "Mobile Number",
        value: vm?.userId?.contact || "NA",
        isVisible: true,
      },
      {
        key: "Alt Mobile Number",
        value: vm?.userId?.altContact || "NA",
        isVisible: true,
      },
      {
        key: "Customer Rating",
        value: (
          <div className="flex items-center gap-1">
            <Star className="size-4" />
            <p>
              {Number(vm?.userId?.rating?.average ?? 0).toFixed(1)} (
              {vm?.userId?.rating?.totalReviews ?? 0})
            </p>
          </div>
        ),
        isVisible: true,
      },
      {
        key: "Email",
        value: vm?.userId?.email || "example@gmail.com",
        isVisible: true,
      },
      {
        key: "Document Status",
        value: vm?.userId?.kycApproved || "no",
        isVisible: true,
      },
    ],
    moreInfo: [
      {
        key: "Pick Up & Drop Off Location",
        value: `${vm?.stationName ?? "--"}`,
        isVisible: true,
      },
      {
        key: "Booking Start",
        value: `${vm?.BookingStartDateAndTime && formatFullDateAndTime(vm?.BookingStartDateAndTime)}`,
        isVisible: true,
      },
      {
        key: "Booking End",
        value: `${BookingEnd && formatFullDateAndTime(BookingEnd)}`,
        isVisible: true,
      },
      {
        key: "Odometer Readings",
        value: () => setOdometerModal(true),
        isVisible: true,
      },
      {
        key: "Start OTP",
        value: vm?.vehicleBasic?.startRide || 0,
        isVisible:
          vm?.rideStatus !== "completed" &&
          ((diffAmount !== null && diffAmount?.rideStatus === false) ||
            vm?.rideStatus !== "ongoing"),
      },
      {
        key: "End OTP",
        value: vm?.vehicleBasic?.endRide || 0,
        isVisible:
          vm?.rideStatus !== "completed" && vm?.vehicleBasic?.endRide > 0,
      },
    ],
  };
};

const BookingDetail = ({
  tabs,
  booking,
  onVehicleChange = null,
  setWhatsappModal,
}) => {
  const [odometerModal, setOdometerModal] = useState(false);
  const [tab, setTab] = useState("booking");

  if (!booking) return <DetailsSkeleton />;

  // const CancelNotes =
  //   booking?.notes?.filter((note) => note.noteType === "cancel") ?? [];

  // combining data for use
  const data = useMemo(
    () => buildBookingData(booking, setOdometerModal),
    [booking],
  );

  return (
    <>
      <Suspense fallback={null}>
        <ChangeVehicleModal
          bookingData={booking}
          onVehicleChange={onVehicleChange}
        />
        <ExtendBookingModal
          bookingData={booking}
          setWhatsappModal={setWhatsappModal}
        />
        <OdometerReadingModal
          isActive={odometerModal}
          setIsActive={setOdometerModal}
        />
      </Suspense>

      <div className="flex gap-0 lg:gap-4 flex-wrap">
        <div
          className={`${
            ["customer", "booking"].includes(tabs)
              ? "bg-white shadow-md rounded-xl flex-1 px-3 lg:px-6 py-4"
              : ""
          }`}
        >
          {/* {CancelNotes?.length > 0 && (
            <CancelNoteSection CancelNotes={CancelNotes} />
          )} */}

          <CustomerSection
            tab={tab}
            tabs={tabs}
            setTab={setTab}
            booking={booking}
            data={data}
          />
        </div>

        <RightSection tabs={tabs} booking={booking} />
      </div>
    </>
  );
};

export default memo(BookingDetail);
