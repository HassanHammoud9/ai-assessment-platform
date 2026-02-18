export const inventoryStatusClass = (status: string) => {
  switch (status) {
    case "IN_STOCK":
      return "status-in-stock";
    case "LOW_STOCK":
      return "status-low-stock";
    case "ORDERED":
      return "status-ordered";
    case "DISCONTINUED":
      return "status-discontinued";
    default:
      return "status-default";
  }
};

export const eventStatusClass = (status: string) => {
  switch (status) {
    case "ATTENDING":
      return "status-attending";
    case "MAYBE":
      return "status-maybe";
    case "UPCOMING":
      return "status-upcoming";
    case "DECLINED":
      return "status-declined";
    default:
      return "status-default";
  }
};
