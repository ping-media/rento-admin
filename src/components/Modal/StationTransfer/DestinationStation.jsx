import TransferSection from "./TransferSection";
import SearchSelect from "../../SearchSelect/SearchSelect";
import useStationOptions from "../../../hooks/use-station-options";

const DestinationStation = ({ booking, transfer }) => {
  const stations = useStationOptions();
  const { stationId, selectStation, modelId, setModelId, fleet } = transfer;

  const options = stations
    .filter((s) => s.status !== "inactive")
    .map((s) => {
      const isCurrent = s.stationId === booking.stationId;
      return {
        value: s.stationId,
        label: s.stationName,
        hint: s.address,
        disabled: isCurrent,
        badge: isCurrent ? "Current station" : undefined,
      };
    });
  const models = fleet.data?.models || [];

  return (
    <TransferSection step={2} title="Destination station details">
      <SearchSelect
        label="Move to station"
        placeholder="Select station"
        value={stationId}
        onChange={selectStation}
        options={options}
      />

      {stationId && (
        <div className="mt-3">
          <SearchSelect
            key={stationId}
            label="Vehicle model"
            placeholder="Select model"
            value={modelId}
            onChange={setModelId}
            loading={fleet.loading}
            disabled={fleet.loading || !models.length}
            options={models.map((m) => ({
              value: m.vehicleMasterId,
              label: m.vehicleName,
              hint: m.vehicleBrand,
            }))}
          />
        </div>
      )}

      <p aria-live="polite" className="mt-2 text-xs">
        {fleet.error && <span className="text-theme">{fleet.error}</span>}
        {fleet.data && !models.length && (
          <span className="text-theme">
            No free vehicle here for these dates. Pick another station.
          </span>
        )}
        {models.length > 0 && !fleet.data.sameModelAvailable && (
          <span className="text-amber-700">
            Same model is not free here. Choose a different model.
          </span>
        )}
        {models.length > 0 && (
          <span className="block text-gray-500">
            Vehicle will be assigned later, like a normal booking.
          </span>
        )}
      </p>
    </TransferSection>
  );
};

export default DestinationStation;
