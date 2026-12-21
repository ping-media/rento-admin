export function formatDateTime(dateString) {
  if (!dateString) return "";

  const [datePart, timePart] = dateString.split(", ");
  if (!datePart || !timePart) return dateString;

  const [day, month, year] = datePart.split("/").map(Number);

  let hours = 0;
  let minutes = 0;
  let seconds = 0;

  const is12Hour = /am|pm/i.test(timePart);

  if (is12Hour) {
    const [time, period] = timePart.split(" ");
    const [h, m, s = "0"] = time.split(":").map(Number);

    hours = h;

    if (period.toUpperCase() === "PM" && hours !== 12) {
      hours += 12;
    }

    if (period.toUpperCase() === "AM" && hours === 12) {
      hours = 0;
    }

    minutes = m;
    seconds = Number(s);
  } else {
    const [h, m, s = "0"] = timePart.split(":").map(Number);

    hours = h;
    minutes = m;
    seconds = Number(s);
  }

  const date = new Date(year, month - 1, day, hours, minutes, seconds);

  if (isNaN(date.getTime())) return dateString;

  const formattedDate = `${date.toLocaleString("en-US", {
    month: "short",
  })} ${date.getDate()}, ${date.getFullYear()}`;

  const formattedTime = date
    .toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace("AM", "AM")
    .replace("PM", "PM");

  return `${formattedDate}, ${formattedTime}`;
}

export const getPaymentStatus = (item) => {
  if (!(item?.paymentAmount > 0)) return { label: null, tone: "success" };

  if (item?.extended === true) {
    return {
      label: item?.title?.endsWith("Admin") ? "(Cash Collected)" : "(Paid)",
      tone: "success",
    };
  }

  // link entries never update; a new entry is added once the customer pays
  if (item?.PaymentLink) return { label: "(Pending)", tone: "warning" };

  return { label: "(Unpaid)", tone: "danger" };
};

const USER_EXTENSION_TITLE = "Booking Extended by User";

// flattens the timeline into display entries; a user extension becomes two
export const buildTimelineEntries = (timeLine, extendAmount) =>
  (timeLine ?? []).flatMap((item, index) => {
    if (item?.title !== USER_EXTENSION_TITLE) {
      return [{ key: `${index}`, item, index, variant: "default" }];
    }

    const extension = extendAmount?.find(
      (entry) => item?.paymentId && entry?.transactionId === item.paymentId,
    );

    return [
      { key: `${index}-payment`, item, index, variant: "extensionPayment" },
      {
        key: `${index}-details`,
        item,
        index,
        variant: "extensionDetails",
        extension,
      },
    ];
  });

export const getExtensionRange = (extension, item) => ({
  from:
    extension?.BookingStartDateAndTime ?? extension?.bookingStartDateAndTime,
  till:
    extension?.bookingEndDateAndTime ??
    extension?.BookingEndDateAndTime ??
    item?.endDate ??
    item?.extendDate,
});

export const getCancelNote = (item) => {
  if (!item?.title?.includes("Cancelled")) return null;
  const note = item?.cancelNote?.trim();
  return note || null;
};

export const getPaymentNote = (item) => {
  if (!item?.title?.includes("Payment Updated")) return null;
  const note = item?.paymentNote?.trim();
  return note || null;
};

export const isChangePaymentUpdated = (title) =>
  typeof title === "string" &&
  title.toLowerCase().includes("change payment updated");
