import { useAuth } from "@/hooks";
import { useState, useEffect, useRef } from "react";

let globalState = {
  selectedCompany: null,
  listeners: [],
  lastApiCallTime: null, // Track the last time the API was called
};

export const setSelectedCompany = (company) => {
  // If the selected company is the same as the current one, don't set it again
  if (globalState.selectedCompany?.id === company?.id) return;

  globalState.selectedCompany = company;
  globalState.listeners.forEach((listener) => listener(company));
};

export const useGlobalCompany = () => {
  const [company, setCompany] = useState(globalState.selectedCompany);
  const { companyset, checkmember, logout } = useAuth();
  const isCurrentCompanyUpdated = useRef(false);

  useEffect(() => {
    // Clear the saved company on the first mount
    globalState.selectedCompany = null;
    setCompany(null);

    const listener = (newCompany) => {
      setCompany(newCompany);
    };
    globalState.listeners.push(listener);

    return () => {
      globalState.listeners = globalState.listeners.filter(
        (l) => l !== listener
      );
    };
  }, []); // Runs only on the initial mount

  // Reset the ref when company ID changes
  useEffect(() => {
    isCurrentCompanyUpdated.current = false;
  }, [company?.id]);

  useEffect(() => {
    const fetchCompanyData = async () => {
      if (company && company.id && !isCurrentCompanyUpdated.current) {
        const currentTime = Date.now();
        const timeDifference = currentTime - (globalState.lastApiCallTime || 0);

        // Prevent API call if it was called recently (within 5 seconds)
        if (timeDifference < 5000) {
          return;
        }

        try {
          globalState.lastApiCallTime = currentTime; // Update the last API call time
          const res = await companyset(company.id);
          if (res && res.data) {
            isCurrentCompanyUpdated.current = true;
            const updatedCompany = { ...company };
            await fetchMember();
            setSelectedCompany(updatedCompany);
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
      const res = await checkmember(company.id);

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
      return () => clearInterval(intervalId);
    }
  }, [company]);

  return company;
};
