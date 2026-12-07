export const EARLY_BIRD_ACTIVE = true;

export const REGISTRATION_FEES = {
  single: {
    regular: 2000,
    earlyBird: 1800,
  },
  double: {
    amount: 3600,
    unit: 'per team',
  },
  triple: {
    amount: 5400,
    unit: 'per team',
  },
} as const;

export type DelegationFeeKey = keyof typeof REGISTRATION_FEES;

export interface DelegationFeeDisplay {
  currentAmount: number;
  struckAmount: number | null;
  unit: string | null;
  isEarlyBird: boolean;
}

export function getDelegationFeeDisplay(tab: DelegationFeeKey): DelegationFeeDisplay {
  if (tab === 'single') {
    if (EARLY_BIRD_ACTIVE) {
      return {
        currentAmount: REGISTRATION_FEES.single.earlyBird,
        struckAmount: REGISTRATION_FEES.single.regular,
        unit: null,
        isEarlyBird: true,
      };
    }
    return {
      currentAmount: REGISTRATION_FEES.single.regular,
      struckAmount: null,
      unit: null,
      isEarlyBird: false,
    };
  }

  const teamFee = REGISTRATION_FEES[tab];
  return {
    currentAmount: teamFee.amount,
    struckAmount: null,
    unit: teamFee.unit,
    isEarlyBird: false,
  };
}
