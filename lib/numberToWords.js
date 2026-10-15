const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
];

function twoDigits(n) {
  if (n < 20) return ONES[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${TENS[tens]}${ones ? ' ' + ONES[ones] : ''}`;
}

function threeDigits(n, useAnd = false) {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  if (hundred && rest) return `${ONES[hundred]} Hundred${useAnd ? ' and' : ''} ${twoDigits(rest)}`;
  if (hundred) return `${ONES[hundred]} Hundred`;
  return twoDigits(rest);
}

/** Converts a whole-rupee amount into Indian-numbering words (crore/lakh/thousand). */
export function numberToIndianWords(amount) {
  const n = Math.round(Number(amount) || 0);
  if (n === 0) return 'Zero Rupees Only';

  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const hundred = n % 1000;

  // "and" only joins the hundred/tens/ones of the final (lowest-magnitude) group.
  const segments = [];
  if (crore) segments.push(`${threeDigits(crore)} Crore`);
  if (lakh) segments.push(`${threeDigits(lakh)} Lakh`);
  if (thousand) segments.push(`${threeDigits(thousand)} Thousand`);
  if (hundred) segments.push(threeDigits(hundred, true));

  return `${segments.join(' ')} Rupees Only`;
}
