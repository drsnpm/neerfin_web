export interface AdminProfile {
  userId: number;
  name: string | null;
  mobileNumber: string;
  role: "ADMIN";
  active: boolean;
  createdAt: string;
}