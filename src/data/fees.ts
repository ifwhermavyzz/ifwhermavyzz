export const EARLY_BIRD_ACTIVE = true;
export const EARLY_BIRD_END_LABEL = 'Stage 1 ends 1 Jan 2027';

export const STAGE_LABELS = {
  stage1: 'Stage 1 · Recruit',
  stage2: 'Stage 2 · Infiltrate',
  stage3Note: 'Stage 3 · Launch: final seats, announced later',
} as const;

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
  stageLabel: string;
}

export function getDelegationFeeDisplay(tab: DelegationFeeKey): DelegationFeeDisplay {
  if (tab === 'single') {
    if (EARLY_BIRD_ACTIVE) {
      return {
        currentAmount: REGISTRATION_FEES.single.earlyBird,
        struckAmount: REGISTRATION_FEES.single.regular,
        unit: null,
        isEarlyBird: true,
        stageLabel: STAGE_LABELS.stage1,
      };
    }
    return {
      currentAmount: REGISTRATION_FEES.single.regular,
      struckAmount: null,
      unit: null,
      isEarlyBird: false,
      stageLabel: STAGE_LABELS.stage2,
    };
  }

  const teamFee = REGISTRATION_FEES[tab];
  return {
    currentAmount: teamFee.amount,
    struckAmount: null,
    unit: teamFee.unit,
    isEarlyBird: false,
    stageLabel: STAGE_LABELS.stage2,
  };
}
