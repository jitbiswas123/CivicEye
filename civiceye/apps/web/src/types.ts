export type ComplaintStatus = "Pending" | "Approved" | "Rejected" | "In Progress" | "Resolved";

export type Complaint = {
  id: string;
  category: "pothole" | "garbage" | "streetlight" | "drainage" | "other";
  description: string;
  addressText?: string;
  location: { type: "Point"; coordinates: [number, number] };
  imageUrl: string;
  ai?: { label?: string; confidence?: number; valid?: boolean; reason?: string };
  status: ComplaintStatus;
  upvotes: number;
  createdAt: string;
  updatedAt: string;
  timeline?: Array<{ status: string; note?: string; at: string }>;
};

