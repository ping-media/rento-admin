import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { postData } from "../Data/index";
import { fetchVehicleMasterById } from "../Data/Function";
import { handleAsyncError } from "../utils/Helper/handleAsyncError";
import { getAdjustmentError, hasCoupon } from "../utils/stationTransfer";

const BASE = "/station-transfer";

const useStationTransfer = ({ booking, onSuccess }) => {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.user);

  const [stationId, setStationId] = useState("");
  const [modelId, setModelId] = useState("");
  const [adjustment, setAdjustment] = useState("");
  const [fleet, setFleet] = useState({ loading: false, data: null, error: "" });
  const [quote, setQuote] = useState({ key: "", price: null, error: "" });
  const [saving, setSaving] = useState(false);

  const couponUsed = hasCoupon(booking.bookingPrice);
  const adjustmentError = getAdjustmentError(adjustment, couponUsed);

  const body = {
    booking_id: booking._id,
    stationId,
    newVehicleMasterId: modelId,
    adjustment: Number(adjustment || 0),
  };
  const quoteKey = modelId && !adjustmentError ? JSON.stringify(body) : "";

  const selectStation = (id) => {
    setStationId(id);
    setModelId("");
  };

  useEffect(() => {
    if (!stationId) {
      setFleet({ loading: false, data: null, error: "" });
      return;
    }
    let active = true;
    setFleet({ loading: true, data: null, error: "" });

    (async () => {
      const res = await postData(
        `${BASE}/vehicles`,
        { booking_id: booking._id, stationId },
        token,
      );
      if (!active) return;
      setFleet({
        loading: false,
        data: res?.success ? res.data : null,
        error: res?.success ? "" : res?.message || "Unable to load vehicles.",
      });
    })();

    return () => {
      active = false;
    };
  }, [stationId, booking._id, token]);

  // wait for typing to stop, then ask price
  useEffect(() => {
    if (!quoteKey) return;
    let active = true;

    const timer = setTimeout(async () => {
      const res = await postData(
        `${BASE}/preview`,
        JSON.parse(quoteKey),
        token,
      );
      if (!active) return;
      setQuote({
        key: quoteKey,
        price: res?.success ? res.data.price : null,
        error: res?.success ? "" : res?.message || "Unable to get price.",
      });
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [quoteKey, token]);

  const isFresh = Boolean(quoteKey) && quote.key === quoteKey;
  const price = isFresh ? quote.price : null;

  const confirm = async () => {
    if (!price || saving) return;
    setSaving(true);
    const res = await postData(`${BASE}/confirm`, body, token);
    setSaving(false);

    if (!res?.success)
      return handleAsyncError(dispatch, res?.message || "Transfer failed.");

    handleAsyncError(dispatch, "Booking transferred", "success");
    onSuccess();
    // reload booking, timeline and ride info
    fetchVehicleMasterById(
      dispatch,
      booking._id,
      token,
      "/getBookings",
      "/getTimelineData",
      "/getBookings",
    );
  };

  return {
    stationId,
    selectStation,
    modelId,
    setModelId,
    fleet,
    adjustment,
    setAdjustment,
    adjustmentError,
    couponUsed,
    price,
    priceError: isFresh ? quote.error : "",
    priceLoading: Boolean(quoteKey) && !isFresh,
    saving,
    confirm,
  };
};

export default useStationTransfer;
