import ModalWrapper from "./ModalWrapper";
import VehicleChangeBlock from "../Booking/VehicleChangeBlock";

const VehicleChangeModal = ({ block, total, onClose }) => (
  <ModalWrapper
    active
    onClose={onClose}
    title={total > 1 ? `Vehicle Change ${block.number}` : "Vehicle Change"}
    size="md"
    position="responsive"
  >
    <div className="px-4 pb-4">
      <VehicleChangeBlock block={block} />
    </div>
  </ModalWrapper>
);

export default VehicleChangeModal;
