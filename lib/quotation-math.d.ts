export function toCents(value:string):bigint;
export function lineCents(quantity:string,unitPrice:string):bigint;
export function fromCents(value:bigint):string;
export function calculateMilestoneCents(total:bigint):[bigint,bigint,bigint];
export function calculateQuotationCents(items:{quantity:string;unitPrice:string}[],discount:string,tax:string):{subtotal:bigint;discount:bigint;tax:bigint;total:bigint};
