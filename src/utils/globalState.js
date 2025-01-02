import { useAuth } from "@/hooks";
import { useState, useEffect, useRef } from "react";

let globalState = {
  selectedCompany: null,
  listeners: new Set(),
};

export const setSelectedCompany = (company) => {
  if (
    !globalState.selectedCompany ||
    JSON.stringify(globalState.selectedCompany) !== JSON.stringify(company)
  ) {
    globalState.selectedCompany = company;
    globalState.listeners.forEach((listener) => listener(company));
    // Store the selected company in localStorage
    localStorage.setItem("selectedCompany", JSON.stringify(company));
  }
};

export const useGlobalCompany = () => {
  const [company, setCompany] = useState(globalState.selectedCompany);
  const { companyset, checkmember, logout } = useAuth();
  const isCompanyFetched = useRef(false);

  // Sync state with globalState and handle localStorage fallback
  useEffect(() => {
    const listener = (newCompany) => {
      setCompany(newCompany);
      isCompanyFetched.current = false; // Reset flag for new company data fetch
    };

    globalState.listeners.add(listener);

    // Initialize company state
    if (!globalState.selectedCompany) {
      const storedCompany = localStorage.getItem("selectedCompany");
      if (storedCompany) {
        try {
          globalState.selectedCompany = JSON.parse(storedCompany);
          setCompany(globalState.selectedCompany);
        } catch (error) {
          console.error("Error parsing stored company data:", error);
        }
      }
    } else if (!company) {
      setCompany(globalState.selectedCompany);
    }

    return () => {
      globalState.listeners.delete(listener);
    };
  }, [company]);

  // Fetch company data
  useEffect(() => {
    const fetchCompanyData = async () => {
      if (company?.id && !isCompanyFetched.current) {
        try {
          const res = await companyset(company.id);
          if (res?.data) {
            isCompanyFetched.current = true;
            await fetchMember();
          }
        } catch (error) {
          console.error("API call failed:", error);
        }
      }
    };

    fetchCompanyData();
  }, [company?.id, companyset]);

  // Fetch member data
  const fetchMember = async () => {
    try {
      const res = await checkmember(company?.id);

      if (res.status === false && res.message === "Company does not exist") {
        logout();
        return;
      }

      if (res.is_admin || res.is_owner) {
        isCompanyFetched.current = true;
      }
    } catch (error) {
      console.error("API call failed:", error);
    }
  };

  // Refresh member data periodically
  useEffect(() => {
    if (company?.id) {
      const intervalId = setInterval(fetchMember, 15000);
      return () => clearInterval(intervalId);
    }
  }, [company?.id]);

  return company;
};
