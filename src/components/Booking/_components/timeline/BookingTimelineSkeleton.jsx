const BookingTimelineSkeleton = () => {
  return (
    <div className="relative overflow-hidden">
      {/* Center Line */}
      <div className="absolute left-1/2 h-full border border-gray-200"></div>

      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className={`mb-4 flex w-full justify-between ${
            (index + 1) % 2 === 0
              ? "right-timeline"
              : "flex-row-reverse left-timeline"
          }`}
        >
          {/* Empty Side */}
          <div className="w-5/12"></div>

          {/* Dot */}
          <div className="relative z-20 h-4 w-4 rounded-full bg-gray-300"></div>

          {/* Content */}
          <div
            className={`w-5/12 ${
              (index + 1) % 2 === 0 ? "text-left" : "text-right"
            }`}
          >
            <div
              className={`rounded-xl border border-gray-100 bg-white p-4 shadow-sm ${
                (index + 1) % 2 === 0 ? "" : "ml-auto"
              }`}
            >
              {/* Title */}
              <div
                className={`mb-3 h-4 w-40 animate-pulse rounded bg-gray-200 ${
                  (index + 1) % 2 === 0 ? "" : "ml-auto"
                }`}
              ></div>

              {/* Status */}
              <div
                className={`mb-3 h-3 w-28 animate-pulse rounded bg-gray-200 ${
                  (index + 1) % 2 === 0 ? "" : "ml-auto"
                }`}
              ></div>

              {/* Start */}
              <div
                className={`mb-2 h-3 w-full animate-pulse rounded bg-gray-100`}
              ></div>

              {/* End */}
              <div
                className={`h-3 w-5/6 animate-pulse rounded bg-gray-100 ${
                  (index + 1) % 2 === 0 ? "" : "ml-auto"
                }`}
              ></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BookingTimelineSkeleton;
