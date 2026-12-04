import { toggleClearModals } from "../Redux/SideBarSlice/SideBarSlice";
import {
  getData,
  getFullData,
  handleAdminLogin,
  postData,
  postDataWithRetry,
} from ".";
import {
  handleDashboardData,
  handleLoadingDashboardData,
  handleNavigateLoad,
  resetDashboardData,
} from "../Redux/DashboardSlice/DashboardSlice";
import {
  // addCurrentUser,
  handleLoadingUserData,
  // handleSetToken,
  handleSetAuthenticated,
  handleSignIn,
  handleSignOut,
  SetLoggedInRole,
  updateCurrentUser,
} from "../Redux/UserSlice/UserSlice";
import {
  addTimeLineData,
  addUserRideInfo,
  fetchVehicleEnd,
  fetchVehicleMasterData,
  fetchVehicleStart,
} from "../Redux/VehicleSlice/VehicleSlice";
import { modifyUrl, removeAfterSecondSlash } from "../utils";
import { handleAsyncError } from "../utils/Helper/handleAsyncError";
import { endPointBasedOnURL, NO_NAVIGATE_PATHS } from "./commonData";
import { debounce } from "lodash";
import { store } from "../Redux/store.js";

// for login
const handleOtpLogin = async (event, dispatch, navigate, setLoading) => {
  event.preventDefault();

  setLoading(true);
  const response = new FormData(event.target);
  const result = Object.fromEntries(response.entries());

  try {
    if (result?.email != "" && result?.password != "") {
      // handling login
      dispatch(handleLoadingUserData());
      const response = await handleAdminLogin("/adminLogin", result);
      if (response?.status === 200) {
        // setting roles
        dispatch(
          SetLoggedInRole({
            loggedInRole: response?.data?.userType,
            userStation: response?.Station,
          }),
        );
        // decrypting the user data and setting data
        dispatch(handleNavigateLoad(true));
        // dispatch(handleSetToken({ token: response?.token }));
        dispatch(handleSetAuthenticated(true));

        dispatch(handleSignIn(response?.data));

        const userType = response?.data?.userType?.toLowerCase();
        navigate(userType === "manager" ? "/all-bookings" : "/dashboard");

        handleAsyncError(dispatch, "Login Successfully", "success");
      } else {
        handleAsyncError(
          dispatch,
          response?.message ?? "Login failed! try again",
        );
      }
    } else {
      handleAsyncError(dispatch, "Invalid Email & Password");
    }
  } catch (error) {
    handleAsyncError(dispatch, "Unable to login! try after sometime");
  } finally {
    setLoading(false);
    dispatch(handleNavigateLoad(false));
  }
};

// for fetching data & posting data
const fetchDashboardData = async (
  dispatch,
  token,
  roleBaseFilter,
  navigate,
  currentMonthAndYear,
  // dasboardDataCount
) => {
  try {
    dispatch(handleLoadingDashboardData());
    // if (dasboardDataCount === null) {
    const [dashboardResponse, paymentResponse] = await Promise.all([
      getData(
        `/getAllDataCount${roleBaseFilter}${roleBaseFilter ? "&" : "?"}month=${
          currentMonthAndYear?.split(" ")[0]
        }&year=${currentMonthAndYear?.split(" ")[1]}`,
        token,
      ),
      getData(
        `/getGraphData${roleBaseFilter}${
          roleBaseFilter ? "&" : "?"
        }monthYear=${currentMonthAndYear}`,
        token,
      ),
    ]);

    dispatch(
      handleDashboardData({
        dashboard: dashboardResponse?.data,
        payments: paymentResponse?.data,
      }),
    );
  } catch (error) {
    dispatch(resetDashboardData());
    handleAsyncError(dispatch, error?.message);
    navigate("*");
  }
};

const fetchVehicleMaster = async (dispatch, token, endpoint) => {
  try {
    dispatch(fetchVehicleStart());
    const response = await getData(endpoint, token);
    if (response?.status == 200) {
      // console.log(response);
      dispatch(fetchVehicleMasterData(response?.data));
    } else {
      dispatch(fetchVehicleEnd());
    }
  } catch (error) {
    dispatch(fetchVehicleEnd());
    handleAsyncError(dispatch, error?.message);
  }
};

const fetchVehicleMasterWithPagination = debounce(
  async (
    dispatch,
    token,
    endpoint,
    isSearchTermPresent,
    page,
    limit,
    searchBasedOnFilter = "",
    searchType,
    vehiclesFilter,
    filters,
    stationId,
  ) => {
    try {
      dispatch(fetchVehicleStart());

      //       const shouldResetPage =
      //         Boolean(isSearchTermPresent?.trim()) ||
      //         (searchBasedOnFilter?.trim() &&
      //           !["userType=customer", "userType=manager"].includes(
      //             searchBasedOnFilter,
      //           )) ||
      //         Boolean(
      //           vehiclesFilter &&
      //           (vehiclesFilter.vehicleName?.trim() ||
      //             vehiclesFilter.search?.trim() ||
      //             vehiclesFilter.stationId?.trim() ||
      //             vehiclesFilter.maintenanceType?.trim()),
      //         );

      //       const currentPage = shouldResetPage ? 1 : page;

      const currentPage = page;

      const encSearch = encodeURIComponent(isSearchTermPresent?.trim() || "");
      const encVehicleSearch = encodeURIComponent(
        vehiclesFilter?.search?.toLowerCase() || "",
      );
      const encVehicleName = encodeURIComponent(
        vehiclesFilter?.vehicleName?.toLowerCase() || "",
      );
      let dynamicEndpoint = `${endpoint}?page=${currentPage}&limit=${limit}`;

      if (filters && filters?.trim() !== "") {
        dynamicEndpoint = `${endpoint}?${filters}&page=${currentPage}&limit=${limit}`;

        if (stationId && stationId?.trim() !== "") {
          dynamicEndpoint += `&stationId=${stationId}`;
        }
      }

      // if station id is present
      if (stationId && stationId?.trim() !== "") {
        dynamicEndpoint += `&stationId=${stationId}`;

        if (filters && filters?.trim() !== "") {
          dynamicEndpoint += `&${filters}`;
        }
      }

      if (
        vehiclesFilter.vehicleName !== "" &&
        vehiclesFilter.search !== "" &&
        vehiclesFilter.stationId !== "" &&
        vehiclesFilter.maintenanceType !== ""
      ) {
        dynamicEndpoint = `${endpoint}?vehicleName=${encVehicleName}&search=${encVehicleSearch}&stationId=${vehiclesFilter?.stationId}&maintenanceType=${vehiclesFilter?.maintenanceType?.toLowerCase()}&page=${currentPage}&limit=${limit}`;
      } else if (
        vehiclesFilter.vehicleName !== "" ||
        vehiclesFilter.search !== "" ||
        vehiclesFilter.stationId !== ""
      ) {
        dynamicEndpoint = `${endpoint}?vehicleName=${encVehicleName}&search=${encVehicleSearch}&stationId=${vehiclesFilter?.stationId}&page=${currentPage}&limit=${limit}`;
      } else if (vehiclesFilter.maintenanceType !== "") {
        dynamicEndpoint = `${endpoint}?maintenanceType=${vehiclesFilter?.maintenanceType?.toLowerCase()}&page=${currentPage}&limit=${limit}`;
      } else if (isSearchTermPresent && isSearchTermPresent.trim() !== "") {
        if (searchType !== "all") {
          dynamicEndpoint = `${endpoint}?${searchType}=${encSearch}&page=${currentPage}&limit=${limit}`;
        } else if (searchBasedOnFilter === "") {
          dynamicEndpoint = `${endpoint}?search=${encSearch}&page=${currentPage}&limit=${limit}`;
        } else {
          dynamicEndpoint = `${endpoint}?search=${encSearch}&${searchBasedOnFilter}&page=${currentPage}&limit=${limit}`;
        }
      } else if (searchBasedOnFilter !== "") {
        if (filters && filters.trim() !== "") {
          dynamicEndpoint = `${endpoint}?${filters}&${searchBasedOnFilter}&page=${currentPage}&limit=${limit}`;
        } else {
          dynamicEndpoint = `${endpoint}?${searchBasedOnFilter}&page=${currentPage}&limit=${limit}`;
        }
      }

      const url = new URL(dynamicEndpoint, window.location.origin);

      const uniqueParams = new URLSearchParams();

      for (const [key, value] of url.searchParams.entries()) {
        if (!uniqueParams.has(key)) {
          uniqueParams.append(key, value);
        }
      }

      dynamicEndpoint = `${url.pathname}?${uniqueParams.toString()}`;

      const response = await getFullData(dynamicEndpoint, token);
      if (response?.status == 200) {
        dispatch(fetchVehicleMasterData(response?.data));
      }
    } catch (error) {
      dispatch(fetchVehicleEnd());
      handleAsyncError(dispatch, error?.message);
    } finally {
      dispatch(fetchVehicleEnd());
    }
  },
  300,
);

const fetchVehicleMasterById = debounce(
  async (
    dispatch,
    id,
    token,
    endpoint,
    secondEndpoint = "",
    thirdEndpoint = "",
  ) => {
    try {
      dispatch(fetchVehicleStart());

      const mainUrl = `${endpoint}${
        location.pathname !== "/profile" && endpoint.includes("?userId")
          ? ""
          : "?_id="
      }${id}`;

      const response = await getData(mainUrl, token);

      if (response?.status === 200) {
        const bookingId = response.data[0]?.bookingId;
        const userId = response.data[0]?.userId?._id;

        const extraCalls = [];
        if (secondEndpoint) {
          extraCalls.push(
            getData(`${secondEndpoint}?bookingId=${bookingId}`, token),
          );
        }
        if (thirdEndpoint) {
          extraCalls.push(getData(`${thirdEndpoint}?userId=${userId}`, token));
        }

        if (extraCalls?.length > 0) {
          const [secondData, thirdData] = await Promise.all(extraCalls);

          if (secondEndpoint && secondData?.data) {
            dispatch(addTimeLineData(secondData.data));
          }

          if (thirdEndpoint && thirdData?.data) {
            dispatch(addUserRideInfo(thirdData.data));
          }
        }
        dispatch(fetchVehicleMasterData(response.data));
      } else {
        dispatch(fetchVehicleMasterData([]));
      }
    } catch (error) {
      dispatch(fetchVehicleEnd());
      handleAsyncError(dispatch, error?.message);
    } finally {
      dispatch(fetchVehicleEnd());
    }
  },
  300,
);

const handleCreateAndUpdateVehicle = async (
  event,
  dispatch,
  setFormLoading,
  token,
  navigate,
  tempIds,
  removeTempIds,
  id,
) => {
  event.preventDefault();
  setFormLoading(true);
  const response = new FormData(event.target);
  let result = Object.fromEntries(response.entries());
  // if there is id that means it we are updating the data and if there is not id than creating new data
  if (id) {
    result = Object.assign(result, { _id: id });
  }

  if (tempIds && tempIds.length > 0) {
    result = Object.assign(result, { vehiclePlan: tempIds });
    dispatch(removeTempIds());
  }

  if (location?.pathname?.includes("/all-vehicles/")) {
    result = Object.assign(result, {
      condition: "new",
      vehicleBookingStatus: "available",
    });
  }

  // if someone bymistake pass brand in vehicleName too in that case remove the brand from vehicleName
  if (
    location?.pathname.includes("/vehicle-master/") &&
    result.vehicleName &&
    result.vehicleBrand
  ) {
    const vehicleName = result.vehicleName.toLowerCase();
    if (vehicleName.includes(result.vehicleBrand)) {
      result.vehicleName = vehicleName.replace(result.vehicleBrand, "");
    }
  }

  if (location?.pathname?.includes("/station-master/")) {
    const userIds = (result.userId || "").split(",").filter(Boolean);
    const fleetIds = (result.fleetIds || "").split(",").filter(Boolean);

    if (userIds.length === 0) {
      setFormLoading(false);
      return handleAsyncError(dispatch, "Please assign manager first!");
    }

    // same person cannot be both station manager and fleet
    if (userIds.some((uid) => fleetIds.includes(uid))) {
      setFormLoading(false);
      return handleAsyncError(
        dispatch,
        "You cannot assign the same user as both manager and fleet!",
      );
    }

    result.userId = userIds;
  }

  const endpoint = id
    ? `${
        endPointBasedOnURL[
          modifyUrl(location?.pathname) +
            `${
              modifyUrl(location.pathname) == "vehicle-master/" ||
              modifyUrl(location.pathname) == "location-master/"
                ? "update"
                : ""
            }`
        ]
      }?_id=${id}`
    : `${endPointBasedOnURL[modifyUrl(location?.pathname)]}`;

  try {
    const response = await postData(endpoint, result, token);
    if (response?.status !== 200) {
      handleAsyncError(dispatch, response?.message);
    } else {
      handleAsyncError(dispatch, response?.message, "success");

      const shouldSkipNavigate = NO_NAVIGATE_PATHS.some(
        (path) =>
          location?.pathname?.includes(path) &&
          !location?.pathname?.endsWith("/add-new"),
      );

      if (!shouldSkipNavigate) {
        navigate(removeAfterSecondSlash(location?.pathname));
      }
    }
  } catch (error) {
    handleAsyncError(dispatch, error?.message);
  }
  return setFormLoading(false);
};

const handleUpdateAdminProfile = async (
  event,
  dispatch,
  setFormLoading,
  id,
  userType,
  token,
  navigate,
) => {
  event.preventDefault();
  setFormLoading(true);
  const response = new FormData(event.target);
  let result = Object.fromEntries(response.entries());
  // if (id) {
  result = Object.assign(result, { userType: userType });
  // }
  // if (id) {
  //   result = Object.assign(result, { _id: id, userType: userType });
  // }

  // const endpoint = `/updateProfile?_id=${id}`;
  const endpoint = `/updateProfile`;

  try {
    const response = await postData(endpoint, result, token);
    if (response?.status != 200) {
      handleAsyncError(dispatch, response?.message);
    } else {
      dispatch(updateCurrentUser(result));
      dispatch(handleSignIn(response?.data));
      // if (response?.token) {
      //   dispatch(handleSetToken({ token: response?.token }));
      // }
      handleAsyncError(dispatch, response?.message, "success");
      navigate(removeAfterSecondSlash(location?.pathname));
    }
  } catch (error) {
    handleAsyncError(dispatch, error?.message);
  }
  return setFormLoading(false);
};

const fetchStationBasedOnLocation = async (
  vehicleMaster,
  isLocationSelected,
  setStationData,
  token,
  setLoading,
) => {
  try {
    setLoading && setLoading(true);
    let stationResponse;
    if (vehicleMaster && vehicleMaster?.length == 1) {
      stationResponse = await getData(
        `/getStationData?locationId=${isLocationSelected}`,
        token,
      );
    } else {
      stationResponse = await getData(
        `/getStationData?locationId=${isLocationSelected}`,
        token,
      );
    }
    if (stationResponse?.status === 200) {
      return setStationData(stationResponse?.data);
    }
  } catch (error) {
    return console.error(error?.message);
  } finally {
    setLoading && setLoading(false);
  }
};

const tenYearBeforeCurrentYear = () => {
  let modals = [];
  const currentYear = new Date().getFullYear();
  const tenYearsBefore = currentYear - 10;
  for (let i = currentYear; i > tenYearsBefore; i--) {
    modals.push(i);
  }
  return modals;
};

const fetchUserDataBasedOnQuery = async (endpoint, token) => {
  const userResponse = await getData(endpoint, token);
  if (userResponse) {
    return userResponse?.data;
  }
};

const handleGenerateInvoice = async (
  dispatch,
  id,
  token,
  setLoadingStates,
  bookingData,
  handleInvoiceCreated,
) => {
  if (!id && !bookingData)
    return handleAsyncError(dispatch, "failed to create Invoice! try again.");
  let currentBooking = bookingData;
  if (!currentBooking)
    return handleAsyncError(dispatch, "failed to create Invoice! try again");
  const updatedBooking = {
    ...currentBooking,
    bookingPrice: {
      ...currentBooking.bookingPrice,
      isInvoiceCreated: true,
    },
  };
  setLoadingStates((prevState) => ({
    ...prevState,
    [id]: true,
  }));
  try {
    const response = await postData(
      "/createInvoice",
      { currentBookingId: id },
      token,
    );
    if (response?.status === 200) {
      dispatch(handleInvoiceCreated(updatedBooking));
      handleAsyncError(dispatch, response?.message, "success");
    } else {
      handleAsyncError(dispatch, response?.message);
    }
  } catch (error) {
    console.log(error);
  } finally {
    setLoadingStates((prevState) => ({
      ...prevState,
      [id]: false,
    }));
  }
};

const validateUser = debounce(
  async (
    token,
    handleLogoutUser,
    dispatch,
    setPreLoaderLoading,
    retries = 3,
    navigate,
  ) => {
    try {
      // if (!token) return;
      if (!store.getState().user.isAuthenticated) return;
      setPreLoaderLoading && dispatch(setPreLoaderLoading(true));
      const state = store.getState();
      const loggedInRole = state?.user?.loggedInRole;

      for (let attempt = 1; attempt <= retries; attempt++) {
        try {
          // const response = await postData(
          //   `/validedToken`,
          //   { token: token, dataFlag: false },
          //   token,
          // );
          const response = await postData(`/validedToken`, { dataFlag: false });
          const isUserValid = response?.isUserValid;

          if (isUserValid === true) {
            if (location.pathname === "/" && typeof navigate === "function") {
              navigate(
                loggedInRole === "manager" ? "/all-bookings" : "/dashboard",
              );
            }
            return;
          } else {
            handleLogoutUser(dispatch);
            handleAsyncError(
              dispatch,
              response?.message ?? "session expired! login again.",
            );
            return;
          }
        } catch (error) {
          if (error?.response?.status === 401) {
            handleLogoutUser(dispatch);
            handleAsyncError(dispatch, "Session expired, please log in again.");
            return;
          }
          if (attempt === retries) {
            console.error(`Validation failed after ${retries} attempts`, error);
            handleLogoutUser(dispatch);
          } else {
            console.warn(`Retrying validation... Attempt ${attempt}`);
          }
        }
      }
    } finally {
      setPreLoaderLoading && dispatch(setPreLoaderLoading(false));
    }
  },
  100,
);

const handleLogoutUser = (dispatch) => {
  postData("/admin/logout", {}); // clears the httpOnly cookie, no await needed
  dispatch(handleSignOut());
  dispatch(toggleClearModals());
};

const handleDeleteAndEditAllData = async ({
  data,
  operation,
  handleAsyncError,
  changeTempLoadingTrue,
  changeTempLoadingFalse,
  dispatch,
  removeTempIds,
  restvehicleMaster,
  token,
  handleIsHeaderChecked,
  handleCloseModal,
}) => {
  dispatch(changeTempLoadingTrue(operation));
  try {
    const response = await postData("/updateMultipleVehicles", data, token);
    if (response?.status == 200) {
      dispatch(removeTempIds());
      restvehicleMaster && dispatch(restvehicleMaster());
      handleIsHeaderChecked && dispatch(handleIsHeaderChecked(false));
      handleAsyncError(dispatch, response?.message, "success");
      handleCloseModal && handleCloseModal();
      return;
    } else {
      return handleAsyncError(dispatch, response?.message);
    }
  } catch (error) {
    return handleAsyncError(dispatch, "something went wrong! try again.");
  } finally {
    dispatch(changeTempLoadingFalse());
  }
};

const cancelBookingById = async (
  id,
  data,
  token,
  endpoint = "/createBooking",
) => {
  try {
    const response = await postData(
      endpoint === "/createBooking" ? `/createBooking?_id=${id}` : endpoint,
      data,
      token,
    );
    if (response?.status !== 200) {
      return response?.message;
    }
    return true;
  } catch (error) {
    return error?.message;
  }
};

const updateTimeLine = async (data, token) => {
  const { _id, bookingPrice } = data;
  // checking whether user applied Discount or not
  const subAmount =
    bookingPrice?.discountTotalPrice && bookingPrice?.discountTotalPrice > 0
      ? bookingPrice?.discountTotalPrice
      : bookingPrice?.totalPrice;
  // checking whether user is paying full payment or half
  const finalAmount =
    bookingPrice?.userPaid && bookingPrice?.userPaid > 0
      ? bookingPrice?.userPaid
      : subAmount;
  // setting paymentStatus
  const paymentStatus =
    bookingPrice?.userPaid && bookingPrice?.userPaid > 0
      ? "partiallyPay"
      : "paid";

  // updating the timeline for booking
  const timeLineData = {
    currentBooking_id: _id,
    timeLine: [
      {
        title: "Payment Link Created",
        date: Date.now(),
        PaymentLink: `${
          import.meta.env.VITE_FRONTEND_URL
        }/payment?id=${_id}&paymentStatus=${paymentStatus}&finalAmount=${finalAmount}`,
        paymentAmount: finalAmount,
      },
    ],
  };
  await postData("/createTimeline", timeLineData, token);
  return timeLineData;
};

const updateTimeLineForPayment = async (
  data,
  token,
  title,
  isvehicleNumbers = "",
) => {
  const { _id, extendAmount, bookingPrice } = data;

  const finalAmount =
    (extendAmount && extendAmount?.amount) ||
    (bookingPrice?.diffAmount &&
      Number(
        bookingPrice?.diffAmount[bookingPrice?.diffAmount?.length - 1]?.amount,
      ));
  const refundAmount =
    bookingPrice?.diffAmount?.length > 0
      ? bookingPrice?.diffAmount[bookingPrice?.diffAmount?.length - 1]
          ?.refundAmount
      : 0;

  const paymentId =
    (isvehicleNumbers === "" && extendAmount?.id) ||
    (isvehicleNumbers !== "" &&
      bookingPrice?.diffAmount[bookingPrice?.diffAmount?.length - 1]?.id) ||
    0;

  // updating the timeline for booking
  const timeLineData = {
    currentBooking_id: _id,
    timeLine: [
      {
        title: title,
        date: Date.now(),
        paymentAmount: finalAmount,
        changeToVehicle: isvehicleNumbers || "",
        refundAmount: refundAmount > 0 ? refundAmount : 0,
        id: paymentId,
      },
    ],
  };
  await postData("/createTimeline", timeLineData, token);
  return timeLineData;
};

const CreatePaymentLinkAndTimeline = async (data, token, title) => {
  const { _id, bookingPrice, paymentMethod } = data;

  const finalAmount =
    bookingPrice?.discountTotalPrice > 0
      ? bookingPrice?.discountTotalPrice
      : bookingPrice?.userPaid > 0
        ? bookingPrice?.userPaid
        : bookingPrice?.totalPrice;
  const baseUrl = import.meta.env.VITE_FRONTEND_URL;
  // encoding the data before creating a link
  const payload = {
    id: _id,
    finalAmount: finalAmount,
    paymentStatus: bookingPrice?.userPaid > 0 ? "partiallyPay" : "done",
    paymentMethod: paymentMethod,
  };

  // requesting jwt token here from backend
  const encodePayload = await postDataWithRetry(
    "/GeneratePaymentToken",
    { payload: payload },
    token,
  );

  const paymentLink =
    finalAmount > 0 ? `${baseUrl}/payment/${encodePayload?.token}` : "";

  // updating the timeline for booking
  const timeLineData = {
    currentBooking_id: _id,
    timeLine: [
      {
        title: title,
        date: Date.now(),
        PaymentLink: paymentLink,
        paymentAmount: finalAmount,
      },
    ],
  };
  await postData("/createTimeline", timeLineData, token);
  return timeLineData;
};

export {
  handleOtpLogin,
  fetchDashboardData,
  fetchVehicleMaster,
  fetchVehicleMasterById,
  handleCreateAndUpdateVehicle,
  fetchStationBasedOnLocation,
  tenYearBeforeCurrentYear,
  handleUpdateAdminProfile,
  fetchUserDataBasedOnQuery,
  handleGenerateInvoice,
  fetchVehicleMasterWithPagination,
  validateUser,
  handleLogoutUser,
  handleDeleteAndEditAllData,
  cancelBookingById,
  updateTimeLine,
  updateTimeLineForPayment,
  CreatePaymentLinkAndTimeline,
};
