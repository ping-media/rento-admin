const TONES = {
  success: "text-green-600",
  danger: "text-red-600",
  warning: "text-amber-600",
};

const StatusText = ({ tone = "success", children }) => (
  <span className={`text-sm font-semibold ${TONES[tone]}`}>{children}</span>
);

export default StatusText;
