import { useContext } from "react";
import { CategoriesContext } from "../contexts/CategoriesContext";

export const useCategories = () => {
  const context = useContext(CategoriesContext);
  if (!context) {
    throw new Error("useCategories debe usarse dentro de CategoriesProvider");
  }
  return context;
};