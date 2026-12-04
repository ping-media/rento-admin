import { useState } from "react";
import { useDispatch } from "react-redux";
import { toggleFilterSideBar } from "../Redux/SideBarSlice/SideBarSlice";
import { handleAsyncError } from "../utils/Helper/handleAsyncError";
import { formatDateToISO } from "../utils/index";
import useListParams from "./use-list-params";

const useSidebarFilter = () => {
  const [loading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [stationName, setStationName] = useState("");
  const { vehiclesFilter, filterName, setSidebarFilter, setVehiclesFilter } =
    useListParams();
  const dispatch = useDispatch();

  const todaysDate = formatDateToISO(new Date())
    .replace(".000Z", "Z")
    .split("T")[0];

  const tomorrowDate = formatDateToISO(new Date(Date.now() + 86400000))
    .replace(".000Z", "Z")
    .split("T")[0];

  //booking status  list
  const filterMenuList = [
    { title: "All Bookings", searchTag: "", divider: false },
    {
      title: "Pending Pickups",
      searchTag:
        "rideStatus=pending&sortBy=BookingStartDateAndTime&sortOrder=asc",
      divider: false,
    },
    {
      title: "Pending Drops",
      searchTag:
        "rideStatus=ongoing&sortBy=BookingEndDateAndTime&sortOrder=asc",
      divider: false,
    },
    {
      title: "Today's Pending Pickups",
      searchTag: `search=${todaysDate}&rideStatus=pending&dateCheck=pickup`,
      divider: false,
    },
    {
      title: "Today's Drops",
      searchTag: `search=${todaysDate}&rideStatus=ongoing&dateCheck=dropoff`,
      divider: false,
    },
    {
      title: "Completed Ride",
      searchTag: "rideStatus=completed",
      divider: false,
    },
    {
      title: "cancelled Ride",
      searchTag: "rideStatus=canceled&includeCanceled=true",
      divider: false,
    },
    {
      title: "Tomorrow's Pending Pickups",
      searchTag: `search=${tomorrowDate}&rideStatus=pending&dateCheck=pickup`,
      divider: false,
    },
    {
      title: "Tomorrow's Drops",
      searchTag: `search=${tomorrowDate}&rideStatus=ongoing`,
      divider: false,
    },
    { title: "Extended", searchTag: "bookingStatus=extended", divider: true },
    {
      title: "Today's Cash Bookings",
      searchTag: `search=${todaysDate}&isCash=true&dateCheck=pickup`,
      divider: false,
    },
    {
      title: "All Cash Bookings",
      searchTag: "isCash=true",
      divider: false,
    },
    {
      title: "Failed (Payment)",
      searchTag: "paymentStatus=failed",
      divider: false,
    },
    {
      title: "Refunded (Payment)",
      searchTag: "paymentStatus=refunded",
      divider: false,
    },
    {
      title: "Full Paid (Payment)",
      searchTag: "paymentStatus=paid",
      divider: false,
    },
    {
      title: "Partially Paid (Payment)",
      searchTag: "paymentStatus=partiallyPay",
      divider: false,
    },
  ];

  //user status  list
  const filterUserMenuList = [
    { title: "All", searchTag: "" },
    { title: "kyc Approved (Verified)", searchTag: "kycApproved=yes" },
    { title: "kyc Approved (Not Verified)", searchTag: "kycApproved=no" },
    { title: "Email Verified (Verified)", searchTag: "isEmailVerified=yes" },
    { title: "Email Verified (Not Verified)", searchTag: "isEmailVerified=no" },
    {
      title: "Contact Verified (Verified)",
      searchTag: "isContactVerified=yes",
    },
    {
      title: "Contact Verified (Not Verified)",
      searchTag: "isContactVerified=no",
    },
    { title: "Status (Active)", searchTag: "status=active" },
    { title: "Status (In-Active)", searchTag: "status=inactive" },
  ];

  //   search data based on flags
  const searchDataBasedOnFilters = (searchTerm, title, isMobile = false) => {
    setSidebarFilter(searchTerm, title || "");
    if (!isMobile) {
      dispatch(toggleFilterSideBar());
    }
  };

  //   search data based on station Name and vehicle Name
  const handleApplyFilters = (event) => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const result = Object.fromEntries(formData.entries());

    if (!result.search && !result.stationId) {
      handleAsyncError(dispatch, "Atleast add one field in order filter data.");
      return;
    }

    if (
      result.search === vehiclesFilter.search &&
      result.stationId === vehiclesFilter.stationId
    )
      return;

    setVehiclesFilter({
      ...vehiclesFilter,
      search: result.search || "",
      stationId: result.stationId || "",
    });
    dispatch(toggleFilterSideBar());
  };

  return {
    filterMenuList,
    filterUserMenuList,
    searchDataBasedOnFilters,
    handleApplyFilters,
    loading,
    formLoading,
    activeFilterName: filterName,
    stationName,
    setStationName,
  };
};

export default useSidebarFilter;
