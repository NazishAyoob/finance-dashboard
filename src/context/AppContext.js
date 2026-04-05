import React, { createContext, useContext, useReducer, useEffect } from "react";
import { INITIAL_TRANSACTIONS } from "../data/transactions";

const AppContext = createContext();

const STORAGE_KEY = "finflow_data";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function saveToStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      transactions: state.transactions,
      role: state.role,
      darkMode: state.darkMode,
    }));
  } catch {}
}

const initialState = (() => {
  const stored = loadFromStorage();
  return {
    transactions: stored?.transactions || INITIAL_TRANSACTIONS,
    role: stored?.role || "viewer",
    darkMode: stored?.darkMode ?? true,
    activeTab: "dashboard",
    filters: { search: "", category: "all", type: "all", dateRange: "6m" },
    sortBy: { field: "date", dir: "desc" },
    modalOpen: false,
    editingTxn: null,
  };
})();

function reducer(state, action) {
  switch (action.type) {
    case "SET_ROLE": return { ...state, role: action.payload };
    case "SET_TAB": return { ...state, activeTab: action.payload };
    case "TOGGLE_DARK": return { ...state, darkMode: !state.darkMode };
    case "SET_FILTER": return { ...state, filters: { ...state.filters, ...action.payload } };
    case "SET_SORT": return { ...state, sortBy: action.payload };
    case "OPEN_MODAL": return { ...state, modalOpen: true, editingTxn: action.payload || null };
    case "CLOSE_MODAL": return { ...state, modalOpen: false, editingTxn: null };
    case "ADD_TRANSACTION":
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case "EDIT_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.map(t => t.id === action.payload.id ? action.payload : t),
      };
    case "DELETE_TRANSACTION":
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };
    default: return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    saveToStorage(state);
  }, [state.transactions, state.role, state.darkMode]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.darkMode ? "dark" : "light");
  }, [state.darkMode]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
