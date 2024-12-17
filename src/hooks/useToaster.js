import { toast } from "react-toastify";
import SuccessIcon from "../../public/assets/images/mark/success.svg";
import WarningIcon from "../../public/assets/images/mark/warning.svg";
import ErrorIcon from "../../public/assets/images/mark/error.svg";

const useToaster = () => {
  const toaster = (message, variant) => {
    let icon = null;

    switch (variant) {
      case "success":
        icon = (
          <img
            src="/assets/images/mark/success.svg"
            alt="Success"
            width={24}
            height={24}
          />
        );
        break;
      case "warn":
        icon = (
          <img
            src="/assets/images/mark/warning.svg"
            alt="Warning"
            width={24}
            height={24}
          />
        );
        break;
      case "error":
        icon = (
          <img
            src="/assets/images/mark/error.svg"
            alt="Error"
            width={24}
            height={24}
          />
        );
        break;
      default:
        break;
    }

    toast[variant](message, { icon });
  };

  return { toaster };
};

export default useToaster;
