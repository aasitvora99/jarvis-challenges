// TIMEZONE CONVERSION UTILITIES

/**
 * Helper function to check if a Date object is valid.
 */
export function isValidDate(d: Date | null | undefined): boolean {
  // Checks if 'd' is an instance of Date AND that its internal time is NOT NaN (Not a Number)
  return d instanceof Date && !isNaN(d.getTime());
}

/**
 * Helper function to ensure single digits are padded with a leading zero (ES5 compatible).
 */
function pad(num: number): string {
  return num < 10 ? '0' + num : String(num);
}

/**
 * Converts a UTC date to local timezone for display in datetime-local input
 * * @param utcDate - Date object in UTC timezone (from API)
 * @returns string in format "YYYY-MM-DDTHH:mm" in user's local timezone, or empty string if invalid.
 */
export function convertUTCToLocal(utcDate: Date): string {
  // Defensive check to avoid RangeError: Invalid time value
  if (!isValidDate(utcDate)) {
    return '';
  }
  
  // 1. Get the local timezone offset in minutes and convert to milliseconds.
  // The sign is: (Local Time - UTC). We subtract this offset from the UTC timestamp.
  const offsetMs = utcDate.getTimezoneOffset() * 60 * 1000;
  
  // 2. Adjust the UTC timestamp to find the equivalent local time timestamp.
  const localTimestamp = utcDate.getTime() - offsetMs;
  
  // 3. Create a new Date object based on the local timestamp.
  const localDate = new Date(localTimestamp);
  
  // 4. Format the date to the required "YYYY-MM-DDTHH:mm" string format.
  const year = localDate.getFullYear();
  const month = pad(localDate.getMonth() + 1); // getMonth() is 0-indexed
  const day = pad(localDate.getDate());
  const hours = pad(localDate.getHours());
  const minutes = pad(localDate.getMinutes());
  
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Converts local datetime input back to UTC for API submission
 * * @param localDatetimeString - String from datetime-local input (local timezone)
 * @returns Date object in UTC timezone (for API)
 */
export function convertLocalToUTC(localDatetimeString: string): Date {
  // 1. Create a Date object from the local string (interpreted as local time by JS).
  const tempDate = new Date(localDatetimeString);
  
  // 2. Get the local timezone offset in milliseconds.
  const offsetMs = tempDate.getTimezoneOffset() * 60 * 1000;
  
  // 3. Adjust the timestamp to the true UTC time.
  // We ADD the offset to the local timestamp to find the corresponding UTC moment.
  const utcTimestamp = tempDate.getTime() + offsetMs;
  
  // 4. Create and return the final Date object, which is correctly in UTC.
  return new Date(utcTimestamp);
}

/**
 * Helper function to format dates for display (for comparison, not core fix)
 */
export function formatDateForDisplay(date: Date): string {
  return date.toLocaleString();
}

/**
 * Test helper to check your implementation
 */
export function testTimezoneConversion() {
  console.log('🧪 Testing timezone conversion...');
  
  const testUTCDate = new Date('2025-12-15T14:00:00.000Z'); 

  if (!isValidDate(testUTCDate)) {
    console.error('❌ Test failed: hardcoded testUTCDate resulted in Invalid Date.');
    return;
  }
  
  console.log('User timezone offset (minutes):', new Date().getTimezoneOffset());
  console.log('Original UTC date:', testUTCDate.toISOString());
  console.log('Local display should be:', testUTCDate.toLocaleString());
  
  const localString = convertUTCToLocal(testUTCDate);
  console.log('convertUTCToLocal result:', localString);
  
  const backToUTC = convertLocalToUTC(localString);
  console.log('convertLocalToUTC result:', backToUTC.toISOString());
  
  // Verify round-trip conversion
  const matches = Math.abs(testUTCDate.getTime() - backToUTC.getTime()) < 1000; 
  console.log('✅ Round-trip conversion successful:', matches);
  
  if (!matches) {
    console.log('❌ Conversion failed! Original and final times don\'t match.');
    console.log('Expected:', testUTCDate.toISOString());
    console.log('Got:', backToUTC.toISOString());
  }
}