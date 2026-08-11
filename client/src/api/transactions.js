import apiClient from "./client";

export function listTransactions({ account, category, type, from, to } = {}) {
  return apiClient
    .get("/transactions", { params: { account, category, type, from, to } })
    .then((res) => res.data);
}

export function createTransaction({
  account,
  toAccount,
  amount,
  type,
  description,
  category,
  date,
  isRecurring,
  notes,
}) {
  return apiClient
    .post("/transactions", { account, toAccount, amount, type, description, category, date, isRecurring, notes })
    .then((res) => res.data);
}

export function updateTransaction(
  id,
  { account, toAccount, amount, type, description, category, date, isRecurring, notes },
) {
  return apiClient
    .put(`/transactions/${id}`, {
      account,
      toAccount,
      amount,
      type,
      description,
      category,
      date,
      isRecurring,
      notes,
    })
    .then((res) => res.data);
}

export function deleteTransaction(id) {
  return apiClient.delete(`/transactions/${id}`).then((res) => res.data);
}
