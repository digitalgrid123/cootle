import React from "react";

const CompanyLoader = ({ title }) => {
  return (
    <div className="loader-container ">
      <div className="loader-text">{title}</div>
      <div className="company-loader"></div>
    </div>
  );
};

export default CompanyLoader;
