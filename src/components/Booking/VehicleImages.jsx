import { useDispatch } from "react-redux";
import PhotoView from "../Form/User Components/PhotoView";
import React, { lazy, Suspense, useState } from "react";
import { handleAsyncError } from "../../utils/Helper/handleAsyncError";
import { postMultipleData } from "../../Data";
import { patchPickupImageFile } from "../../Redux/VehicleSlice/VehicleSlice";
const ReplaceImageModal = lazy(() => import("../Modal/ReplaceImageModal"));
import { useGalleryLightbox } from "../../hooks/use-gallery-lightbox";
import { getPhotoLabel } from "../../utils/Helper/getPhotoLabel";

const VehicleImages = ({
  pickupImage,
  type = "pickup",
  userId = null,
  bookingId = null,
  canReplace = false,
}) => {
  const dispatch = useDispatch();
  const [replaceTarget, setReplaceTarget] = useState(null);
  const openGallery = useGalleryLightbox();

  const rawFiles =
    type === "pickup"
      ? (pickupImage?.files ?? {})
      : (pickupImage?.endFiles ?? {});
  const files = Object.entries(rawFiles);

  const handleReplace = async (item, finalFile) => {
    try {
      if (!bookingId || !userId) {
        handleAsyncError(
          dispatch,
          "Unable to find required details! try again",
        );
        return false;
      }

      const formData = new FormData();
      formData.append("image", finalFile);
      formData.append("userId", userId);
      formData.append("bookingId", bookingId);
      formData.append("fileId", item?._id);

      const response = await postMultipleData(
        "/replace-pickup-image",
        formData,
      );

      if (!response?.success) {
        handleAsyncError(
          dispatch,
          response?.message || "Unable to replace image!",
        );
        return false;
      }

      dispatch(
        patchPickupImageFile({
          bookingId,
          key: response.data.key,
          file: response.data.file,
        }),
      );
      handleAsyncError(
        dispatch,
        response?.message || "Image Replaced!",
        "success",
      );
      return true;
    } catch (error) {
      console.error("Replace image failed:", error);
      handleAsyncError(dispatch, "Unable to replace image!");
      return false;
    }
  };

  if (!files.length) return null;

  return (
    <>
      <div
        className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3"
        onClickCapture={openGallery}
      >
        {files.map(([key, value], index) => (
          <figure key={key} className="min-w-0">
            <PhotoView
              item={value}
              className="w-full aspect-square [&>a]:block [&>a]:w-full [&>a]:h-full"
              uniqueId={`vehicle-${type}-${index}`}
              onReplaceClick={
                canReplace && type === "pickup" ? setReplaceTarget : undefined
              }
            />
            {type === "pickup" && (
              <figcaption className="mt-1 truncate text-center text-xs lg:text-sm capitalize text-gray-600">
                {getPhotoLabel(value, key)}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {canReplace && type === "pickup" && (
        <Suspense fallback={null}>
          <ReplaceImageModal
            item={replaceTarget}
            onClose={() => setReplaceTarget(null)}
            onConfirm={handleReplace}
          />
        </Suspense>
      )}
    </>
  );
};

export default VehicleImages;
