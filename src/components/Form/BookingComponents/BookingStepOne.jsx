import { useEffect, useState, useRef } from "react";
import InputSearch from "../../InputAndDropdown/InputSearch";
import SelectDropDownVehicle from "../../InputAndDropdown/SelectDropDownVehicle";
import { getData } from "../../../Data/index";
import { handleAsyncError } from "../../../utils/Helper/handleAsyncError";
import { useDispatch, useSelector } from "react-redux";
import PreLoader from "../../Skeleton/PreLoader";
import { endPointBasedOnKey } from "../../../Data/commonData";
import SelectDropDown from "../../InputAndDropdown/SelectDropDown";
import { fetchStationBasedOnLocation } from "../../../Data/Function";
import { isDuration24Hours, isVehicleUnavailable } from "../../../utils/index";
import { DateRange } from "../../../components/DateTimePicker/DateRange";
import { BookingPlan } from "./BookingPlan";
import ModalWrapper from "../../Modal/ModalWrapper";
import CreateCustomerForm from "../User Components/CreateCustomerForm";

const BookingStepOne = ({
  data,
  vehicleMaster,
  // token,
  onNext,
  setFormData,
}) => {
  const [userId, setUserId] = useState(data?.userId || "");
  const [vehicleId, setVehicleId] = useState(data?.vehicleId || "");
  const [stationId, setStationId] = useState(data?.stationId || "");
  const [bookingStartDate, setBookingStartDate] = useState(
    data?.bookingStartDate || "",
  );
  const [bookingEndDate, setBookingEndDate] = useState(
    data?.bookingEndDate || "",
  );
  const [selectedVehicle, setSlectedVehicle] = useState(
    data?.selectedVehicle || null,
  );
  const [isLocationSelected, setIsLocationSelected] = useState(
    data?.isLocationSelected || "",
  );
  const [duration, setDuration] = useState(data?.duration || 1);
  const [selectedPackage, setSelectedPackage] = useState(data?.duration || 1);
  const [loading, setLoading] = useState(null);
  //vehicle suggestion list
  const [suggestedData, setSuggestionData] = useState(null);
  const [collectedData, setCollectedData] = useState(null);
  const [stationData, setStationData] = useState(null);
  const [error, setError] = useState("");

  const [addUserOpen, setAddUserOpen] = useState(false);
  const [newUser, setNewUser] = useState(null);

  const { loggedInRole, userStation } = useSelector((state) => state.user);
  const { vehiclesFilter } = useSelector((state) => state.pagination);
  const dispatch = useDispatch();

  const handleUserCreated = (user) => {
    setNewUser(user); // InputSearch fills itself from this
    setAddUserOpen(false);
  };

  // Update parent formData whenever any value changes
  useEffect(() => {
    setFormData({
      userId,
      vehicleId,
      stationId,
      bookingStartDate,
      bookingEndDate,
      selectedVehicle,
      isLocationSelected,
      duration,
    });
  }, [
    userId,
    vehicleId,
    stationId,
    bookingStartDate,
    bookingEndDate,
    selectedVehicle,
    isLocationSelected,
    duration,
  ]);

  //updating station based on location id
  useEffect(() => {
    if (isLocationSelected !== "") {
      fetchStationBasedOnLocation(
        vehicleMaster,
        isLocationSelected,
        setStationData,
        null,
        setLoading,
      );
      // fetchStationBasedOnLocation(
      //   vehicleMaster,
      //   isLocationSelected,
      //   setStationData,
      //   token,
      //   setLoading,
      // );
    }
  }, [isLocationSelected]);

  // getting free vehicle btw two dates through this
  const fetchDebounceRef = useRef(null);

  useEffect(() => {
    // Clear any pending debounced call
    if (fetchDebounceRef.current) {
      clearTimeout(fetchDebounceRef.current);
    }

    fetchDebounceRef.current = setTimeout(async () => {
      if (
        (loggedInRole === "admin" &&
          bookingStartDate &&
          bookingEndDate &&
          isLocationSelected &&
          stationId) ||
        (loggedInRole === "manager" && bookingStartDate && bookingEndDate)
      ) {
        const isDateValid = isDuration24Hours(bookingStartDate, bookingEndDate);
        if (!isDateValid) {
          setError("There should be a gap of 1 day between dates.");
          return;
        } else {
          setError("");
        }

        try {
          setLoading(true);
          const changeEndPointBasedOnRole =
            loggedInRole === "manager"
              ? `stationId=${userStation?.stationId}`
              : `stationId=${stationId}`;

          let endpoint = `/getAllVehiclesAvailable?BookingStartDateAndTime=${bookingStartDate}&BookingEndDateAndTime=${bookingEndDate}&${changeEndPointBasedOnRole}&includeUnavailable=true&page=1&limit=50`;

          if (vehiclesFilter?.bookingVehicleName !== "") {
            endpoint = `/getAllVehiclesAvailable?BookingStartDateAndTime=${bookingStartDate}&BookingEndDateAndTime=${bookingEndDate}&${changeEndPointBasedOnRole}&search=${vehiclesFilter?.bookingVehicleName}&includeUnavailable=true&page=1&limit=50`;
          }

          const response = await getData(endpoint);

          if (response?.status === 200) {
            setSuggestionData(response?.data);
          } else {
            handleAsyncError(dispatch, response?.message);
          }
        } catch (error) {
          handleAsyncError(dispatch, error?.message);
        } finally {
          setLoading(false);
        }
      }
    }, 500); // 500ms debounce

    return () => {
      if (fetchDebounceRef.current) {
        clearTimeout(fetchDebounceRef.current);
      }
    };
  }, [
    bookingStartDate,
    bookingEndDate,
    isLocationSelected,
    stationId,
    loggedInRole,
    userStation?.stationId,
    dispatch,
    vehiclesFilter,
  ]);

  // keep selected vehicle in sync with fresh date-range pricing after every refetch
  useEffect(() => {
    if (!vehicleId || !suggestedData?.length) return;

    const freshVehicle = suggestedData.find((v) => v._id === vehicleId);

    // not in the list (e.g. dropdown search is filtering it out), so leave the selection alone
    if (!freshVehicle) return;

    if (isVehicleUnavailable(freshVehicle)) {
      setVehicleId("");
      setSlectedVehicle(null);
      handleAsyncError(
        dispatch,
        "Selected vehicle is not available for the chosen dates. Please select another.",
      );
      return;
    }

    setSlectedVehicle(freshVehicle);
  }, [suggestedData]);

  // fetching stationId and LocationId
  const fetchCollectedData = async (locationUrl) => {
    const locationResponse = await getData(
      endPointBasedOnKey[locationUrl],
      // token,
    );

    if (locationResponse) {
      return setCollectedData({
        locationId: locationResponse?.data,
      });
    }
  };

  useEffect(() => {
    if (loggedInRole === "admin") {
      fetchCollectedData("locationId");
    }
  }, []);

  // admin must pick a city and station first, otherwise there are no vehicles to load
  const isVehicleSelectDisabled =
    loggedInRole === "admin" && (!isLocationSelected || !stationId);

  return (
    <>
      {loading && <PreLoader />}

      <div className="w-full lg:w-[48%]">
        <InputSearch
          item={"User"}
          name={"userId"}
          // token={token}
          require={true}
          setValueChanger={setUserId}
          onAddCustomer={() => setAddUserOpen(true)}
          selectedUser={newUser}
          showUserType={false}
        />
      </div>
      {loggedInRole === "admin" && (
        <>
          <div className="w-full lg:w-[48%]">
            <SelectDropDown
              item={"locationId"}
              options={collectedData?.locationId?.filter(
                (location) => location?.locationStatus !== "inactive",
              )}
              setIsLocationSelected={setIsLocationSelected}
              require={true}
            />
          </div>
          <div className="w-full lg:w-[48%]">
            <SelectDropDown
              item={"stationId"}
              options={
                stationData &&
                stationData.filter((station) => station?.status !== "inactive")
              }
              setIsLocationSelected={setStationId}
              require={true}
            />
          </div>
        </>
      )}

      <div className="w-full lg:w-[48%]">
        <SelectDropDownVehicle
          item={"Vehicle"}
          name={"vehicleTableId"}
          options={suggestedData}
          value={vehicleId}
          setValueChanger={setVehicleId}
          setSelectedChanger={setSlectedVehicle}
          require={true}
          disabled={isVehicleSelectDisabled}
        />
      </div>

      <DateRange
        {...{
          error,
          setBookingStartDate,
          setBookingEndDate,
          duration,
          setDuration,
          selectedPackage,
          setSelectedPackage,
        }}
        className="lg:w-[48%]"
      />

      <BookingPlan
        {...{ duration, setDuration, startDate: bookingStartDate }}
      />

      <ModalWrapper
        active={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        title="Create Customer"
        size="xl"
        position="responsive"
      >
        <CreateCustomerForm handleUserCreated={handleUserCreated} />
      </ModalWrapper>
    </>
  );
};

export default BookingStepOne;
