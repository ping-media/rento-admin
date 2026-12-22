import ModalWrapper from "../Modal/ModalWrapper";
import OptionList from "./OptionList";
import useVisualViewport from "../../hooks/use-visual-viewport";

const OptionSheet = ({ title, onClose, ...listProps }) => {
  const { height, offsetTop } = useVisualViewport();

  return (
    <ModalWrapper
      active
      onClose={onClose}
      title={title}
      position="bottom"
      size="full"
      zIndexClass="z-50"
      overlayClassName="!px-0"
      overlayStyle={{ top: offsetTop, height, bottom: "auto" }}
      className="!rounded-b-none !rounded-t-2xl pb-[env(safe-area-inset-bottom)]"
    >
      {/* stop Esc from also closing the modal behind */}
      <div
        className="flex flex-col"
        style={{ height: Math.round(height * 0.7) }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.stopPropagation();
          onClose();
        }}
      >
        <OptionList {...listProps} listClassName="min-h-0 flex-1" />
      </div>
    </ModalWrapper>
  );
};

export default OptionSheet;
