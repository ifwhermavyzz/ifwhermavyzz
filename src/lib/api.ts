import { GOOGLE_APPS_SCRIPT_URL } from './config';

export interface GoogleAppsScriptPayload {
  type: string;
  del1Name: string;
  del1Mobile: string;
  del1Email: string;
  del1Inst: string;
  del1Grade: string;
  del1Age: string;
  del1PrevExp: string;
  del1Ref: string;
  del2Name: string;
  del2Mobile: string;
  del2Email: string;
  del2Inst: string;
  del2Grade: string;
  del2Age: string;
  del3Name: string;
  del3Mobile: string;
  del3Email: string;
  del3Inst: string;
  del3Grade: string;
  del3Age: string;
  pref1: string;
  pref2: string;
  utr: string;
}

/** A leading apostrophe makes Google Sheets store the value as plain text. */
function asSheetText(value: string): string {
  return value ? `'${value}` : '';
}

export async function submitRegistration(payload: GoogleAppsScriptPayload): Promise<void> {
  const body: GoogleAppsScriptPayload = {
    ...payload,
    del1Mobile: asSheetText(payload.del1Mobile),
    del2Mobile: asSheetText(payload.del2Mobile),
    del3Mobile: asSheetText(payload.del3Mobile),
  };

  await fetch(GOOGLE_APPS_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(body),
  });
}
