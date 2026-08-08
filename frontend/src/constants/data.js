import {
  Home,
  UserPlus,
  GraduationCap,
  Users,
  ReceiptText,
  WalletCards,
  History,
  Settings,
  User,
} from "lucide-react";

export const fallbackClasses = [
  { id: "1", class_name: "1st Class", teacher: "Mrs. Sarah Johnson", division: "A" },
  { id: "2", class_name: "2nd Class", teacher: "Mr. Michael Brown", division: "A, B" },
  { id: "3", class_name: "3rd Class", teacher: "Mrs. Emily Davis", division: "A" },
  { id: "4", class_name: "4th Class", teacher: "Mr. David Wilson", division: "A, B" },
  { id: "5", class_name: "5th Class", teacher: "Mrs. Jessica Taylor", division: "A" },
];

export const schoolInfo = {
  name: "JEEVANA SAI VIDYALAYA SCHOOL",
  subtitle: "English Medium Lower Primary School",
  address: "Itagi Road, 3rd ward, Emmiganuru, Karnataka - 583113.",
  phone: "99160 19827",
};

export const receiptParticulars = [
  { key: "tuition", label: "Tution Fees" },
  { key: "books", label: "Books Fees" },
  { key: "dress", label: "Dress Fees" },
  { key: "bus", label: "Bus Fees" },
];

export const fallbackStudents = [
  {
    id: "demo-1",
    name: "John Smith",
    class_name: "2nd Class",
    division: "A",
    roll_number: "01",
    phone: "9876543210",
    fees: {
      tuition: { total: 10000, paid: 6000, balance: 4000 },
      books: { total: 2000, paid: 1000, balance: 1000 },
      dress: { total: 1500, paid: 500, balance: 1000 },
      bus: { total: 3000, paid: 1500, balance: 1500 },
    },
  },
];

export const emptyForm = {
  name: "",
  class_name: "2nd Class",
  division: "",
  phone: "",
  roll_number: "",
  fees: {
    tuition: { total: "", paid: "" },
    books: { total: "", paid: "" },
    dress: { total: "", paid: "" },
    bus: { total: "", paid: "" },
  },
};

export const navGroups = [
  {
    label: "MAIN",
    items: [
      { label: "Dashboard", icon: Home },
      { label: "Add Student", icon: UserPlus },
      { label: "Classes", icon: GraduationCap },
      { label: "Students", icon: Users },
    ],
  },
  {
    label: "REPORTS",
    items: [
      { label: "Fee Reports", icon: ReceiptText },
      { label: "Payments", icon: WalletCards },
      { label: "Bills History", icon: History },
    ],
  },
  {
    label: "SETTINGS",
    items: [
      { label: "Settings", icon: Settings },
      { label: "Users", icon: User },
    ],
  },
];

export const DIVISION_OPTIONS = ["A", "B", "C", "D", "A, B", "A, B, C", "A, B, C, D"];