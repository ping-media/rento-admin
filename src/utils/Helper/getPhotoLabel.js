const LABELS = {
  file_0: "Vehicle Front",
  file_1: "Vehicle Left",
  file_2: "Vehicle Right",
  file_3: "Vehicle Back",
  file_4: "Odometer",
  file_5: "Others",
};

export const getPhotoLabel = (photo, key = "") => {
  const source = photo?.fileName || photo?.imageUrl || photo?.link || "";
  const name = source.split("?")[0].split("/").pop();
  const fileKey = `${key} ${name}`.match(/file_\d+/i)?.[0].toLowerCase();

  return LABELS[fileKey] ?? "others";
};
