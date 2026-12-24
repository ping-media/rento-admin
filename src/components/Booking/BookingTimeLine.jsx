import React, { lazy, Suspense, useMemo, useState } from "react";
import PreLoader from "../../components/Skeleton/PreLoader";
import { useSelector } from "react-redux";
import CopyButton from "../../components/Buttons/CopyButton";
import {
  formatFullDateAndTime,
  formatPrice,
  millisecToReadableFormat,
} from "../../utils/index";
import TimelineCard from "./_components/timeline/TimelineCard";
import {
  formatDateTime,
  getPaymentStatus,
  buildTimelineEntries,
  getCancelNote,
  isChangePaymentUpdated,
  getPaymentNote,
} from "./_components/timeline/timelineUtils";
import BookingTimelineSkeleton from "./_components/timeline/BookingTimelineSkeleton";
import {
  NoteAction,
  NoteTooltip,
  TitleWithPerformer,
  ServiceDetails,
} from "./_components/timeline/TimelineParts";
import {
  ExtensionPayment,
  ExtensionDetails,
} from "./_components/timeline/ExtensionCards";
import AmountRow from "./_components/timeline/AmountRow";
import CancelNote from "./_components/timeline/CancelNote";
import TransferDetails from "./_components/timeline/TransferDetails";
import VehicleChangeDetails from "./_components/timeline/VehicleChangeDetails";
import { isHiddenEvent } from "./_components/timeline/timelineConfig";
const BookingTimelineNoteModal = lazy(
  () => import("../../components/Modal/BookingTimelineNoteModal"),
);
import PaymentReceivedDetails from "./_components/timeline/PaymentReceivedDetails";

const getDisplayTitle = (title) => {
  if (title === "Booking Extended by User") return "Extension by User";
  if (title === "Booking Extended by Admin") return "Extension by Admin";
  if (title === "Booking Extended by Manager") return "Extension by Manager";
  return title;
};

const BookingTimeLine = () => {
  const { timeLineData, vehicleMaster } = useSelector(
    (state) => state.vehicles,
  );
  const [loading] = useState(false);
  // modal state
  const [open, setOpen] = useState(false);
  const [timelineIndex, setTimelineIndex] = useState(null);

  const entries = useMemo(
    () =>
      buildTimelineEntries(
        timeLineData?.timeLine,
        vehicleMaster?.[0]?.bookingPrice?.extendAmount,
      ),
    [timeLineData?.timeLine, vehicleMaster],
  );

  const handleOpenNote = (index) => {
    if (typeof index !== "number") return;

    setOpen(true);
    setTimelineIndex(index);
  };

  const handleCloseNote = () => {
    setOpen(false);
    setTimelineIndex(null);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-4">
        <BookingTimelineSkeleton />
      </div>
    );
  }

  if (timeLineData?.length === 0) {
    return (
      <div className="container mx-auto py-4">
        <p className="italic text-md text-center my-2 text-gray-400">
          No TimeLine Found.
        </p>
      </div>
    );
  }

  const timelineItems = timeLineData?.timeLine ?? [];
  const lastItem = timelineItems[timelineItems.length - 1];
  const isTimelineClosed = ["Completed", "Ended", "Cancelled"].some((status) =>
    lastItem?.title?.includes(status),
  );

  return (
    <>
      <Suspense fallback={<PreLoader />}>
        <BookingTimelineNoteModal
          open={open}
          setOpen={handleCloseNote}
          _id={timeLineData?._id ?? ""}
          index={timelineIndex}
        />
      </Suspense>

      <div className="container ml-0 mr-auto py-4">
        <div className="relative wrap overflow-hidden">
          {!loading &&
            timeLineData != null &&
            entries.map(
              ({ key, item, index, variant, extension }, entryIndex) => {
                if (isHiddenEvent(item?.title)) return null;

                const isFirst = entryIndex === 0;
                const isLast = entryIndex === entries.length - 1;
                const hasPadding = !isLast || !isTimelineClosed;
                const dotCenter = hasPadding ? "calc(50% - 10px)" : "50%";
                const lineStyle = {
                  top: isFirst ? dotCenter : 0,
                  bottom: isLast && !hasPadding ? "50%" : 0,
                };

                return (
                  <div
                    className={`relative ${hasPadding ? "pb-5" : ""} flex items-center justify-between w-full`}
                    key={key}
                  >
                    <div
                      className="absolute left-[29.3%] sm:left-[26%] w-px bg-gray-700/55"
                      style={lineStyle}
                    />

                    <div className="order-1 w-3/12 sm:w-[22%] text-right">
                      <p className="text-gray-700 text-sm leading-tight whitespace-pre-line">
                        {typeof item?.date === "number"
                          ? millisecToReadableFormat(item?.date)
                              .split(/,(?=[^,]*$)/)
                              .join("\n")
                          : item.date &&
                            formatDateTime(item?.date)
                              .split(/,(?=[^,]*$)/)
                              .join("\n")}
                      </p>
                    </div>

                    <div className="z-10 flex items-center order-1 bg-theme w-4 h-4 rounded-full relative shrink-0 ring-4 ring-white" />

                    <div className="order-1 w-8/12 sm:w-[70%] text-left">
                      <TimelineCard>
                        {variant === "extensionPayment" ? (
                          <ExtensionPayment item={item} />
                        ) : variant === "extensionDetails" ? (
                          <ExtensionDetails
                            item={item}
                            extension={extension}
                            onAddNote={() => handleOpenNote(index)}
                          />
                        ) : !(
                            item?.title?.includes("Link") ||
                            item?.title?.includes("Extended") ||
                            item?.title?.includes("Changed")
                          ) ? (
                          <>
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1 min-w-0">
                                <h3 className="font-bold capitalize text-gray-800 text-sm">
                                  <TitleWithPerformer
                                    title={item?.title}
                                    createdBy={item?.createdBy}
                                  />
                                </h3>
                                {isChangePaymentUpdated(item?.title) && (
                                  <NoteTooltip item={item} />
                                )}
                              </div>

                              {isChangePaymentUpdated(item?.title) && (
                                <NoteAction
                                  item={item}
                                  onAdd={() => handleOpenNote(index)}
                                />
                              )}
                            </div>

                            <CancelNote note={getCancelNote(item)} />

                            <CancelNote
                              note={getPaymentNote(item)}
                              label="Note"
                            />

                            {item?.title === "Station Transferred" && (
                              <TransferDetails item={item} />
                            )}

                            {item?.bookingEndDateAndTime && (
                              <p className="text-gray-700 leading-tight text-sm">
                                {(item?.title).endsWith("Created") &&
                                  "End date:"}{" "}
                                {formatFullDateAndTime(
                                  item?.bookingEndDateAndTime,
                                )}
                              </p>
                            )}

                            {item?.title !== "Station Transferred" &&
                              Object.keys(item)?.length > 2 && (
                                <>
                                  {item?.vehicleName && (
                                    <p className="text-gray-700 leading-tight text-sm">
                                      <span className="capitalize">
                                        {item?.vehicleName}(
                                        {item?.vehicleNumber})
                                      </span>
                                    </p>
                                  )}
                                  {!item?.vehicleName &&
                                  item?.paymentAmount &&
                                  item?.paymentAmount > 0 ? (
                                    <AmountRow amount={item?.paymentAmount} />
                                  ) : null}
                                  {!item?.vehicleName &&
                                    !item?.paymentAmount &&
                                    item?.extendedTill && (
                                      <p className="text-gray-700 leading-tight text-sm">
                                        {item?.extendedTill}
                                      </p>
                                    )}
                                  {!item?.vehicleName &&
                                    !item?.paymentAmount &&
                                    !item?.extendedTill &&
                                    item?.changedTo && (
                                      <p className="text-gray-700 leading-tight text-sm">
                                        {item?.changedTo}
                                      </p>
                                    )}
                                </>
                              )}

                            {item?.remaining_amount &&
                            Number(item?.remaining_amount) > 0 ? (
                              <p className="text-sm">
                                Amount:{" "}
                                <span className="font-semibold text-theme">
                                  {`₹${formatPrice(item?.remaining_amount)}`}
                                </span>
                              </p>
                            ) : null}

                            {item?.paymentMode && (
                              <p className="text-sm">
                                Paid through:{" "}
                                <span className="font-bold uppercase text-theme">
                                  {item?.paymentMode}
                                </span>
                              </p>
                            )}

                            {item?.paymentId && (
                              <p className="text-gray-900 leading-tight text-xs">
                                TxID: {item.paymentId}
                              </p>
                            )}

                            {(item?.oldDates || item?.newDates) && (
                              <div className="space-y-1">
                                {/* Start Date */}
                                {(item?.oldDates?.start ||
                                  item?.newDates?.start) && (
                                  <p className="text-xs leading-relaxed text-gray-700 flex-wrap">
                                    <span className="font-semibold">
                                      Start Date Changed{" "}
                                    </span>
                                    from{" "}
                                    {item?.oldDates?.start
                                      ? formatFullDateAndTime(
                                          item.oldDates.start,
                                        )
                                      : "--"}{" "}
                                    to{" "}
                                    <span className="font-semibold">
                                      {item?.newDates?.start
                                        ? formatFullDateAndTime(
                                            item.newDates.start,
                                          )
                                        : "--"}
                                    </span>
                                  </p>
                                )}

                                {/* End Date */}
                                {(item?.oldDates?.end ||
                                  item?.newDates?.end) && (
                                  <p className="text-xs leading-relaxed text-gray-700 flex-wrap">
                                    <span className="font-semibold">
                                      End Date Changed{" "}
                                    </span>
                                    from{" "}
                                    {item?.oldDates?.end
                                      ? formatFullDateAndTime(item.oldDates.end)
                                      : "--"}{" "}
                                    to{" "}
                                    <span className="font-semibold">
                                      {item?.newDates?.end
                                        ? formatFullDateAndTime(
                                            item.newDates.end,
                                          )
                                        : "--"}
                                    </span>
                                  </p>
                                )}
                              </div>
                            )}
                            <PaymentReceivedDetails item={item} />
                            <ServiceDetails item={item} />
                          </>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1 min-w-0">
                                <h3 className="font-bold text-gray-800 text-sm">
                                  <TitleWithPerformer
                                    title={getDisplayTitle(item?.title)}
                                    createdBy={item?.createdBy}
                                  />
                                </h3>
                                <NoteTooltip item={item} />
                              </div>

                              {item?.extended !== true &&
                                item?.PaymentLink &&
                                item?.PaymentLink !== "" && (
                                  <CopyButton textToCopy={item?.PaymentLink} />
                                )}

                              <NoteAction
                                item={item}
                                onAdd={() => handleOpenNote(index)}
                              />
                            </div>

                            {item?.dueType ? (
                              <VehicleChangeDetails item={item} />
                            ) : (
                              <>
                                {Number(item?.refundAmount ?? 0) > 0 ? (
                                  <AmountRow
                                    amount={item?.refundAmount}
                                    label="Refund"
                                    tone="danger"
                                  />
                                ) : (
                                  <AmountRow
                                    amount={
                                      item?.updatedPendingAmount ||
                                      item?.paymentAmount
                                    }
                                    {...getPaymentStatus(item)}
                                  />
                                )}

                                {item?.changeToVehicle &&
                                  item?.changeToVehicle != "" && (
                                    <p className="text-gray-700 leading-tight text-xs">
                                      {item?.changeToVehicle}
                                    </p>
                                  )}
                              </>
                            )}

                            {(item?.endDate || item?.extendDate) && (
                              <p className="text-gray-800 leading-tight text-xs">
                                {item?.extended === true
                                  ? "Extended Till"
                                  : "For extension till"}{" "}
                                {item?.endDate &&
                                  formatFullDateAndTime(item?.endDate)}
                                {item?.extendDate &&
                                  formatFullDateAndTime(item?.extendDate)}
                              </p>
                            )}

                            {item?.paymentId && (
                              <p className="text-gray-900 leading-tight text-xs">
                                TxID: {item.paymentId}
                              </p>
                            )}
                          </div>
                        )}
                      </TimelineCard>
                    </div>
                  </div>
                );
              },
            )}
        </div>
      </div>
    </>
  );
};

export default BookingTimeLine;
