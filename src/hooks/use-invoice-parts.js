import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getData, postData } from "../Data/index";
import { handleAsyncError } from "../utils/Helper/handleAsyncError";

const useInvoiceParts = (bookingId) => {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.user);
  const [state, setState] = useState({ parts: [], loading: true, error: "" });
  const [creatingKey, setCreatingKey] = useState("");

  const load = useCallback(async () => {
    const res = await getData(`/invoice-parts?bookingId=${bookingId}`, token);
    setState({
      parts: res?.status === 200 ? res.data : [],
      loading: false,
      error:
        res?.status === 200 ? "" : res?.message || "Unable to load invoices.",
    });
  }, [bookingId, token]);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (part) => {
    setCreatingKey(part.key);
    const res = await postData(
      "/createInvoice",
      {
        currentBookingId: bookingId,
        partType: part.partType,
        extensionId: part.extensionId,
      },
      token,
    );
    setCreatingKey("");

    if (res?.status !== 200)
      return handleAsyncError(
        dispatch,
        res?.message || "Unable to create invoice.",
      );

    handleAsyncError(dispatch, res.message, "success");
    load();
  };

  return { ...state, creatingKey, create };
};

export default useInvoiceParts;
