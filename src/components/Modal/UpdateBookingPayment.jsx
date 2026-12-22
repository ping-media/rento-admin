import Spinner from "../../components/Spinner/Spinner";
import { useDispatch, useSelector } from "react-redux";
import { togglePaymentUpdateModal } from "../../Redux/SideBarSlice/SideBarSlice";
import { useEffect, useState } from "react";
import { handleAsyncError } from "../../utils/Helper/handleAsyncError";
import { cancelBookingById } from "../../Data/Function";
import { postData } from "../../Data/index";
import {
  handleUpdateDateForPayment,
  updateTimeLineData,
} from "../../Redux/VehicleSlice/VehicleSlice";
import SelectDropDown from "../../components/InputAndDropdown/SelectDropDown";
import TextArea from "../../components/InputAndDropdown/TextArea";

const UpdateBookingPayment = ({ id }) => {
  const { isPaymentUpdateModalActive } = useSelector((state) => state.sideBar);
  const { vehicleMaster } = useSelector((state) => state.vehicles);
  const { currentUser } = useSelector((state) => state.user);
  // const { token } = useSelector((state) => state.user);
  const [formLoading, setFormLoading] = useState(false);
  const [paymentMode, setPaymentMode] = useState("");
  const [paymentRecord, setPaymentRecord] = useState([]);
  const [paymentFor, setPaymentFor] = useState("");
  const [paymentRecordId, setPaymentRecordId] = useState(0);
  const dispatch = useDispatch();

  // for getting id for payment record
  const getPaymentAmount = (paymentForInput) => {
    if (paymentForInput === "extendVehicle") {
      if (
        vehicleMaster[0]?.bookingPrice?.extendAmount &&
        vehicleMaster[0]?.bookingPrice?.extendAmount?.length > 0
      ) {
        const paymentRecord = [];
        vehicleMaster[0]?.bookingPrice?.extendAmount?.map((item) => {
          paymentRecord.push({
            ...item,
            id: item?.id,
            title: item?.title,
            BookingStartDateAndTime: item?.BookingStartDateAndTime,
            bookingEndDateAndTime: item?.bookingEndDateAndTime,
            extendDuration: item?.extendDuration,
            addOnAmount: item?.addOnAmount,
            amount: item?.amount,
            status: item?.status || "unpaid",
          });
        });
        setPaymentRecord(paymentRecord);
      } else {
        handleAsyncError(dispatch, "No extend vehicle records found!");
      }
    } else if (paymentForInput === "vehicleChange") {
      if (
        vehicleMaster[0]?.bookingPrice?.diffAmount &&
        vehicleMaster[0]?.bookingPrice?.diffAmount?.length > 0
      ) {
        const paymentRecord = [];
        vehicleMaster[0]?.bookingPrice?.diffAmount?.map((item) => {
          paymentRecord.push({
            ...item,
            id: item?.id,
            title: item?.title,
            amount: item?.amount,
            status: item?.status || "unpaid",
          });
        });
        setPaymentRecord(paymentRecord);
      } else {
        handleAsyncError(dispatch, "No change vehicle records found!");
      }
    }
  };

  // for setting payment records dropdown
  useEffect(() => {
    if (paymentFor === "") return;
    // reset before change to next value
    setPaymentRecord([]);
    getPaymentAmount(paymentFor);
  }, [paymentFor]);

  // for updating the payment for specific booking
  const handlUpdateBookingPaymentRecord = async (event) => {
    event.preventDefault();
    const response = new FormData(event.target);
    const result = Object.fromEntries(response.entries());

    setFormLoading(true);
    try {
      if (paymentFor === "" && paymentRecordId === 0 && paymentMode === "")
        return handleAsyncError(dispatch, "All fields required!");

      // through this we can dynamically change the data in extendAmount or in diffAmount
      const For =
        paymentFor === "extendVehicle" ? "extendAmount" : "diffAmount";
      let updateData = paymentRecord.find(
        (item) => item.id === Number(paymentRecordId),
      );

      if (updateData) {
        updateData.status = "paid";
        if (!updateData.hasOwnProperty("paymentMethod")) {
          updateData.paymentMethod = paymentMode;
        } else {
          updateData.paymentMethod = paymentMode;
        }
      }
      // creating data for updating the database
      let data = {
        bookingPrice: {
          ...vehicleMaster[0].bookingPrice,
          [For]: vehicleMaster[0]?.bookingPrice?.[For]?.map((item) =>
            item.id === updateData.id ? updateData : item,
          ) || [updateData],
        },
        _id: id,
      };

      // if (result?.note !== "") {
      //   data = {
      //     ...data,
      //     Note: {
      //       key: `${currentUser?.firstName} (${currentUser?.userType})`,
      //       value: result?.note,
      //       noteType: "general",
      //       createdAt: Date.now(),
      //     },
      //   };
      // }

      let finalData = data;
      let endpoint = "/createBooking";
      let paidFor = paymentFor === "extendVehicle" ? "extension" : "change";

      // changing the payload when updating the payment for extend
      if (paymentFor === "extendVehicle") {
        // const { Note, bookingPrice, _id, ...rest } = data;
        const { bookingPrice, _id } = data;
        const newData = bookingPrice?.extendAmount?.find(
          (e) => e.id === paymentRecordId,
        );
        finalData = {
          // ...(Note ? { Note } : {}),
          data: newData,
          extendId: paymentRecordId,
          _id,
        };

        endpoint = "/confirm-extend-booking";
      }
      // return console.log(finalData);

      // const isUpdate = await cancelBookingById(id, finalData, token, endpoint);
      const isUpdate = await cancelBookingById(id, finalData, null, endpoint);
      if (isUpdate === true) {
        handleAsyncError(
          dispatch,
          "Payment record save successfully",
          "success",
        );
        // updating the timeline for booking
        const note = result?.note?.trim();
        const timeLineData = {
          currentBooking_id: id,
          timeLine: [
            {
              title: `${paidFor} Payment Updated`,
              date: Date.now(),
              paymentAmount: updateData?.amount,
              paymentMode: result?.PaymentMode || "",
              ...(note && { paymentNote: note }),
              createdBy: {
                id: currentUser?._id,
                firstName: currentUser?.firstName,
              },
            },
          ],
        };
        // postData("/createTimeline", timeLineData, token);
        postData("/createTimeline", timeLineData);
        handleCloseModal();
        // for updating timeline redux data
        dispatch(updateTimeLineData(timeLineData));
        // const { _id, Note, ...dataForRedux } = data;
        const { _id, ...dataForRedux } = data;
        return dispatch(handleUpdateDateForPayment(dataForRedux));
      }
      if (isUpdate !== true)
        return handleAsyncError(
          dispatch,
          "unable to update the booking payment! try again",
        );
    } catch (error) {
      return handleAsyncError(dispatch, error?.message);
    } finally {
      setFormLoading(false);
    }
  };

  // after closing the modal clear all the state to default
  const handleCloseModal = () => {
    // reseting to default values
    setPaymentMode("");
    setPaymentRecord([]);
    setPaymentFor("");
    setPaymentRecordId(0);
    dispatch(togglePaymentUpdateModal());
  };

  return (
    <div
      className={`fixed ${
        !isPaymentUpdateModalActive ? "hidden" : ""
      } z-40 inset-0 bg-gray-900 bg-opacity-60 overflow-y-auto h-full w-full px-4`}
    >
      <div className="relative top-10 mx-auto shadow-xl rounded-md bg-white max-w-md">
        <div className="flex justify-between border-b p-2">
          <h2 className="text-theme font-semibold text-lg uppercase">
            Update Payment Record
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
          <form onSubmit={handlUpdateBookingPaymentRecord}>
            <div className="text-left mb-2">
              <SelectDropDown
                item={"Payment Record"}
                options={["extendVehicle", "vehicleChange"]}
                setIsLocationSelected={setPaymentFor}
                require={true}
                isSearchEnable={false}
              />
            </div>
            {/* {paymentFor !== "CashPayment" && ( */}
            <div className="text-left mb-2">
              <SelectDropDown
                item={"Payment Record Id"}
                options={paymentRecord?.filter(
                  (record) => record?.status !== "paid",
                )}
                setIsLocationSelected={setPaymentRecordId}
                isSearchEnable={false}
                require={true}
              />
            </div>
            <div className="text-left mb-2">
              <TextArea item="note" name="note" />
            </div>
            {/* )} */}
            <div className="text-left mb-2">
              <SelectDropDown
                item={"PaymentMode"}
                value="cash"
                options={["cash"]}
                setIsLocationSelected={setPaymentMode}
                isSearchEnable={false}
                require={true}
              />
            </div>
            <button
              type="submit"
              className="bg-theme px-4 py-2 text-gray-100 inline-flex gap-2 rounded-md hover:bg-theme-dark transition duration-300 ease-in-out shadow-lg hover:shadow-none disabled:bg-gray-400 w-full items-center justify-center"
              disabled={formLoading}
            >
              {!formLoading ? (
                "Update Payment"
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

export default UpdateBookingPayment;
