import * as XLSX from 'xlsx';
import { Platform } from 'react-native';

/**
 * Normalize and validate gender
 * Allowed: Male, Female, Other
 */
export const normalizeGender = (raw) => {
  if (!raw || typeof raw !== 'string') {
    return { gender: '', isValid: false, normalized: '' };
  }
  const clean = raw.trim().toLowerCase();
  if (['male', 'm', 'm.', 'boy', 'man'].includes(clean)) {
    return { gender: 'Male', isValid: true, normalized: 'male' };
  }
  if (['female', 'f', 'f.', 'girl', 'woman'].includes(clean)) {
    return { gender: 'Female', isValid: true, normalized: 'female' };
  }
  if (['other', 'others', 'o', 'non-binary', 'transgender'].includes(clean)) {
    return { gender: 'Other', isValid: true, normalized: 'other' };
  }
  return { gender: raw.trim(), isValid: false, normalized: clean };
};

/**
 * Normalize a single row from CSV / Excel sheet
 */
export const normalizeStudentRow = (rawRow, rowIndex, seenRolls) => {
  let srNo = undefined;
  let rollNo = '';
  let studentName = '';
  let rawGender = '';

  if (Array.isArray(rawRow)) {
    // Array format: [srNo, rollNo, studentName, gender] or [rollNo, studentName, gender]
    if (rawRow.length >= 4) {
      if (/^\d+$/.test(String(rawRow[0]).trim())) {
        srNo = Number(rawRow[0]);
        rollNo = String(rawRow[1] || '').trim();
        studentName = String(rawRow[2] || '').trim();
        rawGender = String(rawRow[3] || '').trim();
      } else {
        rollNo = String(rawRow[0] || '').trim();
        studentName = String(rawRow[1] || '').trim();
        rawGender = String(rawRow[2] || '').trim();
        if (/^\d+$/.test(String(rawRow[3]).trim())) srNo = Number(rawRow[3]);
      }
    } else if (rawRow.length === 3) {
      if (/^\d+$/.test(String(rawRow[0]).trim())) {
        srNo = Number(rawRow[0]);
        rollNo = String(rawRow[1] || '').trim();
        studentName = String(rawRow[2] || '').trim();
      } else {
        rollNo = String(rawRow[0] || '').trim();
        studentName = String(rawRow[1] || '').trim();
        rawGender = String(rawRow[2] || '').trim();
      }
    } else if (rawRow.length === 2) {
      rollNo = String(rawRow[0] || '').trim();
      studentName = String(rawRow[1] || '').trim();
    }
  } else if (typeof rawRow === 'object' && rawRow !== null) {
    // Object with headers format
    const keys = Object.keys(rawRow);

    for (const key of keys) {
      const cleanKey = key.trim().toLowerCase().replace(/[\s._-]/g, '');
      const val = rawRow[key];

      if (['srno', 'sr', 'sno', 'serialno', 'serial'].includes(cleanKey)) {
        srNo = Number(val);
      } else if (['rollno', 'roll', 'rollnumber', 'registrationno', 'prn'].includes(cleanKey)) {
        rollNo = String(val || '').trim();
      } else if (['studentname', 'name', 'fullname', 'nameofstudent'].includes(cleanKey)) {
        studentName = String(val || '').trim();
      } else if (['gender', 'sex', 'gendertype'].includes(cleanKey)) {
        rawGender = String(val || '').trim();
      }
    }
  }

  const formattedRoll = rollNo.toUpperCase().trim();
  const formattedName = studentName.trim();
  const genderResult = normalizeGender(rawGender);

  const errors = [];
  if (!formattedRoll) errors.push('Missing Roll Number');
  if (!formattedName) errors.push('Missing Student Name');
  if (!genderResult.isValid) {
    errors.push(
      rawGender
        ? `Invalid Gender "${rawGender}" (Must be Male, Female, or Other)`
        : 'Gender is required (Male, Female, Other)'
    );
  }

  const isDuplicate = formattedRoll ? seenRolls.has(formattedRoll) : false;
  if (formattedRoll) seenRolls.add(formattedRoll);

  if (isDuplicate) {
    errors.push('Duplicate Roll Number in this list');
  }

  return {
    srNo: srNo || rowIndex + 1,
    rollNo: formattedRoll,
    studentName: formattedName,
    gender: genderResult.gender,
    rawGender: rawGender || 'Missing',
    isValidGender: genderResult.isValid,
    isDuplicate,
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Parse an Excel Workbook (ArrayBuffer / Base64 / Binary)
 */
export const parseExcelWorkbook = (workbook) => {
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return [];

  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '', raw: false });

  const parsedList = [];
  const seenRolls = new Set();

  for (let i = 0; i < rows.length; i++) {
    const parsed = normalizeStudentRow(rows[i], i, seenRolls);
    // Ignore completely empty rows
    if (parsed.rollNo || parsed.studentName || parsed.gender) {
      parsedList.push(parsed);
    }
  }

  return parsedList;
};

/**
 * Parse CSV, TSV, or raw text lines
 */
export const parseCSVorText = (text) => {
  if (!text || typeof text !== 'string') return [];
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return [];

  let startIndex = 0;
  const firstLineLower = lines[0].toLowerCase();
  if (
    firstLineLower.includes('roll') ||
    firstLineLower.includes('name') ||
    firstLineLower.includes('sr') ||
    firstLineLower.includes('student') ||
    firstLineLower.includes('gender')
  ) {
    startIndex = 1;
  }

  const parsedList = [];
  const seenRolls = new Set();

  for (let i = startIndex; i < lines.length; i++) {
    const rawLine = lines[i];
    let cols = [];
    if (rawLine.includes('\t')) {
      cols = rawLine.split('\t');
    } else if (rawLine.includes('|')) {
      cols = rawLine.split('|');
    } else if (rawLine.includes(',')) {
      cols = rawLine.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
    } else {
      cols = rawLine.split(/\s{2,}/);
    }

    cols = cols.map((c) => c.replace(/^["']|["']$/g, '').trim()).filter(Boolean);
    if (cols.length === 0) continue;

    const parsed = normalizeStudentRow(cols, parsedList.length, seenRolls);
    if (parsed.rollNo || parsed.studentName || parsed.gender) {
      parsedList.push(parsed);
    }
  }

  return parsedList;
};

/**
 * Generates Excel (.xlsx) Template for Student Import
 */
export const generateExcelTemplateBuffer = () => {
  const wsData = [
    ['Sr. No.', 'Roll No', 'Student Name', 'Gender'],
    [1, 'TY2627CPE001', 'PARAG PANKAJ JAIN', 'Male'],
    [2, 'TY2627CPE002', 'SANSKAR SATISH THORAT', 'Male'],
    [3, 'TY2627CPE003', 'ABHISHEK SUNIL KATE', 'Male'],
    [4, 'TY2627CPE004', 'JISHAN SALIM SHAIKH', 'Male'],
    [5, 'TY2627CPE005', 'ROHAN PRAKASH KADAM', 'Male'],
  ];

  const ws = XLSX.utils.aoa_to_sheet(wsData);
  // Set column widths
  ws['!cols'] = [{ wch: 8 }, { wch: 18 }, { wch: 28 }, { wch: 12 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Student Roster');

  return XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
};

/**
 * Generates CSV Template string
 */
export const generateCSVTemplateString = () => {
  return `srNo,rollNo,studentName,gender
1,TY2627CPE001,PARAG PANKAJ JAIN,Male
2,TY2627CPE002,SANSKAR SATISH THORAT,Male
3,TY2627CPE003,ABHISHEK SUNIL KATE,Male
4,TY2627CPE004,JISHAN SALIM SHAIKH,Male
5,TY2627CPE005,ROHAN PRAKASH KADAM,Male`;
};
