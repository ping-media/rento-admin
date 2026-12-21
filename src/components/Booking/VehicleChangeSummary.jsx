import { lazy, Suspense, useState } from "react";
import { formatPrice } from "../../utils/index";
import { getVehicleChangeBlocks } from "../../utils/vehicleChange";

const VehicleChangeModal = lazy(() => import("../Modal/VehicleChangeModal"));

const money = (v) => `₹${formatPrice(v || 0)}`;

const VehicleChangeSummary = ({ item }) => {
  const [openId, setOpenId] = useState(null);
  const blocks = getVehicleChangeBlocks(item);
  if (!blocks.length) return null;

  const selected = blocks.find((b) => b.id === openId);

  return (
    <>
      <ul className="mt-1 space-y-0.5">
        {blocks.map((block) => (
          <li
            key={block.id}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span>
              Vehicle Change{blocks.length > 1 ? ` ${block.number}` : ""}:{" "}
              {block.isSameModel
                ? "Same Model"
                : `${money(block.before)} → ${money(block.after)}`}
            </span>
            <button
              type="button"
              onClick={() => setOpenId(block.id)}
              className="shrink-0 font-semibold text-theme underline"
            >
              Details
            </button>
          </li>
        ))}
      </ul>

      {selected && (
        <Suspense fallback={null}>
          <VehicleChangeModal
            block={selected}
            total={blocks.length}
            onClose={() => setOpenId(null)}
          />
        </Suspense>
      )}
    </>
  );
};

export default VehicleChangeSummary;
