import { useDispatch, useSelector } from "react-redux";
import { toggleVehicleUpdateModal } from "../../Redux/SideBarSlice/SideBarSlice";
import ChangeBulkVehicle from "../Modal/ChangeBulkVehicle";

const BulkActionButtons = () => {
  const { isHeaderChecked, isOneOrMoreHeaderChecked, tempIds } = useSelector(
    (state) => state.vehicles,
  );
  // const { token } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const toggleOptions = () => {
    dispatch(toggleVehicleUpdateModal());
  };

  return (
    <>
      {/* modal for updating vehicle data  */}
      <ChangeBulkVehicle />

      {location.pathname == "/all-vehicles" &&
        ((isHeaderChecked &&
          isHeaderChecked === true &&
          tempIds &&
          tempIds?.length > 0) ||
          (isOneOrMoreHeaderChecked &&
            isOneOrMoreHeaderChecked === true &&
            tempIds &&
            tempIds?.length > 0)) && (
          <>
            <button
              className="bg-theme font-semibold text-gray-100 px-2.5 py-1.5 rounded-md shadow-lg hover:bg-theme-light hover:shadow-md inline-flex items-center gap-1 whitespace-nowrap relative"
              onClick={toggleOptions}
            >
              {isHeaderChecked && isHeaderChecked === true
                ? "Edit All"
                : "Edit"}
            </button>
          </>
        )}
    </>
  );
};

export default BulkActionButtons;
