import React from "react";

const CancelNote = ({ note, label = "Reason" }) => {
  if (!note) return null;

  return (
    <p className="text-sm leading-tight text-gray-700 break-words">
      <span className="font-semibold">{label}: </span>
      {note}
    </p>
  );
};

export default React.memo(CancelNote);
