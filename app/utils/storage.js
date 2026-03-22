"use client";

const INV_KEY = "invoices";
const CUST_KEY = "customers";

export const getData = (key) => {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : null;
};

export const setData = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export { INV_KEY, CUST_KEY };