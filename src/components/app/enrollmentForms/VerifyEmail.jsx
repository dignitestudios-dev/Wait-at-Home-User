import React, { useContext, useRef, useState } from "react";
import { Mail } from "../../../assets/export";
import GlobalButton from "../../global/GlobalButton";
import { IoIosArrowRoundBack } from "react-icons/io";
import { ErrorToast, SuccessToast } from "../../global/Toaster";
import axios from "../../../axios";
import CountDown from "../../global/CountDown";
import { AppContext } from "../../../context/AppContext";
import { FiEdit } from "react-icons/fi";
import { MdOutlineCancel } from "react-icons/md";
import { RxCross2 } from "react-icons/rx";

const VerifyEmail = ({
  isOpen,
  onClose,
  setVerifyPhonelModal,
  setVerifyEmailModal,
}) => {
  if (!isOpen) return null;
  const { Auth, userData, setUserData, handleLogOut } = useContext(AppContext);
  const [otp, setOtp] = useState(Array(4).fill(""));
  const inputsRef = useRef([]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [seconds, setSeconds] = useState(60);
  const [isEmailEditOpen, setIsEmailEditOpen] = useState(false);
  const [newEmail, setNewEmail] = useState(userData?.email || "");

  const handleChange = (e, index) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    if (value) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (index < otp.length - 1) {
        inputsRef.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const newOtp = [...otp];
      if (otp[index]) {
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        inputsRef.current[index - 1].focus();
      }
    }
  };
  const getOtpValue = () => {
    return parseInt(otp.join(""), 10);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isOtpFilled = otp.every((digit) => digit !== "");

    if (!isOtpFilled) {
      ErrorToast("Please enter all OTP digits");
      return;
    }

    setLoading(true);
    try {
      let obj = {
        email: newEmail,
        otp: getOtpValue(),
      };

      const response = await axios.post("/auth/verify-reset-otp", obj);

      if (response.status === 200) {
        SuccessToast("Email Otp Verified Successfully");
        Auth({ ...userData, email: newEmail });

        try {
          await axios.post("/auth/request-phone-otp", {
            phone: userData?.phone,
          });
        } catch (phoneErr) {
          ErrorToast(
            phoneErr?.response?.data?.message || "Failed to send phone OTP"
          );
        }

        setVerifyPhonelModal(true);
        onClose();
      }
    } catch (err) {
      setOtp(Array(4).fill(""));
      ErrorToast(err?.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };
  const handleRestart = () => {
    setSeconds(60);
    setIsActive(true);
  };
  const handleResendOtp = async () => {
    try {
      setResendLoading(true);
      let obj = { email: newEmail };

      const response = await axios.post("/auth/request-email-otp", obj);

      if (response.status === 200) {
        SuccessToast(response?.data?.message);
        setResendLoading(false);
        setOtp(Array(4).fill(""));
        handleRestart();
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message);
    } finally {
      setResendLoading(false);
    }
  };
  const handleSaveEmail = () => {
    if (!newEmail) return ErrorToast("Email cannot be empty");
    setUserData((prev) => ({ ...prev, email: newEmail })); // Local update
    SuccessToast("Email updated");
    handleResendOtp();
    setIsEmailEditOpen(false);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
      <div className="bg-gradient-to-br from-[#A0E6E1] to-[#C3B4D3] w-[471px] p-6 rounded-3xl shadow-lg relative text-gray-800 flex flex-col">
        <div
          className="flex cursor-pointer justify-end"
          onClick={() => {
            handleLogOut();
            setVerifyEmailModal(false);
          }}
        >
          <RxCross2 size={30} color="white" />
        </div>
        {/* <div
          className="bg-white w-[48px] h-[48px] flex justify-center items-center rounded-[14px] cursor-pointer mb-6"
          onClick={onClose}
        >
          <IoIosArrowRoundBack size={24} />
        </div> */}

        <div className="flex flex-col items-center justify-center text-center ">
          <div className="bg-[#00AAAD80] flex justify-center items-center w-[107px] h-[107px] rounded-full">
            <img src={Mail} className="h-[62px] w-[62px]" alt="Mail Icon" />
          </div>

          <h2 className="text-[21px] font-[600] capitalize mt-3">
            Check your Email
          </h2>
          <p className="text-[13px] font-[400] text-[#000] mt-2 ">
            We are sending a verification code to your email{" "}
            <span className="flex justify-center items-center gap-2">
              {newEmail}

              {/* <FiEdit
                className="cursor-pointer text-[#181818]"
                size={18}
                onClick={() => setIsEmailEditOpen(true)}
              /> */}
            </span>
            Please enter the 4 digit code and click verify to proceed.
          </p>
          <form onSubmit={handleSubmit}>
            <div className="flex gap-10 mb-2 justify-center mt-4">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength="1"
                  value={digit}
                  ref={(el) => (inputsRef.current[idx] = el)}
                  onChange={(e) => handleChange(e, idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className="w-[52px] h-[52px] text-center rounded-xl border border-[#DADADA] text-[20px] font-semibold bg-white outline-none"
                />
              ))}
            </div>

            <div className="flex items-center justify-center gap-2  mt-4 mb-3 relative z-10">
              <p className="text-center flex gap-2 text-[16px] leading-[21.6px] text-[#000]">
                Didn&apos;t receive the code yet?
                {isActive ? (
                  <CountDown
                    isActive={isActive}
                    setIsActive={setIsActive}
                    seconds={seconds}
                    setSeconds={setSeconds}
                  />
                ) : (
                  <span
                    type="button"
                    disabled={resendLoading}
                    onClick={handleResendOtp}
                    className="text-[#181818] font-medium pl-1 cursor-pointer"
                  >
                    {resendLoading ? "Resending..." : "Resend"}
                  </span>
                )}
              </p>
            </div>

            <div className="w-full pt-2">
              <GlobalButton
                children={"Verify"}
                type="submit"
                loading={loading}
              />
            </div>
          </form>
        </div>
      </div>
      {isEmailEditOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white p-5 rounded-xl w-[350px] flex flex-col gap-4">
            <h3 className="text-lg font-semibold">Edit Email</h3>
            <input
              type="email"
              className="w-full border rounded-lg p-2"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <div className="flex w-full justify-between gap-2">
              <button
                className="px-4 w-full py-2 bg-gray-300 rounded-full"
                onClick={() => setIsEmailEditOpen(false)}
              >
                Cancel
              </button>
              <div className="w-full">
                <GlobalButton children={"Save"} onClick={handleSaveEmail} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifyEmail;
