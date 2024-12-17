import React, { useState, useEffect, useRef } from "react";

import { useAuth, useToaster } from "@/hooks";
import { TOAST_ALERTS, TOAST_TYPES } from "@/constants/keywords";
import { PATH_DASHBOARD } from "@/routes/paths";
import { useRouter } from "next/navigation";
import { useGlobalCompany } from "@/utils/globalState";
import eventBus from "@/utils/eventBus";
import CompanyLoader from "@/components/common/CompanyLoader";
import { toggleBodyScroll } from "@/utils/scrollUtils";

const NewCreate = ({ showPopup, setShowPopup, contentRef }) => {
  const [newCompanyCreated, setNewCompanyCreated] = useState(false);
  const [activeTab, setActiveTab] = useState("settings");
  const { user, createcompany, setcompany } = useAuth();
  const selectedCompany = useGlobalCompany();

  const overlayRef = useRef(null);
  const handleNewCompanyCreated = () => {
    setNewCompanyCreated((prev) => !prev);
  };

  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const fileInputRef = useRef(null);

  const { push } = useRouter();
  const { toaster } = useToaster();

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
      toaster("Only PNG, JPG, and JPEG files are allowed.", TOAST_TYPES.ERROR);
      fileInputRef.current.value = ""; // Clear the input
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
      if (!logoFile) {
        logoToSend = null;
      }

      const response = await createcompany(companyName, logoToSend);

      if (response.status) {
        toaster(response.message, TOAST_TYPES.SUCCESS);
        eventBus.emit("companyCreated");
        handleNewCompanyCreated();
        setcompany(response);
        setShowPopup(true);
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

  useEffect(() => {
    if (!selectedCompany) return;

    const handleClickOutside = (event) => {
      if (
        overlayRef.current &&
        overlayRef.current.contains(event.target) &&
        contentRef.current && // Add null check for contentRef.current
        !contentRef.current.contains(event.target)
      ) {
        setShowPopup(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setShowPopup, selectedCompany, contentRef]);

  const settingsIcon =
    activeTab === "settings"
      ? "/assets/images/mark/setting-active.svg"
      : "/assets/images/mark/setting-inactive.svg";
  const membersIcon =
    activeTab === "members"
      ? "/assets/images/mark/member-active.svg"
      : "/assets/images/mark/member-inactive.svg";

  useEffect(() => {
    toggleBodyScroll(showPopup);
  }, [showPopup]);

  return (
    <>
      {showPopup && (
        <div ref={overlayRef} className="invitation-overlay padding-company">
          <div ref={contentRef} className="invitation-content w-100 h-100">
            <div className="wrapper-company">
              <div className="company-sidebar h-100">
                <h1 className="company-setup-heading weight-500 padding-left-20">
                  Company setup
                </h1>
                <ul className="">
                  <li
                    className={`d-flex align-items-center justify-content-start gap-2 ${
                      activeTab === "settings" ? "active" : ""
                    }`}
                    onClick={() => setActiveTab("settings")}
                  >
                    <img src={settingsIcon} alt="Settings Icon" />
                    <h2
                      className={`menutext f-16 weight-500 ${
                        activeTab === "settings"
                          ? "menutext-active"
                          : "menutext-inactive"
                      }`}
                    >
                      Settings
                    </h2>
                  </li>
                </ul>
              </div>
              <div className="company-content h-100">
                {loading && <CompanyLoader />}
                {activeTab === "settings" && (
                  <>
                    <div className="setting-box d-flex align-items-center justify-content-between border_bottom_soft-lavender">
                      <h1 className="company-setup-heading weight-500">
                        Settings
                      </h1>
                      <div className="d-flex align-items-center gap-3">
                        <button
                          className="update_btn"
                          onClick={handleSave}
                          disabled={loading || companyName.trim() === ""}
                        >
                          <span className="weight-600">Save</span>
                        </button>
                      </div>
                    </div>
                    <form onSubmit={handleFormSubmit}>
                      <div className="company-container border_bottom_soft-lavender">
                        <label
                          className="label-company weight-500"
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
                        <p className="organization-note weight-400 p-0 mb-0 ml-12">
                          Use your organisation or company name. Keep it short
                          and simple.
                        </p>
                      </div>
                      <div>
                        <label
                          className="label-company weight-500 margin-11"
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
                              className="custom-file-button weight-500 border-pastel"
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
                        <p className="organization-note weight-400 p-0 mb-0">
                          Upload an image here. Company logo is great!
                        </p>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default NewCreate;
