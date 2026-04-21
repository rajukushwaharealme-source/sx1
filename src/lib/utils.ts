import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { Timestamp } from "firebase/firestore";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function safeFormat(date: any, formatStr: string): string {
  if (!date) return "";
  
  let dateObj: Date;
  
  if (date instanceof Date) {
    dateObj = date;
  } else if (date instanceof Timestamp) {
    dateObj = date.toDate();
  } else if (typeof date === 'object' && date && 'seconds' in date && 'nanoseconds' in date) {
    // Handle objects that look like Timestamps
    dateObj = new Date(date.seconds * 1000);
  } else {
    dateObj = new Date(date);
  }
  
  if (isNaN(dateObj.getTime())) {
    return "";
  }
  
  return format(dateObj, formatStr);
}

export function formatDate(dateString: string) {
  return safeFormat(dateString, "MMM d, yyyy");
}
