import { useAuth } from "@/hooks";
import { useState, useEffect, useRef } from "react";

let globalState = {
  selectedCompany: null,
  listeners: new Set(), // Use Set to avoid duplicate listeners
};

export const setSelectedCompany = (company) => {
  globalState.selectedCompany = company;
  globalState.listeners.forEach((listener) => listener(company));
};

export const useGlobalCompany = () => {
  const [company, setCompany] = useState(globalState.selectedCompany);
  const { companyset, checkmember, logout } = useAuth();
  const isCurrentCompanyUpdated = useRef(false);

  useEffect(() => {
    // Clear the saved company on first mount
    globalState.selectedCompany = null;
    setCompany(null);

    const listener = (newCompany) => {
      setCompany(newCompany);
    };

    globalState.listeners.add(listener);

    return () => {
      globalState.listeners.delete(listener); // Cleaner cleanup using Set
    };
  }, []); // Runs only on initial mount

  // Reset the ref when company ID changes
  useEffect(() => {
    isCurrentCompanyUpdated.current = false;
  }, [company?.id]);

  useEffect(() => {
    const fetchCompanyData = async () => {
      if (company && company.id && !isCurrentCompanyUpdated.current) {
        try {
          const res = await companyset(company.id);
          if (res?.data) {
            isCurrentCompanyUpdated.current = true;
            await fetchMember();
            setSelectedCompany({ ...company });
          }
        } catch (error) {
          console.error("API call failed:", error);
        }
      }
    };

    fetchCompanyData();
  }, [company, companyset]);

  const fetchMember = async () => {
    try {
      const res = await checkmember(company?.id);

      if (res.status === false && res.message === "Company does not exist") {
        logout();
        return;
      }

      if (res.is_admin || res.is_owner) {
        isCurrentCompanyUpdated.current = true;
      }
    } catch (error) {
      console.error("API call failed:", error);
    }
  };

  useEffect(() => {
    if (company) {
      const intervalId = setInterval(fetchMember, 15000);
      return () => clearInterval(intervalId); // Ensure interval is cleared
    }
  }, [company]); // Dependency on company ensures interval restarts when company changes

  return company;
};
