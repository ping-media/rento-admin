import AddRoundedIcon from "@mui/icons-material/AddRounded";
import Tooltip from "../../../Tooltip/Tooltip";
import { formatPrice } from "../../../../utils";

export const AddNoteBtn = ({ onClick }) => (
  <button
    type="button"
    title="add note"
    onClick={onClick}
    className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded bg-theme text-white"
  >
    <AddRoundedIcon sx={{ fontSize: 14 }} />
  </button>
);

const ROLE_SUFFIX = /\s+by\s+(admin|manager)\s*$/i;
const USER_SUFFIX = /\s+by\s+user\s*$/i;

const NameBadge = ({ name }) => (
  <span
    title={`Performed by ${name}`}
    className="inline-flex px-2 py-0.5 text-xs leading-tight font-normal rounded bg-yellow-100 text-yellow-800 border border-yellow-300 shadow-sm capitalize items-center align-middle"
  >
    {name}
  </span>
);

export const TitleWithPerformer = ({ title, createdBy }) => {
  if (!title) return null;

  const name =
    typeof createdBy?.firstName === "string" ? createdBy.firstName.trim() : "";

  // no name, or a customer action ("by User"): show the title as it is
  if (!name || USER_SUFFIX.test(title)) return <>{title}</>;

  const base = title.replace(ROLE_SUFFIX, "");

  return (
    <>
      {base} <span className="font-normal">by</span> <NameBadge name={name} />
    </>
  );
};

export const ServiceDetails = ({ item }) => {
  if (!item?.serviceType) return null;
  const hasNumber = (v) => v !== undefined && v !== null && v !== "";

  return (
    <div className="text-xs text-gray-700 leading-relaxed">
      {hasNumber(item.meterReadingBeforeService) && (
        <p>
          Meter before service:{" "}
          <span className="font-semibold">
            {item.meterReadingBeforeService} km
          </span>
        </p>
      )}
      {hasNumber(item.meterReadingAfterService) && (
        <p>
          Meter after service:{" "}
          <span className="font-semibold">
            {item.meterReadingAfterService} km
          </span>
        </p>
      )}
      {Number(item.serviceCost) > 0 && (
        <p>
          Service cost:{" "}
          <span className="font-semibold text-theme">
            ₹{formatPrice(item.serviceCost)}
          </span>
        </p>
      )}
    </div>
  );
};

export const NoteAction = ({ item, onAdd }) => {
  if (item?.PaymentLink) return null;

  if (!item?.notes?.length) return <AddNoteBtn onClick={onAdd} />;

  return null;
};

export const NoteTooltip = ({ item }) => {
  if (item?.PaymentLink || item?.notes?.length !== 1) return null;

  return (
    <Tooltip
      underLine={false}
      buttonMessage="(?)"
      tooltipData={
        <p className="max-w-60 text-wrap">
          {item.notes[0]?.value} | {item.notes[0]?.key}
        </p>
      }
    />
  );
};
