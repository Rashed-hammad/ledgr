import {
  Wallet,
  CreditCard,
  PiggyBank,
  Smartphone,
  Bitcoin,
  CircleDollarSign,
} from "lucide-react";
import whishLogo from "../assets/whish-logo.png";
import omtLogo from "../assets/omt-logo.jpeg";
import neoLogo from "../assets/neo-logo.webp";
export const ACCOUNT_TYPES = [
  { value: "cash", label: "Cash", icon: Wallet },
  { value: "credit", label: "Credit Card", icon: CreditCard },
  { value: "savings", label: "Savings", icon: PiggyBank },
  { value: "whish", label: "Whish Money", icon: whishLogo },
  { value: "neo", label: "Neo", icon: neoLogo },
  { value: "omt", label: "OMT", icon: omtLogo },
  { value: "crypto", label: "Crypto", icon: Bitcoin },
  { value: "other", label: "Other", icon: CircleDollarSign },
];

export function getAccountType(value) {
  return (
    ACCOUNT_TYPES.find((t) => t.value === value) ||
    ACCOUNT_TYPES[ACCOUNT_TYPES.length - 1]
  );
}
