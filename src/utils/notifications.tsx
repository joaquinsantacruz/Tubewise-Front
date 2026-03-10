export interface Notification {
  id: number;
  user_id: number;
  type: string;
  object_type: string;
  object_id: number;
  data: any;
  read: boolean;
  created_at: string;
}

const formatNotificationContent = (n: Notification): React.ReactNode => {
  const msg = n.data.message ?? "";
  const bold = (text: string) => <strong>{text}</strong>;

  switch (n.type) {
    case "task_assigned": {
      // "You have been assigned to task 'X' by USER"
      const m = msg.match(
        /You have been assigned to task ['"](.+?)['"] by (.+)/i
      );
      if (m) {
        const [, task, user] = m;
        return (
          <>
            You have been assigned to task {bold(`'${task}'`)} by {bold(user)}
          </>
        );
      }
      return msg;
    }

    case "task_submitted": {
      // "Task 'X' has been submitted by USER"
      const m = msg.match(/Task ['"](.+?)['"] has been submitted by (.+)/i);
      if (m) {
        const [, task, user] = m;
        return (
          <>
            Task {bold(`'${task}'`)} has been submitted by {bold(user)}
          </>
        );
      }
      return msg;
    }

    case "task_modification_requested": {
      // "Modification requested for task 'X' by USER"
      const m = msg.match(
        /Modification requested for task ['"](.+?)['"] by (.+)/i
      );
      if (m) {
        const [, task, user] = m;
        return (
          <>
            Modification requested for task {bold(`'${task}'`)} by {bold(user)}
          </>
        );
      }
      return msg;
    }

    case "task_approved": {
      // "Task 'X' has been approved by USER"
      const m = msg.match(/Task ['"](.+?)['"] has been approved by (.+)/i);
      if (m) {
        const [, task, user] = m;
        return (
          <>
            Task {bold(`'${task}'`)} has been approved by {bold(user)}
          </>
        );
      }
      return msg;
    }

    case "new_message": {
      const sender = n.data.sender_name ?? "Someone";
      const thread = n.data.thread_name ?? "a chat";
      const message = n.data.message ?? "";

      return (
        <>
          New message from {bold(sender)} in {bold(thread)}: “{message}”
        </>
      );
    }

    default:
      return msg;
  }
};

export default formatNotificationContent;
