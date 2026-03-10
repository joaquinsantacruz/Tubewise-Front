import React, { createContext, useState } from "react";
import type { ReactNode } from "react";
import { get_categories_by_workspace_id } from "../services/ideas-categories.service";
import { useChannel } from "./ChannelContext";
import { useQuery } from "@tanstack/react-query";

interface Category {
  name: string;
  id: number;
  workspace_id: number;
  created_by: number;
  created_at: string;
}

interface CategoriesContextType {
  categories: Category[];
  isLoading: boolean;
  refetchCategories: () => void;
  selectedCategories: string[];
  setSelectedCategories: React.Dispatch<React.SetStateAction<string[]>>;
}

export const CategoriesContext = createContext<
  CategoriesContextType | undefined
>(undefined);

interface CategoriesProviderProps {
  children: ReactNode;
}

export const CategoriesProvider: React.FC<CategoriesProviderProps> = ({
  children,
}) => {
  const { workspaceSelected } = useChannel();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const {
    data: categories = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["categories", workspaceSelected],
    queryFn: () => {
      if (workspaceSelected === undefined) {
        return Promise.resolve([]);
      }
      return get_categories_by_workspace_id(workspaceSelected);
    },
    enabled: !!workspaceSelected,
    retry: false,
  });

  return (
    <CategoriesContext.Provider
      value={{
        categories,
        isLoading,
        refetchCategories: refetch,
        selectedCategories,
        setSelectedCategories,
      }}
    >
      {children}
    </CategoriesContext.Provider>
  );
};
