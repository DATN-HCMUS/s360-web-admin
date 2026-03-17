const PASSWORD_COLORS = {
  poor: '#f44336',
  weak: '#ff9800',
  normal: '#ffc107',
  good: '#4caf50',
  strong: '#2e7d32'
} as const;

// has number
const hasNumber = (input: string) => /[0-9]/.test(input);

// has mix of small and capitals
const hasMixed = (input: string) => /[a-z]/.test(input) && /[A-Z]/.test(input);

// has special chars
const hasSpecial = (input: string) => /[!#@$%^&*)(+=._-]/.test(input);

// set color based on password strength
export const strengthColor = (count: number): { label: string; color: string } => {
  if (count < 2) return { label: 'Poor', color: PASSWORD_COLORS.poor };
  if (count < 3) return { label: 'Weak', color: PASSWORD_COLORS.weak };
  if (count < 4) return { label: 'Normal', color: PASSWORD_COLORS.normal };
  if (count < 5) return { label: 'Good', color: PASSWORD_COLORS.good };
  if (count < 6) return { label: 'Strong', color: PASSWORD_COLORS.strong };
  return { label: 'Poor', color: PASSWORD_COLORS.poor };
};

// password strength indicator
export const strengthIndicator = (input: string): number => {
  let strengths = 0;
  if (input.length > 5) strengths += 1;
  if (input.length > 7) strengths += 1;
  if (hasNumber(input)) strengths += 1;
  if (hasSpecial(input)) strengths += 1;
  if (hasMixed(input)) strengths += 1;
  return strengths;
};

