import { Expense } from '../types';

/**
 * Get the display name for an expense, prioritizing title over description
 * @param expense - The expense object
 * @returns The display name for the expense
 */
export const getExpenseDisplayName = (expense: Expense): string => {
  // First try to use the title
  if (expense.title && expense.title.trim() !== '') {
    return expense.title.trim();
  }
  
  // If no title, try to use the description
  if (expense.description && expense.description.trim() !== '') {
    return expense.description.trim();
  }
  
  // Fallback to "Untitled Expense"
  return 'Untitled Expense';
};

/**
 * Get a truncated display name for an expense (useful for lists)
 * @param expense - The expense object
 * @param maxLength - Maximum length before truncation (default: 50)
 * @returns The truncated display name
 */
export const getTruncatedExpenseDisplayName = (expense: Expense, maxLength: number = 50): string => {
  const displayName = getExpenseDisplayName(expense);
  
  if (displayName.length <= maxLength) {
    return displayName;
  }
  
  return displayName.substring(0, maxLength) + '...';
};
