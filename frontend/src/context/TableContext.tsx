import { createContext, useContext, useState, type ReactNode } from "react";

export interface TableSession {
  tableNumber: number;
  qrToken: string;
}

interface TableState {
  table: TableSession | null;
  setTable: (table: TableSession) => void;
  clearTable: () => void;
}

const TableContext = createContext<TableState | undefined>(undefined);

export function TableProvider({ children }: { children: ReactNode }) {
  const [table, setTableState] = useState<TableSession | null>(() => {
    const saved = sessionStorage.getItem("tableSession");
    return saved ? JSON.parse(saved) : null;
  });

  const setTable = (newTable: TableSession) => {
    sessionStorage.setItem("tableSession", JSON.stringify(newTable));
    setTableState(newTable);
  };

  const clearTable = () => {
    sessionStorage.removeItem("tableSession");
    setTableState(null);
  };

  return (
    <TableContext.Provider value={{ table, setTable, clearTable }}>
      {children}
    </TableContext.Provider>
  );
}

export function useTable() {
  const ctx = useContext(TableContext);
  if (!ctx) {
    throw new Error("useTable must be used inside TableProvider");
  }
  return ctx;
}