import { createContext, useEffect, useState, type ReactNode } from "react";
import {
  send_delivery,
  get_deliver,
  approve_delivery,
  request_modify_delivery,
  get_messages_task,
} from "../services/tasks.service";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "../types/user";

type Link = {
  url: string;
  url_description: string;
};

type DeliveryData = {
  text: string;
  attachments: File[];
  links: Link[];
};

interface attachments {
  id: number;
  task_id: number;
  file_url: string;
  download_url: string;
  file_name: string;
  file_type: string;
  uploaded_by: number;
  uploaded_at: string;
}

interface external_links {
  id: number;
  task_id: number;
  url: string;
  url_description: string;
  uploaded_by: number;
  uploaded_at: string;
}

type taskDeliver = {
  attachments: attachments[];
  external_links: external_links[];
  user?: User | null;
  text?: string | null;
  req_text?: string | null;
  created_at?: string;
};

type DeliveryContextType = {
  deliveryData: DeliveryData;
  taskId: number | undefined;
  setTaskId: (taskId: number | undefined) => void;
  taskDeliver: taskDeliver | null;
  isLoading: boolean;
  refetchDelivery: () => void;
  setText: (text: string) => void;
  addAttachment: (file: File) => void;
  removeAttachment: (index: number) => void;
  addLink: (link: Link) => void;
  removeLink: (index: number) => void;
  resetDelivery: () => void;
  submitDelivery: (task_id: number) => Promise<void>;
  aprove: () => Promise<void>;
  requestModification: (val: string) => Promise<void>;
  setShouldFetch: (value: boolean) => void;
};

export const DeliveryContext = createContext<DeliveryContextType | null>(null);

export const DeliveryProvider = ({ children }: { children: ReactNode }) => {
  const [taskId, setTaskId] = useState<number | undefined>(undefined);
  const [shouldFetch, setShouldFetch] = useState(false);
  const [deliveryData, setDeliveryData] = useState<DeliveryData>({
    text: "",
    attachments: [],
    links: [],
  });

  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["taskDeliver", taskId],
    queryFn: () => get_deliver(taskId),
    enabled: !!taskId && shouldFetch,
    retry: false,
  });

  const taskDeliver = data ?? {
    attachments: [],
    external_links: [],
    user: null,
  };

  // ---------- Mutations ----------

  const aproveMutation = useMutation({
    mutationFn: () => approve_delivery(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["taskDeliver", taskId ?? null] });

    },
  });

  const requestModificationMutation = useMutation({
    mutationFn: (text: string) => request_modify_delivery(taskId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["taskDeliver", taskId ?? null] });

    },
  });

  const submitDeliveryMutation = useMutation({
    mutationFn: (task_id: number) => {
      if (deliveryData.text === "") {
        throw new Error("Delivery must contain a message.");
      }
      if (
        deliveryData.links.length === 0 &&
        deliveryData.attachments.length === 0
      ) {
        throw new Error(
          "Delivery must contain at least a link or an attachment."
        );
      }

      return send_delivery(
        task_id,
        deliveryData.attachments,
        deliveryData.links,
        deliveryData.text
      );
    },
    onSuccess: (_, task_id) => {
      queryClient.invalidateQueries({ queryKey: ["taskDeliver", task_id ?? null] });

      resetDelivery();
    },
  });

  // ---------- Helpers para modificar el estado local ----------

  const setText = (text: string) => {
    setDeliveryData((prev) => ({ ...prev, text }));
  };

  const addAttachment = (file: File) => {
    setDeliveryData((prev) => ({
      ...prev,
      attachments: [...prev.attachments, file],
    }));
  };

  const removeAttachment = (index: number) => {
    setDeliveryData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const addLink = (link: Link) => {
    setDeliveryData((prev) => ({
      ...prev,
      links: [...prev.links, link],
    }));
  };

  const removeLink = (index: number) => {
    setDeliveryData((prev) => ({
      ...prev,
      links: prev.links.filter((_, i) => i !== index),
    }));
  };

  const resetDelivery = () => {
    setDeliveryData({ text: "", attachments: [], links: [] });
  };

  // ---------- Effects ----------
  useEffect(() => {
    if (taskId) {
      localStorage.setItem(
        "task_id_delivery_collaborator",
        JSON.stringify(taskId)
      );
      get_messages_task(); // por ahora solo loguea
    }
  }, [taskId]);

  useEffect(() => {
    const saved = localStorage.getItem("task_id_delivery_collaborator");
    if (saved) {
      setTaskId(JSON.parse(saved));
    }
  }, []);

  return (
    <DeliveryContext.Provider
      value={{
        setShouldFetch,
        aprove: aproveMutation.mutateAsync,
        requestModification: requestModificationMutation.mutateAsync,
        submitDelivery: submitDeliveryMutation.mutateAsync,
        taskId,
        setTaskId,
        isLoading,
        refetchDelivery: refetch,
        taskDeliver,
        deliveryData,
        setText,
        addAttachment,
        removeAttachment,
        addLink,
        removeLink,
        resetDelivery,
      }}
    >
      {children}
    </DeliveryContext.Provider>
  );
};
