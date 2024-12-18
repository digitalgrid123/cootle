import React, { useState, useRef, useEffect } from "react";
import { useAuth, useToaster } from "@/hooks";
import { TOAST_ALERTS, TOAST_TYPES } from "@/constants/keywords";
import { PATH_AUTH, PATH_DASHBOARD } from "@/routes/paths";
import { useRouter } from "next/navigation";
import { setSelectedCompany, useGlobalCompany } from "@/utils/globalState";
import CompanyLoader from "@/components/common/CompanyLoader";

const CompanySettingModel = ({ activeTab, setShowPopup, showPopup }) => {
  const { editcompany } = useAuth();
  const selectedCompany = useGlobalCompany();
  const [loading, setLoading] = useState(false);

  const [companyName, setCompanyName] = useState(selectedCompany?.name || "");
  const [logoFile, setLogoFile] = useState(null);
  const [filePreview, setFilePreview] = useState(selectedCompany?.logo || null);
  const fileInputRef = useRef(null);
  const { push } = useRouter();
  const { toaster } = useToaster();

  useEffect(() => {
    setCompanyName(selectedCompany?.name || "");
    setFilePreview(selectedCompany?.logo || null);
  }, [selectedCompany]);

  const handleInputChange = (e) => {
    setCompanyName(e.target.value);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setLogoFile(null);
      setFilePreview(null);
      return;
    }

    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      toaster(
        "Invalid file format. Please upload a PNG, JPG, or JPEG image.",
        TOAST_TYPES.ERROR
      );
      setLogoFile(null);
      setFilePreview(null);
      return;
    }

    setLogoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setFilePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setLogoFile(null);
    setFilePreview(null);
    fileInputRef.current.value = "";
  };

  const handleSave = async () => {
    setLoading(true);
    if (!companyName) {
      toaster("Company name is required.", TOAST_TYPES.ERROR);
      return;
    }

    try {
      let logoToSend = logoFile;

      // If logoFile is null, send an empty string to indicate removal
      if (logoFile === null) {
        logoToSend = "";
      }

      const response = await editcompany(companyName, logoToSend);

      if (response.status) {
        toaster(response.message, TOAST_TYPES.SUCCESS);
        push(PATH_DASHBOARD.createcompany.root);
        setSelectedCompany({
          ...selectedCompany,
          name: companyName,
          logo: logoToSend ? URL.createObjectURL(logoFile) : null,
        });
      } else {
        toaster(response.message, TOAST_TYPES.ERROR);
      }
    } catch (error) {
      toaster(TOAST_ALERTS.GENERAL_ERROR, TOAST_TYPES.ERROR);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!companyName) {
      console.error("Company name is required.");
      return;
    }
    await handleSave();
  };

  const handleClose = () => {
    push(PATH_DASHBOARD.createcompany.root);
  };

  return (
    <>
      {loading && <CompanyLoader title={"Editing Company..."} />}
      {activeTab === "settings" && (
        <>
          <div className="setting-box d-flex align-items-center justify-content-between border_bottom_soft-lavender ">
            <h1 className="company-setup-heading weight-500">Settings</h1>
            <div className="d-flex align-items-center gap-3">
              <button className="close_btn" onClick={handleClose}>
                <span className="weight-600">Close</span>
              </button>
              <button className="update_btn" onClick={handleSave}>
                <span className="weight-600">Save</span>
              </button>
            </div>
          </div>
          <form onSubmit={handleFormSubmit}>
            <div className="company-container border_bottom_soft-lavender ">
              <label
                className="label-company weight-500 "
                htmlFor="companyName"
              >
                Company Name
              </label>
              <input
                type="text"
                id="companyName"
                className="input-company"
                name="companyName"
                placeholder="Enter your company name"
                required
                value={companyName}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <label
                className="label-company weight-500  margin-11"
                htmlFor="logoFile"
              >
                Icon
              </label>
              <div className="custom-file-input">
                {filePreview ? (
                  <div className="file-preview-container d-flex align-items-center">
                    <div className="company-logo-preview">
                      <img
                        src={filePreview}
                        alt="File Preview"
                        className="file-preview"
                      />
                    </div>
                    <button
                      type="button"
                      className="remove-file-button weight-500"
                      onClick={handleRemoveFile}
                    >
                      Remove Icon
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="custom-file-button weight-500 border-pastel  "
                    onClick={() => fileInputRef.current.click()}
                  >
                    <span className="plus-icon">
                      <img
                        src="/assets/images/mark/second-plus.svg"
                        alt="plus-icon"
                      />
                    </span>
                  </button>
                )}
                <input
                  type="file"
                  id="logoFile"
                  name="logo"
                  accept="image/png"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  style={{ display: "none" }}
                />
              </div>
              <p className="organization-note weight-400">
                Upload an image here. Company logo is great!
              </p>
            </div>
          </form>
        </>
      )}
    </>
  );
};

export default CompanySettingModel;
