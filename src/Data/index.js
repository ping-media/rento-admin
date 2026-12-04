import axios from "axios";
axios.defaults.withCredentials = true; // browser stores and sends the auth cookie

let unauthorizedHandler = null;
let sessionExpiredHandled = false;

export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
  sessionExpiredHandled = false;
};

const SESSION_EXPIRED_MESSAGE = "Session expired, please log in again.";

const isAuthError = (error) => error?.response?.status === 401;

const handleUnauthorized = () => {
  if (sessionExpiredHandled) return; // parallel requests fire this only once
  sessionExpiredHandled = true;
  unauthorizedHandler?.();
};

const getData = async (url, token, retries = 5, delay = 500) => {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
    headers["token"] = `${token}`;
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_BASED_URL}${url}`,
        {
          headers,
        },
      );

      if (response.status === 200) {
        return response?.data;
      } else {
        throw new Error(response?.message || "Unexpected response");
      }
    } catch (error) {
      if (isAuthError(error)) {
        handleUnauthorized();
        error.message = SESSION_EXPIRED_MESSAGE;
        throw error;
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        console.error("All retry attempts failed.");
        throw error;
      }
      // if (attempt < retries) {
      //   await new Promise((resolve) => setTimeout(resolve, delay));
      // } else {
      //   console.error("All retry attempts failed.");
      //   const navigate = useNavigate();
      //   navigate("*");
      //   throw error;
      // }
    }
  }
};

const getFullData = async (url, token, retries = 5, delay = 500) => {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  // if (!token) {
  //   return "Error fetching Data. No token provided.";
  // }

  // headers["Authorization"] = `Bearer ${token}`;
  // headers["token"] = `${token}`;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_BASED_URL}${url}`,
        {
          headers,
        },
      );

      if (response.status === 200) {
        return response;
      } else {
        throw new Error(response?.message || "Unexpected response");
      }
    } catch (error) {
      if (isAuthError(error)) {
        handleUnauthorized();
        return `Error fetching Data: ${SESSION_EXPIRED_MESSAGE}`;
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        console.error("All retry attempts failed.");
        return `Error fetching Data: ${error.message}`;
      }
      // if (attempt < retries) {
      //   // console.warn(`Attempt ${attempt} failed. Retrying in ${delay}ms...`);
      //   await new Promise((resolve) => setTimeout(resolve, delay));
      // } else {
      //   console.error("All retry attempts failed.");
      //   const navigate = useNavigate(); // React Router navigation
      //   navigate("*");
      //   return `Error fetching Data: ${error.message}`;
      // }
    }
  }
};

const postData = async (url, data, token, requestType = "post") => {
  try {
    let headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    if (data?.isImage || data?.image || data?.images) {
      headers = {
        "Content-Type": "multipart/form-data",
      };
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
      headers["token"] = `${token}`;
    }

    let response;
    if (
      (data?._id &&
        !url?.includes("updateProfile") &&
        url?.includes("update")) ||
      requestType === "put"
    ) {
      response = await axios.put(
        `${import.meta.env.VITE_BASED_URL}${url}`,
        data,
        {
          headers,
        },
      );
    } else {
      response = await axios.post(
        `${import.meta.env.VITE_BASED_URL}${url}`,
        data,
        {
          headers,
        },
      );
    }
    return response?.data;
  } catch (error) {
    // expired token on the app-load validation call
    if (url === "/validedToken" && error?.response?.status === 401) {
      handleUnauthorized();
      return { isUserValid: false, message: SESSION_EXPIRED_MESSAGE };
    }
    return `Error :${error?.message}`;
  }
};

const postDataWithRetry = async (
  url,
  data,
  token,
  requestType = "post",
  retries = 3,
) => {
  let attempt = 0;

  while (attempt < retries) {
    try {
      let headers = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };

      if (data?.isImage || data?.image || data?.images) {
        headers = {
          "Content-Type": "multipart/form-data",
        };
      }

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
        headers["token"] = `${token}`;
      }

      let response;
      if ((data?._id && url?.includes("update")) || requestType === "put") {
        response = await axios.put(
          `${import.meta.env.VITE_BASED_URL}${url}`,
          data,
          { headers },
        );
      } else {
        response = await axios.post(
          `${import.meta.env.VITE_BASED_URL}${url}`,
          data,
          { headers },
        );
      }

      return response?.data; // Return response if successful
    } catch (error) {
      attempt++;
      if (attempt >= retries) {
        return `Error: ${error?.message}`;
      }
    }
  }
};

const postMultipleData = async (url, data, token) => {
  try {
    let headers = {
      "Content-Type": "multipart/form-data",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
      headers["token"] = `${token}`;
    }

    let response = await axios.post(
      `${import.meta.env.VITE_BASED_URL}${url}`,
      data,
      {
        headers,
      },
    );

    return response?.data;
  } catch (error) {
    return error?.response?.data || `Error :${error?.message}`;
  }
};

const patchData = async (url, data, token) => {
  try {
    const headers = token
      ? { Authorization: `Bearer ${token}`, token: `${token}` }
      : {};
    const response = await axios.patch(
      `${import.meta.env.VITE_BASED_URL}${url}`,
      data,
      { headers },
    );
    return response?.data;
  } catch (error) {
    return error?.response?.data || { success: false, message: error?.message };
  }
};

const deleteData = async (url, token) => {
  try {
    const headers = token
      ? { Authorization: `Bearer ${token}`, token: `${token}` }
      : {};
    const response = await axios.delete(
      `${import.meta.env.VITE_BASED_URL}${url}`,
      { headers },
    );
    return response?.data;
  } catch (error) {
    return error?.response?.data || `Error :${error?.message}`;
  }
};

const deleteDataById = async (url, data) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_BASED_URL}${url}`,
      data,
    );
    return response?.data;
  } catch (error) {
    return `Error :${error?.message}`;
  }
};

//for authentication
const handleAdminLogin = async (url, data) => {
  try {
    if (!data) return "email & password should not be empty";
    const response = await axios.post(
      `${import.meta.env.VITE_BASED_URL}${url}`,
      data,
    );
    if (response?.status == 200) {
      return response?.data;
    } else {
      return response?.message;
    }
  } catch (error) {
    return error?.message;
  }
};

// for creating order id
const createOrderId = async (data) => {
  if (!data) return "unable to process payment.";
  const payableAmount =
    data?.bookingPrice?.userPaid ||
    data?.bookingPrice?.discountTotalPrice ||
    data?.bookingPrice?.totalPrice ||
    100;

  const amount = payableAmount;
  const options = { amount: amount, booking_id: data?.bookingId || "000000" };

  try {
    const response = await axios.post(
      `${import.meta.env.VITE_BASED_URL}/createOrderId`,
      options,
    );

    return response?.data;
  } catch (error) {
    console.error(
      "Error creating Razorpay order:",
      error.response ? error.response.data : error.message,
    );
  }
};

const handleSendOtp = async (
  endpoint,
  data,
  token,
  dispatch,
  handleAsyncError,
  setLoading,
) => {
  try {
    setLoading(true);
    const response = await postData(endpoint, data, token);
    if (response?.status === 200) {
      return handleAsyncError(dispatch, response?.message, "success");
    } else {
      return handleAsyncError(dispatch, response?.message);
    }
  } catch (error) {
    return handleAsyncError(dispatch, error?.message);
  } finally {
    setLoading(false);
  }
};

export {
  getData,
  getFullData,
  postData,
  postDataWithRetry,
  postMultipleData,
  handleAdminLogin,
  deleteData,
  deleteDataById,
  createOrderId,
  handleSendOtp,
  patchData,
};
