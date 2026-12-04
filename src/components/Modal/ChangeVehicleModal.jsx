import { useDispatch, useSelector } from "react-redux";
import { toggleChangeVehicleModal } from "../../Redux/SideBarSlice/SideBarSlice";
import { useEffect, useState } from "react";
import { getData, postData } from "../../Data/index";
import { handleAsyncError } from "../../utils/Helper/handleAsyncError";
import { formatDateToISOWithoutSecond, formatPrice } from "../../utils/index";
import PreLoader from "../../components/Skeleton/PreLoader";
import Spinner from "../../components/Spinner/Spinner";
import SelectDropDownVehicle from "../../components/InputAndDropdown/SelectDropDownVehicle";
import PriceList from "../../components/Form/VehicleComponents/PriceList";
import NewVehiclePreview from "./_components/NewVehiclePreview";

const ChangeVehicleModal = ({ bookingData, onVehicleChange = null }) => {
  const dispatch = useDispatch();
  const { isChangeVehicleModalActive } = useSelector((state) => state.sideBar);
  const [formLoading, setFormLoading] = useState(false);
  const [vehicleLoading, setVehicleLoading] = useState(false);
  const { vehiclesFilter } = useSelector((state) => state.pagination);
  const [freeVehicles, setFreeVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  // const { token } = useSelector((state) => state.user);
  const [vehicleId, setVehicleId] = useState("");
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  // const [extendRequired, setExtendRequired] = useState(false);

  const isGSTActive =
    bookingData?.stationData?.isGstActive === "active" ? true : false || false;

  let currentDateAndTime = formatDateToISOWithoutSecond(new Date());
  // if someone is changing the vehicle before vehicle actual start date and time than take booking start date and time
  if (currentDateAndTime < bookingData?.BookingStartDateAndTime) {
    currentDateAndTime = bookingData?.BookingStartDateAndTime;
  }

  const extendBookings =
    bookingData?.bookingPrice?.extendAmount?.length > 0
      ? bookingData?.bookingPrice?.extendAmount?.filter(
          (extend) => extend?.status === "paid",
        )
      : [];

  const extendBookingDuration = extendBookings.reduce(
    (sum, extend) => sum + Number(extend?.extendDuration || 0),
    0,
  );

  const extendBookingTotal = extendBookings.reduce(
    (sum, extend) => sum + Number(extend?.amount || 0),
    0,
  );

  const getCurrentSegmentEndDate = () => {
    for (let i = extendBookings.length - 1; i >= 0; i--) {
      const ext = extendBookings[i];
      const extStart = new Date(ext?.BookingStartDateAndTime);

      if (new Date(currentDateAndTime) >= extStart) {
        return ext?.bookingEndDateAndTime || ext?.BookingEndDateAndTime;
      }
    }

    if (extendBookings.length > 0) {
      return extendBookings[0]?.originalBookingEndDateAndTime;
    }

    return bookingData?.BookingEndDateAndTime;
  };

  const segmentEndDate = getCurrentSegmentEndDate();
  const isSegmentExpired = segmentEndDate
    ? new Date(currentDateAndTime) >= new Date(segmentEndDate)
    : false;

  //   for fetching vehicle based on  dynamic date and time
  useEffect(() => {
    if (!isChangeVehicleModalActive) return;
    // if (isSegmentExpired) {
    //   setFreeVehicles([]);
    //   return;
    // }

    (async () => {
      try {
        setVehicleLoading(true);
        let endpoint = `/getAllVehiclesAvailable?stationId=${bookingData?.stationId}&vehicleName=${bookingData?.vehicleName}&BookingStartDateAndTime=${currentDateAndTime}&BookingEndDateAndTime=${bookingData?.BookingEndDateAndTime}&excludeBookingId=${bookingData?._id}&page=1&limit=25`;

        if (vehiclesFilter?.bookingVehicleName !== "") {
          endpoint = `/getAllVehiclesAvailable?stationId=${bookingData?.stationId}&search=${vehiclesFilter?.bookingVehicleName}&BookingStartDateAndTime=${currentDateAndTime}&BookingEndDateAndTime=${bookingData?.BookingEndDateAndTime}&excludeBookingId=${bookingData?._id}&page=1&limit=100`;
        }

        // const response = await getData(endpoint, token);
        const response = await getData(endpoint);
        if (response?.status === 200) {
          setFreeVehicles(response?.data);
        } else {
          const vehicleData =
            response?.unavailabilityReasons &&
            response?.unavailabilityReasons.length > 0
              ? response.unavailabilityReasons[0]
              : null;

          const customMessage =
            vehicleData !== null && vehicleData?.bookingId?.trim() !== ""
              ? vehicleData?.reason
              : null;
          // const customMessage =
          //   vehicleData !== null
          //     ? vehicleData?.bookingId?.trim() !== ""
          //       ? `${vehicleData?.reason} and booking id is ${vehicleData?.bookingId}`
          //       : vehicleData?.reason
          //     : null;
          return handleAsyncError(
            dispatch,
            customMessage !== null ? customMessage : response?.message,
          );
        }
      } catch (error) {
        return handleAsyncError(dispatch, error?.message);
      } finally {
        setVehicleLoading(false);
      }
    })();
  }, [isChangeVehicleModalActive, vehiclesFilter, isSegmentExpired]);

  //   selecting and making the data for updating booking
  const handleChangeSelectedVehicle = async (vehicleId) => {
    if (!vehicleId) return;

    try {
      setPreviewLoading(true);
      setPreviewData(null);
      // setExtendRequired(false);

      const response = await postData(
        "/vehicleChangePreview",
        { booking_id: bookingData?._id, newVehicleTableId: vehicleId },
        // token,
      );

      if (response?.success) {
        setPreviewData(response.data);
        setSelectedVehicle({
          booking_id: bookingData?._id,
          newVehicleTableId: vehicleId,
        });
      } else {
        handleAsyncError(dispatch, response?.message);
        setSelectedVehicle(null);
        // setExtendRequired(
        //   response?.message?.toLowerCase().includes("extend the ride") || false,
        // );
      }
    } catch (error) {
      handleAsyncError(dispatch, error?.message);
      setSelectedVehicle(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  useEffect(() => {
    if (vehicleId !== "") {
      handleChangeSelectedVehicle(vehicleId);
    }
  }, [vehicleId]);

  // apply vehicle for Maintenance
  const handleChangeVehicle = async (event) => {
    event.preventDefault();

    if (!selectedVehicle)
      return handleAsyncError(dispatch, "Unable to change vehicle! try again.");

    try {
      setFormLoading(true);
      const response = await postData(
        "/vehicleChange",
        selectedVehicle,
        //  token
      );
      if (response?.success) {
        onVehicleChange && onVehicleChange();
        handleAsyncError(dispatch, "Vehicle changed successfully", "success");
        return dispatch(toggleChangeVehicleModal());
      } else {
        handleAsyncError(dispatch, response?.message);
      }
    } catch (error) {
      handleAsyncError(dispatch, error?.message);
    } finally {
      setFormLoading(false);
    }
  };

  useEffect(() => {
    if (!isChangeVehicleModalActive) {
      setSelectedVehicle(null);
      setPreviewData(null);
      setVehicleId("");
      setShowBreakdown(false);
      // setExtendRequired(false);
    }
  }, [isChangeVehicleModalActive]);

  // for closing the modal & clear the values
  const handleCloseModal = async () => {
    setFreeVehicles([]);
    setSelectedVehicle(null);
    setPreviewData(null);
    setVehicleId("");
    setShowBreakdown(false);
    // setExtendRequired(false);
    return dispatch(toggleChangeVehicleModal());
  };

  const isDisabled =
    bookingData?.bookingPrice?.diffAmount &&
    bookingData?.bookingPrice?.diffAmount?.length > 0 &&
    bookingData?.bookingPrice?.diffAmount[
      bookingData?.bookingPrice?.diffAmount?.length - 1
    ]?.status === "unpaid"
      ? true
      : false;

  const lastVehicleChange = bookingData?.bookingPrice?.diffAmount
    ?.filter((d) => d.title === "changedVehicle" && d.newVehicleSnapshot)
    ?.at(-1);

  const currentVehicleActualCost = lastVehicleChange
    ? Number(lastVehicleChange.newVehicleSnapshot.rentalCost || 0) +
      Number(lastVehicleChange.newVehicleSnapshot.tax || 0)
    : null;

  return (
    <div
      className={`fixed ${
        !isChangeVehicleModalActive ? "hidden" : ""
      } z-40 inset-0 bg-gray-900 bg-opacity-60 overflow-y-auto h-full w-full px-4 `}
    >
      <div className="relative top-20 mx-auto shadow-xl rounded-md bg-white max-w-xl">
        <div className="flex justify-between border-b p-2">
          <h2 className="text-theme font-semibold text-lg uppercase">
            Change Vehicle
          </h2>
          <button
            onClick={handleCloseModal}
            type="button"
            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center"
            disabled={formLoading || false}
          >
            <svg
              className="w-5 h-5"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              ></path>
            </svg>
          </button>
        </div>

        <div className="p-6 pt-2 text-center">
          {vehicleLoading && <PreLoader />}
          {isDisabled && (
            <p className="text-left text-xs lg:text-sm text-theme italic mb-2">
              <span className="font-bold mr-1">Note:</span>
              update the pending payment in order to change vehicle.
            </p>
          )}
          {/* {(isSegmentExpired || extendRequired) && (
            <p className="text-left text-xs lg:text-sm text-theme italic mb-2">
              <span className="font-bold mr-1">Note:</span>
              No remaining days left in this segment. Please extend the ride
              first to change the vehicle.
            </p>
          )} */}
          {/* {previewData?.priceSummary?.effectivePaid > 0 &&
            previewData?.priceSummary?.isExtraPayment && (
              <p className="text-left text-xs lg:text-sm text-orange-500 italic mb-2">
                <span className="font-bold mr-1">Note:</span>₹
                {formatPrice(previewData?.priceSummary?.effectivePaid)} already
                paid. Remaining amount of ₹
                {formatPrice(previewData?.priceSummary?.pendingPayment)} to be
                collected.
              </p>
            )} */}
          {previewData?.isVehicleConflicted && (
            <p className="text-left text-xs lg:text-sm text-yellow-500 italic mb-2">
              <span className="font-bold mr-1">Warning:</span>
              This vehicle is already booked (ID:{" "}
              {previewData?.conflictingBookingId}). Proceeding will assign it to
              this booking as well.
            </p>
          )}
          <form onSubmit={handleChangeVehicle}>
            <div className="w-full bg-gray-300 rounded-lg bg-opacity-75 py-2 px-2.5 mb-2">
              <div
                className={`flex flex-wrap items-center justify-between ${showBreakdown ? "hidden" : ""}`}
              >
                <h2 className="text-left font-semibold">
                  Current Vehicle Info
                </h2>
                <p className="text-sm capitalize">
                  {bookingData?.vehicleBasic?.vehicleNumber}(
                  {`${bookingData?.vehicleBrand} ${bookingData?.vehicleName}`})
                </p>
              </div>
              <ul
                className={`leading-7 text-left mb-1 ${showBreakdown ? "hidden" : ""}`}
              >
                {lastVehicleChange ? (
                  // Show actual current vehicle cost from last change snapshot
                  <>
                    <li className="font-semibold">
                      Booking Price: ₹{" "}
                      {formatPrice(
                        lastVehicleChange.newVehicleSnapshot.rentalCost,
                      )}
                    </li>
                    {lastVehicleChange.newVehicleSnapshot.tax > 0 && (
                      <li className="font-semibold">
                        Tax: ₹{" "}
                        {formatPrice(lastVehicleChange.newVehicleSnapshot.tax)}
                      </li>
                    )}
                    {extendBookingDuration > 0 && (
                      <li className="font-semibold">
                        Extend Ride: ₹ {formatPrice(extendBookingTotal)}
                      </li>
                    )}
                    <li className="font-semibold">
                      Total Price: ₹{" "}
                      {formatPrice(
                        Number(currentVehicleActualCost) +
                          Number(extendBookingTotal),
                      )}
                    </li>
                  </>
                ) : (
                  // No previous vehicle change — show original bookingPrice as before
                  <PriceList
                    options={[
                      "bookingPrice",
                      "discountTotalPrice",
                      "extraAddonPrice",
                      "tax",
                      "totalPrice",
                    ]}
                    extendBooking={{
                      duration: extendBookingDuration,
                      amount: extendBookingTotal,
                    }}
                    bookingData={bookingData}
                    isGSTActive={isGSTActive}
                  />
                )}
              </ul>

              {previewLoading && (
                <div className="flex items-center justify-center py-2">
                  <Spinner textColor="black" message={"Calculating price..."} />
                </div>
              )}

              {previewData !== null && !previewLoading && (
                <NewVehiclePreview
                  previewData={previewData}
                  showBreakdown={showBreakdown}
                  setShowBreakdown={setShowBreakdown}
                  addonDetails={
                    bookingData?.bookingPrice?.extraAddonDetails || []
                  }
                  extraAddonPrice={
                    bookingData?.bookingPrice?.extraAddonPrice || 0
                  }
                  addonTax={bookingData?.bookingPrice?.addonTax || 0}
                  pendingPayment={
                    previewData?.priceSummary?.pendingPayment || 0
                  }
                  effectivePaid={previewData?.priceSummary?.effectivePaid || 0}
                  extendBookingTotal={extendBookingTotal}
                />
              )}
            </div>
            <div className="text-left mb-2">
              <SelectDropDownVehicle
                item={"Vehicle"}
                name={"vehicleTableId"}
                options={freeVehicles}
                setValueChanger={setVehicleId}
                setSelectedChanger={setSelectedVehicle}
                isModalClose={isChangeVehicleModalActive}
                // disabled={isSegmentExpired || extendRequired}
              />
              {selectedVehicle && selectedVehicle?.length === 0 && (
                <p className="italic text-gray-100 mt-1">No vehicle Found.</p>
              )}
            </div>
            <button
              type="submit"
              className="bg-theme px-4 py-2 text-gray-100 inline-flex gap-2 rounded-md hover:bg-theme-dark transition duration-300 ease-in-out shadow-lg hover:shadow-none disabled:bg-gray-400 w-full items-center justify-center"
              disabled={
                isDisabled ||
                // isSegmentExpired ||
                // extendRequired ||
                formLoading ||
                selectedVehicle === null
              }
            >
              {!formLoading ? (
                "Change vehicle"
              ) : (
                <Spinner message={"loading..."} />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangeVehicleModal;
