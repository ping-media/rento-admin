import { useDispatch, useSelector } from "react-redux";
import { toggleForgetPasswordModal } from "../../Redux/SideBarSlice/SideBarSlice";
import { useState } from "react";
import { handleSendOtp, postData } from "../../Data/index";
import { handleAsyncError } from "../../utils/Helper/handleAsyncError";
import Input from "../../components/InputAndDropdown/Input";
import Spinner from "../../components/Spinner/Spinner";
import { validatePassword } from "../../utils/Helper/password";
import PasswordRulesChecklist from "../../components/InputAndDropdown/PasswordRulesChecklist";

const ForgetPasswordModal = ({ userType = "", contact = "" }) => {
  const dispatch = useDispatch();
  const { isForgetModalActive } = useSelector((state) => state.sideBar);
  // const { token } = useSelector((state) => state.user);

  const [formLoading, setFormLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [contactInput, setContactInput] = useState(contact);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const requiresConfirmPassword = userType === "admin";

  const passwordError = validatePassword(password);
  const isPasswordValid = passwordError === "";

  const isPasswordMatching =
    !requiresConfirmPassword ||
    (confirmPassword.length > 0 && password === confirmPassword);

  // Change password
  const handleChangePassword = async (event) => {
    event.preventDefault();

    if (!isPasswordValid) {
      return handleAsyncError(dispatch, "Please enter a valid password.");
    }

    if (requiresConfirmPassword && password !== confirmPassword) {
      return handleAsyncError(dispatch, "Passwords do not match.");
    }

    const formData = new FormData(event.target);

    // Confirm password is frontend-only.
    formData.delete("confirmPassword");

    formData.append("userType", userType);

    try {
      setFormLoading(true);

      const response = await postData(
        "/forgetPassword",
        formData,
        //  token
      );

      if (response?.status === 200) {
        dispatch(toggleForgetPasswordModal());

        setPassword("");
        setConfirmPassword("");

        return handleAsyncError(
          dispatch,
          "Password Successfully Changed",
          "success",
        );
      } else {
        return handleAsyncError(dispatch, response?.message);
      }
    } catch (error) {
      return handleAsyncError(dispatch, error?.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Send OTP
  const handleSendPhoneOtp = async () => {
    if (!contactInput) {
      return handleAsyncError(dispatch, "Enter valid mobile number");
    }

    const data = {
      contact: contactInput,
    };

    return handleSendOtp(
      "/otpGenerat",
      data,
      (token = null),
      dispatch,
      handleAsyncError,
      setOtpLoading,
    );
  };

  return (
    <div
      className={`fixed ${
        !isForgetModalActive ? "hidden" : ""
      } z-40 inset-0 bg-gray-900 bg-opacity-60 overflow-y-auto h-full w-full px-4`}
    >
      <div className="relative top-20 mx-auto shadow-xl rounded-md bg-white max-w-md">
        <div className="flex justify-between border-b p-2">
          <h2 className="text-theme font-semibold text-lg uppercase">
            {`${
              location.pathname.includes("/all-managers/") ? "Change" : "Forget"
            } Password`}
          </h2>

          <button
            onClick={() => dispatch(toggleForgetPasswordModal())}
            type="button"
            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center"
            disabled={formLoading}
          >
            <svg
              className="w-5 h-5"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        <div className="p-6 pt-2 text-center">
          <form onSubmit={handleChangePassword}>
            <div className="mb-2">
              <Input
                item="contact_For"
                placeholder="Registered Mobile Number"
                type="number"
                value={contactInput}
                setValueChange={setContactInput}
                require={true}
                readOnly={requiresConfirmPassword}
              />
            </div>

            <div className="mb-2">
              <Input
                item="password_For"
                placeholder="New password"
                type="password"
                isPassword
                require={true}
                value={password}
                setValueChange={setPassword}
              />

              <PasswordRulesChecklist password={password} className="mt-2" />
            </div>

            {requiresConfirmPassword ? (
              <div className="mb-3">
                <Input
                  item="confirmPassword"
                  placeholder="Confirm password"
                  type="password"
                  isPassword
                  require={true}
                  value={confirmPassword}
                  setValueChange={setConfirmPassword}
                />

                {confirmPassword && !isPasswordMatching && (
                  <p className="text-sm text-red-500 mt-1">
                    Passwords do not match
                  </p>
                )}
              </div>
            ) : (
              <div className="mb-3">
                <Input
                  item="otp"
                  placeholder="OTP"
                  type="number"
                  require={true}
                  isbtn={true}
                  btnFn={handleSendPhoneOtp}
                  btnLoading={otpLoading}
                  btnLabel={
                    <>
                      {!otpLoading ? (
                        "Send OTP"
                      ) : (
                        <Spinner textColor="black" message="sending..." />
                      )}
                    </>
                  }
                />
              </div>
            )}

            <button
              type="submit"
              className="bg-theme px-4 py-2 text-gray-100 inline-flex gap-2 rounded-md hover:bg-theme-dark transition duration-300 ease-in-out shadow-lg hover:shadow-none disabled:opacity-60 items-center w-full justify-center"
              disabled={formLoading || !isPasswordValid || !isPasswordMatching}
            >
              {!formLoading ? (
                `${
                  location.pathname.includes("/all-managers/")
                    ? "Change"
                    : "Forget"
                } Password`
              ) : (
                <Spinner />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgetPasswordModal;
