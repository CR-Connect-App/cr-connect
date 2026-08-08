import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import api from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import GlassCard from '../../components/GlassCard';
import RoleBadge from '../../components/RoleBadge';

export const SuperAdminDashboard = ({ defaultTab = 'hierarchy' }) => {
  const { colors, isDarkMode } = useTheme();
  const [stats, setStats] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [branches, setBranches] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Top mode: 'hierarchy' | 'announcements' | 'overview'
  const [mainTab, setMainTab] = useState(defaultTab);

  useEffect(() => {
    if (defaultTab) setMainTab(defaultTab);
  }, [defaultTab]);

  // Hierarchy Selection State
  const [selectedCollegeId, setSelectedCollegeId] = useState(null);
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [selectedDivisionId, setSelectedDivisionId] = useState(null);

  // Modals
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showDivisionModal, setShowDivisionModal] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showPromoteModal, setShowPromoteModal] = useState(false);
  const [assigningRep, setAssigningRep] = useState(null); // { divisionId, role }

  // Bulk Import State
  const [bulkStudentsList, setBulkStudentsList] = useState([]);
  const [rawCSVText, setRawCSVText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [bulkInputMode, setBulkInputMode] = useState('file'); // 'file' | 'paste'

  // Form states
  const [newCollege, setNewCollege] = useState({ name: '', code: '', city: '', state: '' });
  const [newBranch, setNewBranch] = useState({ collegeId: '', name: '', code: '', durationYears: 4 });
  const [newDivision, setNewDivision] = useState({ collegeId: '', branchId: '', name: '', semester: 4, academicYear: '2025-2026' });
  const [newSubject, setNewSubject] = useState({ name: '', code: '', semester: 4, facultyName: '', totalUnits: 5 });
  const [targetPromoteSemester, setTargetPromoteSemester] = useState(5);
  const [newStudent, setNewStudent] = useState({
    name: '',
    rollNo: '',
    srNo: '',
    dob: '',
    gender: 'unspecified',
    semester: 4,
  });

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    category: 'general',
    divisionId: '',
    isPinned: false,
    isEmergency: false,
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, collegesRes, branchesRes, divsRes, subsRes, studentsRes, annRes] =
        await Promise.all([
          api.get('/admin/stats').catch((err) => {
            console.warn('Failed to fetch /admin/stats:', err.message);
            return { data: {} };
          }),
          api.get('/admin/colleges').catch((err) => {
            console.warn('Failed to fetch /admin/colleges:', err.message);
            return { data: {} };
          }),
          api.get('/admin/branches').catch((err) => {
            console.warn('Failed to fetch /admin/branches:', err.message);
            return { data: {} };
          }),
          api.get('/admin/divisions').catch((err) => {
            console.warn('Failed to fetch /admin/divisions:', err.message);
            return { data: {} };
          }),
          api.get('/admin/subjects').catch((err) => {
            console.warn('Failed to fetch /admin/subjects:', err.message);
            return { data: {} };
          }),
          api.get('/admin/students').catch((err) => {
            console.warn('Failed to fetch /admin/students:', err.message);
            return { data: {} };
          }),
          api.get('/announcements').catch((err) => {
            console.warn('Failed to fetch /announcements:', err.message);
            return { data: {} };
          }),
        ]);

      const statsData = statsRes.data?.stats || statsRes.data?.data || null;
      const cList = collegesRes.data?.colleges || collegesRes.data?.data || [];
      const bList = branchesRes.data?.branches || branchesRes.data?.data || [];
      const dList = divsRes.data?.divisions || divsRes.data?.data || [];
      const sList = subsRes.data?.subjects || subsRes.data?.data || [];
      const stList = studentsRes.data?.students || studentsRes.data?.data || [];
      const aList = annRes.data?.announcements || annRes.data?.data || [];

      setStats(statsData);
      setColleges(cList);
      setBranches(bList);
      setDivisions(dList);
      setSubjects(sList);
      setStudents(stList);
      setAnnouncements(aList);

      // Auto-select first college if available and not selected
      if (cList.length > 0 && !selectedCollegeId) {
        const firstCId = cList[0]._id;
        setSelectedCollegeId(firstCId);

        const vBranches = bList.filter((b) => (b.collegeId?._id || b.collegeId) === firstCId);
        if (vBranches.length > 0) {
          const firstBId = vBranches[0]._id;
          setSelectedBranchId(firstBId);

          const vDivs = dList.filter((d) => (d.branchId?._id || d.branchId) === firstBId);
          if (vDivs.length > 0) {
            setSelectedDivisionId(vDivs[0]._id);
          }
        }
      }
    } catch (e) {
      console.error('Super Admin Fetch Error:', e);
    } finally {
      setLoading(false);
    }
  };

  // Filtered lists based on hierarchy selection
  const filteredBranches = branches.filter(
    (b) => (b.collegeId?._id || b.collegeId) === selectedCollegeId
  );
  const filteredDivisions = divisions.filter(
    (d) => (d.branchId?._id || d.branchId) === selectedBranchId
  );
  const currentDivision = divisions.find((d) => d._id === selectedDivisionId);
  const divisionStudents = students.filter(
    (s) => (s.divisionId?._id || s.divisionId) === selectedDivisionId
  );
  const semesterSubjects = subjects.filter(
    (sub) =>
      (sub.branchId?._id || sub.branchId) === selectedBranchId &&
      Number(sub.semester) === Number(currentDivision?.semester || 4)
  );

  // College Handlers
  const handleCreateCollege = async () => {
    if (!newCollege.name || !newCollege.code) {
      Alert.alert('Required', 'Please enter College Name and Code');
      return;
    }
    try {
      const res = await api.post('/admin/colleges', newCollege);
      if (res.data.success) {
        setShowCollegeModal(false);
        setNewCollege({ name: '', code: '', city: '', state: '' });
        fetchAdminData();
        Alert.alert('Success', 'College created successfully');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to create college');
    }
  };

  const handleDeleteCollege = async (collegeId) => {
    Alert.alert(
      'Confirm Delete',
      'Deleting this college will delete all branches, divisions, subjects, and students within it.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/admin/colleges/${collegeId}`);
              if (selectedCollegeId === collegeId) {
                setSelectedCollegeId(null);
                setSelectedBranchId(null);
                setSelectedDivisionId(null);
              }
              fetchAdminData();
            } catch (e) {
              Alert.alert('Error', e.response?.data?.message || 'Failed to delete college');
            }
          },
        },
      ]
    );
  };

  // Branch Handlers
  const handleCreateBranch = async () => {
    if (!selectedCollegeId) {
      Alert.alert('Selection Missing', 'Please select a College first');
      return;
    }
    if (!newBranch.name || !newBranch.code) {
      Alert.alert('Required', 'Please enter Branch Name and Code');
      return;
    }
    try {
      const res = await api.post('/admin/branches', {
        ...newBranch,
        collegeId: selectedCollegeId,
      });
      if (res.data.success) {
        setShowBranchModal(false);
        setNewBranch({ collegeId: '', name: '', code: '', durationYears: 4 });
        fetchAdminData();
        Alert.alert('Success', 'Branch created successfully');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to create branch');
    }
  };

  const handleDeleteBranch = async (branchId) => {
    Alert.alert(
      'Confirm Delete',
      'Deleting this branch will delete all divisions, subjects, and students within it.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/admin/branches/${branchId}`);
              if (selectedBranchId === branchId) {
                setSelectedBranchId(null);
                setSelectedDivisionId(null);
              }
              fetchAdminData();
            } catch (e) {
              Alert.alert('Error', e.response?.data?.message || 'Failed to delete branch');
            }
          },
        },
      ]
    );
  };

  // Division Handlers
  const handleCreateDivision = async () => {
    if (!selectedCollegeId || !selectedBranchId) {
      Alert.alert('Selection Missing', 'Please select College and Branch first');
      return;
    }
    if (!newDivision.name) {
      Alert.alert('Required', 'Please enter Division Name (e.g. A, B, C)');
      return;
    }
    try {
      const res = await api.post('/admin/divisions', {
        ...newDivision,
        collegeId: selectedCollegeId,
        branchId: selectedBranchId,
      });
      if (res.data.success) {
        setShowDivisionModal(false);
        setNewDivision({
          collegeId: '',
          branchId: '',
          name: '',
          semester: 4,
          academicYear: '2025-2026',
        });
        fetchAdminData();
        Alert.alert('Success', 'Division created successfully');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to create division');
    }
  };

  const handleDeleteDivision = async (divisionId) => {
    Alert.alert(
      'Confirm Delete',
      'Deleting this division will delete all student records and data within it.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/admin/divisions/${divisionId}`);
              if (selectedDivisionId === divisionId) {
                setSelectedDivisionId(null);
              }
              fetchAdminData();
            } catch (e) {
              Alert.alert('Error', e.response?.data?.message || 'Failed to delete division');
            }
          },
        },
      ]
    );
  };

  // Subject Handlers
  const handleCreateSubject = async () => {
    if (!selectedCollegeId || !selectedBranchId || !currentDivision) {
      Alert.alert('Selection Missing', 'Please select Division first');
      return;
    }
    if (!newSubject.name || !newSubject.code) {
      Alert.alert('Required', 'Please enter Subject Name and Code');
      return;
    }
    try {
      const res = await api.post('/admin/subjects', {
        ...newSubject,
        collegeId: selectedCollegeId,
        branchId: selectedBranchId,
        semester: currentDivision.semester,
      });
      if (res.data.success) {
        setShowSubjectModal(false);
        setNewSubject({ name: '', code: '', semester: 4, facultyName: '', totalUnits: 5 });
        fetchAdminData();
        Alert.alert('Success', 'Subject created successfully');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to create subject');
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this subject?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/admin/subjects/${subjectId}`);
            fetchAdminData();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete subject');
          }
        },
      },
    ]);
  };

  // Student Handlers & Bulk Import
  const parseCSVText = (text) => {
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
      firstLineLower.includes('student')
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

      let srNo = undefined;
      let rollNo = '';
      let studentName = '';

      if (cols.length >= 3) {
        if (/^\d+$/.test(cols[0])) {
          srNo = Number(cols[0]);
          rollNo = cols[1];
          studentName = cols.slice(2).join(' ');
        } else {
          rollNo = cols[0];
          studentName = cols[1];
          if (/^\d+$/.test(cols[2])) srNo = Number(cols[2]);
        }
      } else if (cols.length === 2) {
        if (/^\d+$/.test(cols[0]) && !/^\d+$/.test(cols[1])) {
          if (cols[1].length < 15 && /\d/.test(cols[1])) {
            srNo = Number(cols[0]);
            rollNo = cols[1];
            studentName = `Student ${rollNo}`;
          } else {
            srNo = Number(cols[0]);
            studentName = cols[1];
          }
        } else {
          rollNo = cols[0];
          studentName = cols[1];
        }
      } else if (cols.length === 1) {
        rollNo = cols[0];
        studentName = `Student ${rollNo}`;
      }

      const formattedRoll = rollNo.toUpperCase().trim();
      const formattedName = studentName.trim();

      if (formattedRoll && formattedName) {
        const isDuplicate = seenRolls.has(formattedRoll);
        seenRolls.add(formattedRoll);
        parsedList.push({
          srNo: srNo || parsedList.length + 1,
          rollNo: formattedRoll,
          studentName: formattedName,
          isDuplicate,
        });
      }
    }
    return parsedList;
  };

  const handlePickCSVFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'text/plain', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '*/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const file = result.assets[0];
      setUploadedFileName(file.name);

      if (Platform.OS === 'web' && file.file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target.result;
          setRawCSVText(text);
          const parsed = parseCSVText(text);
          setBulkStudentsList(parsed);
        };
        reader.readAsText(file.file);
      } else {
        const response = await fetch(file.uri);
        const text = await response.text();
        setRawCSVText(text);
        const parsed = parseCSVText(text);
        setBulkStudentsList(parsed);
      }
    } catch (err) {
      Alert.alert('File Read Notice', 'Could not open file directly. You can paste the CSV text into the text box below.');
    }
  };

  const handleDownloadCSVTemplate = () => {
    const templateCSV = `srNo,rollNo,studentName\n1,TY2627CPE001,PARAG PANKAJ JAIN\n2,TY2627CPE002,SANSKAR SATISH THORAT\n3,TY2627CPE003,ABHISHEK SUNIL KATE\n4,TY2627CPE004,JISHAN SALIM SHAIKH\n5,TY2627CPE005,ROHAN PRAKASH KADAM`;

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([templateCSV], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'cr_connect_students_template.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      Alert.alert('Template Downloaded', 'CSV Template "cr_connect_students_template.csv" has been downloaded.');
    } else {
      setRawCSVText(templateCSV);
      setBulkStudentsList(parseCSVText(templateCSV));
      Alert.alert('Sample Template Loaded', 'Sample template loaded into the editor with TY2627CPE example rows.');
    }
  };

  const handleBulkImportStudents = async () => {
    if (!selectedCollegeId || !selectedBranchId || !selectedDivisionId || !currentDivision) {
      Alert.alert('Selection Missing', 'Please select College, Branch, and Division');
      return;
    }
    if (!bulkStudentsList || bulkStudentsList.length === 0) {
      Alert.alert('No Students Found', 'Please choose a CSV file or paste valid student rows (srNo, rollNo, studentName).');
      return;
    }

    const validStudents = bulkStudentsList.filter((s) => !s.isDuplicate);
    if (validStudents.length === 0) {
      Alert.alert('Duplicate Rows', 'All students in the list appear to be duplicates.');
      return;
    }

    try {
      setIsImporting(true);
      const res = await api.post('/admin/students/bulk', {
        collegeId: selectedCollegeId,
        branchId: selectedBranchId,
        divisionId: selectedDivisionId,
        semester: currentDivision.semester,
        students: validStudents,
      });

      if (res.data.success) {
        setImportResult(res.data);
        setShowBulkImportModal(false);
        setShowCredentialsModal(true);
        setBulkStudentsList([]);
        setRawCSVText('');
        setUploadedFileName('');
        fetchAdminData();
      } else {
        Alert.alert('Import Failed', res.data.message || 'Could not import students');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to bulk import students');
    } finally {
      setIsImporting(false);
    }
  };

  const handleCopyCredentials = () => {
    if (!importResult?.students || importResult.students.length === 0) return;
    const header = `Sr. No.\tRoll No\tStudent Name\tDefault Password\tDivision\n`;
    const rows = importResult.students
      .map(
        (s) =>
          `${s.srNo || '-'}\t${s.rollNo}\t${s.name}\t${s.defaultPassword}\tDivision ${currentDivision?.name || ''}`
      )
      .join('\n');
    const fullText = header + rows;

    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullText);
      Alert.alert('Copied!', 'All student credentials copied to clipboard.');
    } else {
      Alert.alert('Credentials Ready', `Generated ${importResult.students.length} student logins with default passwords set to their Roll Number.`);
    }
  };

  const handleCreateStudent = async () => {
    if (!selectedCollegeId || !selectedBranchId || !selectedDivisionId) {
      Alert.alert('Selection Missing', 'Please select College, Branch, and Division');
      return;
    }
    if (!newStudent.name || !newStudent.rollNo) {
      Alert.alert('Required', 'Please enter Student Full Name and Roll Number');
      return;
    }
    try {
      const res = await api.post('/admin/students', {
        name: newStudent.name.trim(),
        rollNo: newStudent.rollNo.toUpperCase().trim(),
        srNo: newStudent.srNo ? Number(newStudent.srNo) : undefined,
        gender: newStudent.gender || 'unspecified',
        collegeId: selectedCollegeId,
        branchId: selectedBranchId,
        divisionId: selectedDivisionId,
        semester: currentDivision?.semester || 4,
      });
      if (res.data.success) {
        setShowStudentModal(false);
        setNewStudent({
          name: '',
          rollNo: '',
          srNo: '',
          dob: '',
          gender: 'unspecified',
          semester: currentDivision?.semester || 4,
        });
        fetchAdminData();
        Alert.alert(
          'Student Created',
          `Student "${newStudent.name.trim()}" added to Division ${currentDivision?.name}!\n\n🔑 Roll Number: ${newStudent.rollNo.toUpperCase().trim()}\n🔒 Default Password: ${newStudent.rollNo.toUpperCase().trim()}\n\n(Student will change password on first login)`
        );
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to create student');
    }
  };

  // Assign CR or LR
  const handleAssignRep = async (divisionId, studentId, roleType) => {
    try {
      const res = await api.post(`/admin/divisions/${divisionId}/assign-rep`, {
        studentId,
        roleType,
      });
      if (res.data.success) {
        setAssigningRep(null);
        fetchAdminData();
        Alert.alert('Success', `${roleType.toUpperCase()} assigned successfully!`);
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to assign representative');
    }
  };

  // Remove CR or LR
  const handleRemoveRep = async (divisionId, roleType) => {
    try {
      const res = await api.post(`/admin/divisions/${divisionId}/remove-rep`, {
        roleType,
      });
      if (res.data.success) {
        fetchAdminData();
        Alert.alert('Success', `${roleType.toUpperCase()} removed`);
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to remove representative');
    }
  };

  // Reset Student Password back to Roll Number
  const handleResetPassword = async (studentId) => {
    try {
      const res = await api.post(`/admin/students/${studentId}/reset-password`);
      if (res.data.success) {
        Alert.alert('Success', res.data.message || 'Password reset to default Roll Number');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to reset password');
    }
  };

  // Delete Student
  const handleDeleteStudent = async (studentId) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this student?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/admin/students/${studentId}`);
            fetchAdminData();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete student');
          }
        },
      },
    ]);
  };

  // Promote Division Semester
  const handlePromoteSemester = async () => {
    if (!selectedDivisionId || !targetPromoteSemester) return;
    try {
      const res = await api.post('/admin/divisions/promote', {
        divisionId: selectedDivisionId,
        targetSemester: targetPromoteSemester,
      });
      if (res.data.success) {
        setShowPromoteModal(false);
        fetchAdminData();
        Alert.alert('Semester Promoted', res.data.message || 'Division and students promoted successfully');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to promote semester');
    }
  };

  // Create Announcement
  const handleCreateAnnouncement = async () => {
    if (!newAnnouncement.title || !newAnnouncement.content) {
      Alert.alert('Required', 'Please enter Announcement Title and Content');
      return;
    }
    try {
      const res = await api.post('/announcements', {
        ...newAnnouncement,
        divisionId: newAnnouncement.divisionId || selectedDivisionId || undefined,
      });
      if (res.data.success) {
        setShowAnnouncementModal(false);
        setNewAnnouncement({
          title: '',
          content: '',
          category: 'general',
          divisionId: '',
          isPinned: false,
          isEmergency: false,
        });
        fetchAdminData();
        Alert.alert('Success', 'Announcement posted successfully');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to post announcement');
    }
  };

  // Delete Announcement
  const handleDeleteAnnouncement = async (annId) => {
    Alert.alert('Delete Announcement', 'Are you sure you want to delete this announcement?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/announcements/${annId}`);
            fetchAdminData();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete');
          }
        },
      },
    ]);
  };

  // Toggle Pin Announcement
  const handleTogglePinAnnouncement = async (annId) => {
    try {
      await api.put(`/announcements/${annId}/pin`);
      fetchAdminData();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to pin/unpin');
    }
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading Super Admin Console...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {/* Header Banner */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>⚡ Super Admin Console</Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>Platform Hierarchy, Classes, CR/LR & Announcements</Text>
        </View>
        <RoleBadge role="superadmin" />
      </View>

      {/* Main Mode Switcher */}
      <View style={[styles.mainTabs, { backgroundColor: colors.cardSecondary, borderColor: colors.border, borderWidth: 1 }]}>
        <TouchableOpacity
          style={[styles.mainTabBtn, mainTab === 'hierarchy' && [styles.mainTabBtnActive, { backgroundColor: colors.primary }]]}
          onPress={() => setMainTab('hierarchy')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="git-network-outline"
            size={18}
            color={mainTab === 'hierarchy' ? '#FFF' : colors.textSecondary}
          />
          <Text style={[styles.mainTabBtnText, { color: colors.textSecondary }, mainTab === 'hierarchy' && styles.mainTabBtnTextActive]}>
            Classes & Hierarchy
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mainTabBtn, mainTab === 'announcements' && [styles.mainTabBtnActive, { backgroundColor: colors.primary }]]}
          onPress={() => setMainTab('announcements')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="megaphone-outline"
            size={18}
            color={mainTab === 'announcements' ? '#FFF' : colors.textSecondary}
          />
          <Text style={[styles.mainTabBtnText, { color: colors.textSecondary }, mainTab === 'announcements' && styles.mainTabBtnTextActive]}>
            Announcements
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mainTabBtn, mainTab === 'overview' && [styles.mainTabBtnActive, { backgroundColor: colors.primary }]]}
          onPress={() => setMainTab('overview')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="bar-chart-outline"
            size={18}
            color={mainTab === 'overview' ? '#FFF' : colors.textSecondary}
          />
          <Text style={[styles.mainTabBtnText, { color: colors.textSecondary }, mainTab === 'overview' && styles.mainTabBtnTextActive]}>
            Stats & Analytics
          </Text>
        </TouchableOpacity>
      </View>

      {/* ============================================================ */}
      {/* TAB 1: ACADEMIC HIERARCHY SELECTOR & CLASS CONSOLE           */}
      {/* ============================================================ */}
      {mainTab === 'hierarchy' && (
        <View>
          {/* STEP 1: SELECT COLLEGE */}
          <View style={styles.hierarchySection}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.stepTitleRow}>
                <View style={[styles.stepNumberBadge, { backgroundColor: '#10B981' }]}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>SELECT COLLEGE ({colleges.length})</Text>
              </View>
              <TouchableOpacity style={[styles.addSmallBtn, { backgroundColor: '#10B981' }]} onPress={() => setShowCollegeModal(true)} activeOpacity={0.8}>
                <Ionicons name="add" size={16} color="#FFF" />
                <Text style={styles.addSmallBtnText}>+ College</Text>
              </TouchableOpacity>
            </View>

            {colleges.length === 0 ? (
              <GlassCard style={styles.emptyCard}>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No colleges registered yet. Tap "+ College" above.</Text>
              </GlassCard>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {colleges.map((c) => {
                  const isSelected = selectedCollegeId === c._id;
                  return (
                    <TouchableOpacity
                      key={c._id}
                      style={[
                        styles.hierarchyChip,
                        { backgroundColor: colors.cardSolid, borderColor: colors.border },
                        isSelected && [styles.hierarchyChipActiveEmerald, { backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.2)' : '#EAFBF1' }],
                      ]}
                      onPress={() => {
                        setSelectedCollegeId(c._id);
                        const vBranches = branches.filter((b) => (b.collegeId?._id || b.collegeId) === c._id);
                        if (vBranches.length > 0) {
                          setSelectedBranchId(vBranches[0]._id);
                          const vDivs = divisions.filter((d) => (d.branchId?._id || d.branchId) === vBranches[0]._id);
                          setSelectedDivisionId(vDivs.length > 0 ? vDivs[0]._id : null);
                        } else {
                          setSelectedBranchId(null);
                          setSelectedDivisionId(null);
                        }
                      }}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name="school"
                        size={18}
                        color={isSelected ? '#10B981' : '#10B981'}
                        style={{ marginRight: 6 }}
                      />
                      <View>
                        <Text style={[styles.hierarchyChipTitle, { color: colors.textPrimary }, isSelected && { color: isDarkMode ? '#FFF' : '#065F46', fontWeight: '800' }]}>
                          {c.name}
                        </Text>
                        <Text style={[styles.hierarchyChipSub, { color: colors.textMuted }]}>
                          {c.code} {c.city ? `• ${c.city}` : ''}
                        </Text>
                      </View>
                      {isSelected && (
                        <TouchableOpacity
                          style={{ marginLeft: 8 }}
                          onPress={() => handleDeleteCollege(c._id)}
                        >
                          <Ionicons name="trash-outline" size={14} color="#EF4444" />
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </View>

          {/* STEP 2: SELECT BRANCH */}
          {selectedCollegeId && (
            <View style={styles.hierarchySection}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.stepTitleRow}>
                  <View style={[styles.stepNumberBadge, { backgroundColor: '#3B82F6' }]}>
                    <Text style={styles.stepNumberText}>2</Text>
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>SELECT BRANCH / DEPT ({filteredBranches.length})</Text>
                </View>
                <TouchableOpacity style={[styles.addSmallBtn, { backgroundColor: '#3B82F6' }]} onPress={() => setShowBranchModal(true)} activeOpacity={0.8}>
                  <Ionicons name="add" size={16} color="#FFF" />
                  <Text style={styles.addSmallBtnText}>+ Branch</Text>
                </TouchableOpacity>
              </View>

              {filteredBranches.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No branches in this college yet. Tap "+ Branch" to create one.</Text>
                </GlassCard>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                  {filteredBranches.map((b) => {
                    const isSelected = selectedBranchId === b._id;
                    return (
                      <TouchableOpacity
                        key={b._id}
                        style={[
                          styles.hierarchyChip,
                          { backgroundColor: colors.cardSolid, borderColor: colors.border },
                          isSelected && [styles.hierarchyChipActiveBlue, { backgroundColor: isDarkMode ? 'rgba(59, 130, 246, 0.2)' : '#EFF6FF' }],
                        ]}
                        onPress={() => {
                          setSelectedBranchId(b._id);
                          const vDivs = divisions.filter((d) => (d.branchId?._id || d.branchId) === b._id);
                          setSelectedDivisionId(vDivs.length > 0 ? vDivs[0]._id : null);
                        }}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name="git-network"
                          size={18}
                          color={isSelected ? '#3B82F6' : '#3B82F6'}
                          style={{ marginRight: 6 }}
                        />
                        <View>
                          <Text style={[styles.hierarchyChipTitle, { color: colors.textPrimary }, isSelected && { color: isDarkMode ? '#FFF' : '#1E40AF', fontWeight: '800' }]}>
                            {b.name}
                          </Text>
                          <Text style={[styles.hierarchyChipSub, { color: colors.textMuted }]}>
                            {b.code} • {b.durationYears || 4} Yrs
                          </Text>
                        </View>
                        {isSelected && (
                          <TouchableOpacity
                            style={{ marginLeft: 8 }}
                            onPress={() => handleDeleteBranch(b._id)}
                          >
                            <Ionicons name="trash-outline" size={14} color="#EF4444" />
                          </TouchableOpacity>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          )}

          {/* STEP 3: SELECT DIVISION / CLASS */}
          {selectedBranchId && (
            <View style={styles.hierarchySection}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.stepTitleRow}>
                  <View style={[styles.stepNumberBadge, { backgroundColor: '#8B5CF6' }]}>
                    <Text style={styles.stepNumberText}>3</Text>
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>SELECT DIVISION / CLASS ({filteredDivisions.length})</Text>
                </View>
                <TouchableOpacity style={[styles.addSmallBtn, { backgroundColor: '#8B5CF6' }]} onPress={() => setShowDivisionModal(true)} activeOpacity={0.8}>
                  <Ionicons name="add" size={16} color="#FFF" />
                  <Text style={styles.addSmallBtnText}>+ Division</Text>
                </TouchableOpacity>
              </View>

              {filteredDivisions.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No divisions created in this branch yet. Tap "+ Division" to create one.</Text>
                </GlassCard>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                  {filteredDivisions.map((d) => {
                    const isSelected = selectedDivisionId === d._id;
                    return (
                      <TouchableOpacity
                        key={d._id}
                        style={[
                          styles.hierarchyChip,
                          { backgroundColor: colors.cardSolid, borderColor: colors.border },
                          isSelected && [styles.hierarchyChipActivePurple, { backgroundColor: isDarkMode ? 'rgba(139, 92, 246, 0.2)' : '#F5F3FF' }],
                        ]}
                        onPress={() => setSelectedDivisionId(d._id)}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name="grid"
                          size={18}
                          color={isSelected ? '#8B5CF6' : '#8B5CF6'}
                          style={{ marginRight: 6 }}
                        />
                        <View>
                          <Text style={[styles.hierarchyChipTitle, { color: colors.textPrimary }, isSelected && { color: isDarkMode ? '#FFF' : '#5B21B6', fontWeight: '800' }]}>
                            Division {d.name}
                          </Text>
                          <Text style={[styles.hierarchyChipSub, { color: colors.textMuted }]}>
                            Sem {d.semester} • {d.academicYear}
                          </Text>
                        </View>
                        {isSelected && (
                          <TouchableOpacity
                            style={{ marginLeft: 8 }}
                            onPress={() => handleDeleteDivision(d._id)}
                          >
                            <Ionicons name="trash-outline" size={14} color="#EF4444" />
                          </TouchableOpacity>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          )}

          {/* STEP 4: DIVISION CONSOLE (CR, LR, SUBJECTS & STUDENTS) */}
          {selectedDivisionId && currentDivision ? (
            <View style={styles.divisionConsoleContainer}>
              {/* Active Class Header */}
              <GlassCard style={styles.divisionConsoleHeader}>
                <View style={styles.divisionHeaderInfo}>
                  <Text style={[styles.divisionConsoleTitle, { color: colors.textPrimary }]}>
                    {currentDivision.branchId?.name || 'Branch'} — Division {currentDivision.name}
                  </Text>
                  <Text style={[styles.divisionConsoleSubtitle, { color: colors.textSecondary }]}>
                    Semester {currentDivision.semester} • Academic Year {currentDivision.academicYear}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.promotePill}
                  onPress={() => {
                    setTargetPromoteSemester(Number(currentDivision.semester) + 1);
                    setShowPromoteModal(true);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="trending-up" size={14} color="#10B981" />
                  <Text style={styles.promotePillText}>Promote Sem</Text>
                </TouchableOpacity>
              </GlassCard>

              {/* 👑 CR & LR LEADERSHIP SECTION */}
              <Text style={[styles.subSectionTitle, { color: colors.textSecondary }]}>👑 CLASS & LADIES REPRESENTATIVES (CR & LR)</Text>
              <View style={styles.repsContainer}>
                {/* CR Card */}
                <GlassCard style={[styles.repCard, { borderColor: 'rgba(245, 158, 11, 0.4)' }]}>
                  <View style={styles.repCardHeader}>
                    <View style={styles.repTitleRow}>
                      <Ionicons name="ribbon" size={20} color="#F59E0B" />
                      <Text style={styles.repRoleTitle}>Class Representative (CR)</Text>
                    </View>
                    {currentDivision.crId && (
                      <TouchableOpacity onPress={() => handleRemoveRep(currentDivision._id, 'cr')}>
                        <Text style={styles.removeRepText}>Remove</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {currentDivision.crId ? (
                    <View style={styles.repAssignedBox}>
                      <View style={styles.repAvatarCircle}>
                        <Text style={styles.repAvatarText}>
                          {currentDivision.crId.name ? currentDivision.crId.name[0].toUpperCase() : 'C'}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.repAssignedName, { color: colors.textPrimary }]}>{currentDivision.crId.name}</Text>
                        <Text style={[styles.repAssignedMeta, { color: colors.textSecondary }]}>Roll: {currentDivision.crId.rollNo}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.changeRepBtn}
                        onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'cr' })}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.changeRepBtnText}>Change</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.assignRepEmptyBtn}
                      onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'cr' })}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="person-add" size={16} color="#F59E0B" />
                      <Text style={styles.assignRepEmptyBtnText}>+ Assign Class Representative (CR)</Text>
                    </TouchableOpacity>
                  )}
                </GlassCard>

                {/* LR Card */}
                <GlassCard style={[styles.repCard, { borderColor: 'rgba(236, 72, 153, 0.4)' }]}>
                  <View style={styles.repCardHeader}>
                    <View style={styles.repTitleRow}>
                      <Ionicons name="heart" size={20} color="#EC4899" />
                      <Text style={[styles.repRoleTitle, { color: '#F472B6' }]}>
                        Ladies Representative (LR)
                      </Text>
                    </View>
                    {currentDivision.lrId && (
                      <TouchableOpacity onPress={() => handleRemoveRep(currentDivision._id, 'lr')}>
                        <Text style={styles.removeRepText}>Remove</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {currentDivision.lrId ? (
                    <View style={styles.repAssignedBox}>
                      <View style={[styles.repAvatarCircle, { backgroundColor: '#EC4899' }]}>
                        <Text style={styles.repAvatarText}>
                          {currentDivision.lrId.name ? currentDivision.lrId.name[0].toUpperCase() : 'L'}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.repAssignedName, { color: colors.textPrimary }]}>{currentDivision.lrId.name}</Text>
                        <Text style={[styles.repAssignedMeta, { color: colors.textSecondary }]}>Roll: {currentDivision.lrId.rollNo}</Text>
                      </View>
                      <TouchableOpacity
                        style={[styles.changeRepBtn, { backgroundColor: 'rgba(236, 72, 153, 0.2)' }]}
                        onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'lr' })}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.changeRepBtnText, { color: '#F472B6' }]}>Change</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.assignRepEmptyBtn, { borderColor: 'rgba(236, 72, 153, 0.4)' }]}
                      onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'lr' })}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="person-add" size={16} color="#EC4899" />
                      <Text style={[styles.assignRepEmptyBtnText, { color: '#F472B6' }]}>
                        + Assign Ladies Representative (LR)
                      </Text>
                    </TouchableOpacity>
                  )}
                </GlassCard>
              </View>

              {/* 📚 SUBJECTS MANAGEMENT FOR THIS SEMESTER */}
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.subSectionTitle, { color: colors.textSecondary }]}>
                  📚 SUBJECTS FOR SEMESTER {currentDivision.semester} ({semesterSubjects.length})
                </Text>
                <TouchableOpacity style={[styles.addSmallBtn, { backgroundColor: '#EC4899' }]} onPress={() => setShowSubjectModal(true)} activeOpacity={0.8}>
                  <Ionicons name="add" size={16} color="#FFF" />
                  <Text style={styles.addSmallBtnText}>+ Subject</Text>
                </TouchableOpacity>
              </View>

              {semesterSubjects.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    No subjects added for Sem {currentDivision.semester} yet. (e.g. DBMS, ADS, Software Eng, Java). Tap "+ Subject" above.
                  </Text>
                </GlassCard>
              ) : (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  {semesterSubjects.map((subj) => (
                    <GlassCard key={subj._id} style={styles.subjectCard}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.subjectCode}>{subj.code}</Text>
                        <Text style={[styles.subjectName, { color: colors.textPrimary }]}>{subj.name}</Text>
                        {subj.facultyName ? (
                          <Text style={[styles.subjectFaculty, { color: colors.textMuted }]}>Prof. {subj.facultyName}</Text>
                        ) : null}
                      </View>
                      <TouchableOpacity onPress={() => handleDeleteSubject(subj._id)}>
                        <Ionicons name="trash-outline" size={14} color="#EF4444" />
                      </TouchableOpacity>
                    </GlassCard>
                  ))}
                </View>
              )}

              {/* 👥 STUDENTS IN THIS CLASS */}
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.subSectionTitle, { color: colors.textSecondary }]}>
                  👥 STUDENT ROSTER ({divisionStudents.length})
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <TouchableOpacity
                    style={[styles.addSmallBtn, { backgroundColor: '#10B981' }]}
                    onPress={() => {
                      setBulkStudentsList([]);
                      setRawCSVText('');
                      setUploadedFileName('');
                      setShowBulkImportModal(true);
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="cloud-upload" size={15} color="#FFF" />
                    <Text style={styles.addSmallBtnText}>Bulk Import</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.addSmallBtn, { backgroundColor: colors.primary }]}
                    onPress={() => setShowStudentModal(true)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="person-add" size={15} color="#FFF" />
                    <Text style={styles.addSmallBtnText}>+ Add Student</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {divisionStudents.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    No students added in this division yet. Tap "+ Add Student" to create student logins.
                  </Text>
                </GlassCard>
              ) : (
                divisionStudents.map((student) => (
                  <GlassCard key={student._id} style={styles.studentCard}>
                    <View style={styles.studentCardHeader}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={[styles.studentName, { color: colors.textPrimary }]}>{student.name}</Text>
                          <Text style={[styles.rollBadge, { backgroundColor: colors.cardSecondary, color: colors.textSecondary }]}>{student.rollNo}</Text>
                        </View>
                        <Text style={[styles.studentMeta, { color: colors.textMuted }]}>
                          Default Pass: {student.rollNo} • Gender: {student.gender} • Sem {student.semester}
                        </Text>
                      </View>
                      <RoleBadge role={student.role} size="sm" />
                    </View>

                    {/* Student Quick Action Buttons */}
                    <View style={[styles.studentActionsRow, { borderTopColor: colors.border }]}>
                      {student.role !== 'cr' && (
                        <TouchableOpacity
                          style={[styles.studentActionPill, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                          onPress={() => handleAssignRep(currentDivision._id, student._id, 'cr')}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="ribbon" size={14} color="#F59E0B" />
                          <Text style={[styles.studentActionPillText, { color: '#F59E0B' }]}>Set CR</Text>
                        </TouchableOpacity>
                      )}

                      {student.role !== 'lr' && student.gender === 'female' && (
                        <TouchableOpacity
                          style={[styles.studentActionPill, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                          onPress={() => handleAssignRep(currentDivision._id, student._id, 'lr')}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="heart" size={14} color="#EC4899" />
                          <Text style={[styles.studentActionPillText, { color: '#EC4899' }]}>Set LR</Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={[styles.studentActionPill, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                        onPress={() => handleResetPassword(student._id)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="key-outline" size={14} color="#3B82F6" />
                        <Text style={[styles.studentActionPillText, { color: '#3B82F6' }]}>Reset Pass</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.studentActionPill, { backgroundColor: colors.cardSecondary, borderColor: 'rgba(239, 68, 68, 0.3)' }]}
                        onPress={() => handleDeleteStudent(student._id)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="trash-outline" size={14} color="#EF4444" />
                        <Text style={[styles.studentActionPillText, { color: '#EF4444' }]}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </GlassCard>
                ))
              )}
            </View>
          ) : (
            <GlassCard style={styles.emptyCard}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Please select a Division above to manage its CR, LR, Subjects, and Student Roster.
              </Text>
            </GlassCard>
          )}
        </View>
      )}

      {/* ============================================================ */}
      {/* TAB 2: OFFICIAL ANNOUNCEMENTS MANAGEMENT                     */}
      {/* ============================================================ */}
      {mainTab === 'announcements' && (
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>OFFICIAL ANNOUNCEMENTS ({announcements.length})</Text>
            <TouchableOpacity style={[styles.addSmallBtn, { backgroundColor: colors.primary }]} onPress={() => setShowAnnouncementModal(true)} activeOpacity={0.8}>
              <Ionicons name="add" size={16} color="#FFF" />
              <Text style={styles.addSmallBtnText}>+ Post Notice</Text>
            </TouchableOpacity>
          </View>

          {announcements.length === 0 ? (
            <GlassCard style={styles.emptyCard}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No announcements posted yet. Tap "+ Post Notice" to broadcast one.</Text>
            </GlassCard>
          ) : (
            announcements.map((ann) => (
              <GlassCard key={ann._id} style={styles.announcementCard}>
                <View style={styles.announcementHeader}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      {ann.isEmergency && (
                        <View style={styles.emergencyTag}>
                          <Text style={styles.emergencyTagText}>EMERGENCY</Text>
                        </View>
                      )}
                      {ann.isPinned && (
                        <View style={styles.pinnedTag}>
                          <Ionicons name="pin" size={12} color="#F59E0B" />
                          <Text style={styles.pinnedTagText}>PINNED</Text>
                        </View>
                      )}
                      <Text style={styles.annCategoryPill}>{ann.category.toUpperCase()}</Text>
                    </View>
                    <Text style={[styles.annTitle, { color: colors.textPrimary }]}>{ann.title}</Text>
                  </View>
                </View>

                <Text style={[styles.annContent, { color: colors.textSecondary }]}>{ann.content}</Text>

                <View style={[styles.annFooter, { borderTopColor: colors.border }]}>
                  <Text style={[styles.annDate, { color: colors.textMuted }]}>
                    🕒 {new Date(ann.createdAt).toLocaleDateString()} • {ann.divisionId?.name ? `Div ${ann.divisionId.name}` : 'All Divisions'}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity onPress={() => handleTogglePinAnnouncement(ann._id)}>
                      <Ionicons
                        name={ann.isPinned ? 'pin' : 'pin-outline'}
                        size={18}
                        color={ann.isPinned ? '#F59E0B' : colors.textSecondary}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteAnnouncement(ann._id)}>
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </GlassCard>
            ))
          )}
        </View>
      )}

      {/* ============================================================ */}
      {/* TAB 3: OVERVIEW & SYSTEM STATS                               */}
      {/* ============================================================ */}
      {mainTab === 'overview' && (
        <View>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>SYSTEM OVERVIEW & ANALYTICS</Text>
          <View style={styles.statsGrid}>
            <GlassCard style={styles.statCard}>
              <Ionicons name="school" size={24} color="#10B981" />
              <Text style={[styles.statNumber, { color: colors.textPrimary }]}>{stats?.colleges || colleges.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Colleges</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="git-network" size={24} color="#3B82F6" />
              <Text style={[styles.statNumber, { color: colors.textPrimary }]}>{stats?.branches || branches.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Branches</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="grid" size={24} color="#8B5CF6" />
              <Text style={[styles.statNumber, { color: colors.textPrimary }]}>{stats?.divisions || divisions.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Divisions</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="book" size={24} color="#EC4899" />
              <Text style={[styles.statNumber, { color: colors.textPrimary }]}>{subjects.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Subjects</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="people" size={24} color="#06B6D4" />
              <Text style={[styles.statNumber, { color: colors.textPrimary }]}>{stats?.students || students.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Students</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="ribbon" size={24} color="#F59E0B" />
              <Text style={[styles.statNumber, { color: colors.textPrimary }]}>{stats?.crs || 0}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>CRs</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="heart" size={24} color="#F472B6" />
              <Text style={[styles.statNumber, { color: colors.textPrimary }]}>{stats?.lrs || 0}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>LRs</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="document-text" size={24} color="#10B981" />
              <Text style={[styles.statNumber, { color: colors.textPrimary }]}>{stats?.notes || 0}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Notes Uploaded</Text>
            </GlassCard>
          </View>
        </View>
      )}

      {/* ============================================================ */}
      {/* MODALS SECTION                                               */}
      {/* ============================================================ */}

      {/* MODAL: ASSIGN CR / LR */}
      <Modal visible={!!assigningRep} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}
        >
          <View style={[styles.modalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: assigningRep?.role === 'cr' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(236, 72, 153, 0.15)' }]}>
                <Ionicons
                  name={assigningRep?.role === 'cr' ? 'ribbon' : 'heart'}
                  size={20}
                  color={assigningRep?.role === 'cr' ? '#F59E0B' : '#EC4899'}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  Assign {assigningRep?.role === 'cr' ? 'Class Representative (CR)' : 'Ladies Representative (LR)'}
                </Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                  Select a student from Division {currentDivision?.name}:
                </Text>
              </View>
            </View>

            <ScrollView style={{ maxHeight: 320, marginVertical: 10 }}>
              {divisionStudents
                .filter((s) => assigningRep?.role !== 'lr' || s.gender === 'female')
                .map((student) => (
                  <TouchableOpacity
                    key={student._id}
                    style={[styles.studentSelectRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                    onPress={() => handleAssignRep(assigningRep.divisionId, student._id, assigningRep.role)}
                    activeOpacity={0.7}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.studentSelectName, { color: colors.textPrimary }]}>{student.name}</Text>
                      <Text style={[styles.studentSelectMeta, { color: colors.textSecondary }]}>
                        Roll: {student.rollNo} • Gender: {student.gender}
                      </Text>
                    </View>
                    <Ionicons name="checkmark-circle-outline" size={24} color={colors.primary} />
                  </TouchableOpacity>
                ))}
              {divisionStudents.filter((s) => assigningRep?.role !== 'lr' || s.gender === 'female').length === 0 && (
                <Text style={[styles.emptyText, { color: colors.textSecondary, marginVertical: 20 }]}>
                  {assigningRep?.role === 'lr'
                    ? 'No female students found in this division to assign as LR. Please add female students first.'
                    : 'No students found in this division. Please add students first.'}
                </Text>
              )}
            </ScrollView>

            <TouchableOpacity
              style={[styles.cancelModalBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => setAssigningRep(null)}
              activeOpacity={0.8}
            >
              <Text style={[styles.cancelModalText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MODAL: ADD COLLEGE */}
      <Modal visible={showCollegeModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}
        >
          <View style={[styles.modalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                <Ionicons name="school" size={20} color="#10B981" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Add New College</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>Register an institution on CR Connect</Text>
              </View>
            </View>

            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="College Name (e.g. DY Patil, PCCOE, MIT-WPU)"
              placeholderTextColor={colors.textMuted}
              value={newCollege.name}
              onChangeText={(t) => setNewCollege({ ...newCollege, name: t })}
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Code (e.g. DYPCOE, PCCOE)"
              placeholderTextColor={colors.textMuted}
              value={newCollege.code}
              onChangeText={(t) => setNewCollege({ ...newCollege, code: t })}
              autoCapitalize="characters"
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="City (e.g. Pune, Mumbai)"
              placeholderTextColor={colors.textMuted}
              value={newCollege.city}
              onChangeText={(t) => setNewCollege({ ...newCollege, city: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleCreateCollege}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>Save College</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => setShowCollegeModal(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MODAL: ADD BRANCH */}
      <Modal visible={showBranchModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}
        >
          <View style={[styles.modalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
                <Ionicons name="git-network" size={20} color="#3B82F6" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Add Branch / Department</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>Add academic department under selected college</Text>
              </View>
            </View>

            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Branch Name (e.g. Computer Engineering)"
              placeholderTextColor={colors.textMuted}
              value={newBranch.name}
              onChangeText={(t) => setNewBranch({ ...newBranch, name: t })}
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Code (e.g. COMP, IT, MECH, ENTC)"
              placeholderTextColor={colors.textMuted}
              value={newBranch.code}
              onChangeText={(t) => setNewBranch({ ...newBranch, code: t })}
              autoCapitalize="characters"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: '#3B82F6' }]}
                onPress={handleCreateBranch}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>Save Branch</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => setShowBranchModal(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MODAL: ADD DIVISION */}
      <Modal visible={showDivisionModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}
        >
          <View style={[styles.modalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: 'rgba(139, 92, 246, 0.15)' }]}>
                <Ionicons name="grid" size={20} color="#8B5CF6" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Add Class Division</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>Create class section for students and CR/LR</Text>
              </View>
            </View>

            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Division Name (e.g. A, B, C, D)"
              placeholderTextColor={colors.textMuted}
              value={newDivision.name}
              onChangeText={(t) => setNewDivision({ ...newDivision, name: t })}
              autoCapitalize="characters"
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Semester (e.g. 4)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={String(newDivision.semester)}
              onChangeText={(t) => setNewDivision({ ...newDivision, semester: Number(t) || 1 })}
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Academic Year (e.g. 2025-2026)"
              placeholderTextColor={colors.textMuted}
              value={newDivision.academicYear}
              onChangeText={(t) => setNewDivision({ ...newDivision, academicYear: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: '#8B5CF6' }]}
                onPress={handleCreateDivision}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>Save Division</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => setShowDivisionModal(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MODAL: ADD SUBJECT */}
      <Modal visible={showSubjectModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}
        >
          <View style={[styles.modalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: 'rgba(236, 72, 153, 0.15)' }]}>
                <Ionicons name="book" size={20} color="#EC4899" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Add Subject</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>Semester {currentDivision?.semester} curriculum</Text>
              </View>
            </View>

            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Subject Name (e.g. Database Management Systems)"
              placeholderTextColor={colors.textMuted}
              value={newSubject.name}
              onChangeText={(t) => setNewSubject({ ...newSubject, name: t })}
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Subject Code (e.g. DBMS, ADS, SE, JAVA)"
              placeholderTextColor={colors.textMuted}
              value={newSubject.code}
              onChangeText={(t) => setNewSubject({ ...newSubject, code: t })}
              autoCapitalize="characters"
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Faculty / Professor Name"
              placeholderTextColor={colors.textMuted}
              value={newSubject.facultyName}
              onChangeText={(t) => setNewSubject({ ...newSubject, facultyName: t })}
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Total Units / Modules (Default: 5)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={String(newSubject.totalUnits)}
              onChangeText={(t) => setNewSubject({ ...newSubject, totalUnits: Number(t) || 5 })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: '#EC4899' }]}
                onPress={handleCreateSubject}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>Save Subject</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => setShowSubjectModal(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MODAL: PROMOTE SEMESTER */}
      <Modal visible={showPromoteModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}
        >
          <View style={[styles.modalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                <Ionicons name="trending-up" size={20} color="#10B981" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Promote Semester</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                  Division {currentDivision?.name} (Current: Sem {currentDivision?.semester})
                </Text>
              </View>
            </View>

            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Target Semester (e.g. 5)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={String(targetPromoteSemester)}
              onChangeText={(t) => setTargetPromoteSemester(Number(t) || 1)}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handlePromoteSemester}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>Confirm Promotion</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => setShowPromoteModal(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MODAL: ADD STUDENT (SINGLE) */}
      <Modal visible={showStudentModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}
        >
          <View style={[styles.modalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: 'rgba(90, 75, 218, 0.15)' }]}>
                <Ionicons name="person-add" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Add Student to Class</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                  Division {currentDivision?.name} • Semester {currentDivision?.semester}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.studentInfoBanner,
                {
                  backgroundColor: isDarkMode ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.08)',
                  borderColor: isDarkMode ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.2)',
                },
              ]}
            >
              <Text style={{ color: isDarkMode ? '#93C5FD' : '#1D4ED8', fontSize: 12, lineHeight: 17 }}>
                ℹ️ <Text style={{ fontWeight: '700' }}>Default Password</Text> will be set to the student's <Text style={{ fontWeight: '700' }}>Roll Number</Text>. On first login, the student must change it.
              </Text>
            </View>

            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Roll Call Sr. No (e.g. 1)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={newStudent.srNo}
              onChangeText={(t) => setNewStudent({ ...newStudent, srNo: t })}
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Roll Number (e.g. TY2627CPE001)"
              placeholderTextColor={colors.textMuted}
              value={newStudent.rollNo}
              onChangeText={(t) => setNewStudent({ ...newStudent, rollNo: t })}
              autoCapitalize="characters"
            />
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Student Full Name (e.g. PARAG PANKAJ JAIN)"
              placeholderTextColor={colors.textMuted}
              value={newStudent.name}
              onChangeText={(t) => setNewStudent({ ...newStudent, name: t })}
            />

            {/* Gender Selector (Optional) */}
            <View style={styles.genderContainer}>
              <TouchableOpacity
                style={[
                  styles.genderBtn,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  newStudent.gender === 'male' && styles.genderBtnActiveMale,
                ]}
                onPress={() => setNewStudent({ ...newStudent, gender: 'male' })}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.genderBtnText,
                    { color: colors.textPrimary },
                    newStudent.gender === 'male' && styles.genderBtnTextActive,
                  ]}
                >
                  👦 Male
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderBtn,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  newStudent.gender === 'female' && styles.genderBtnActiveFemale,
                ]}
                onPress={() => setNewStudent({ ...newStudent, gender: 'female' })}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.genderBtnText,
                    { color: colors.textPrimary },
                    newStudent.gender === 'female' && styles.genderBtnTextActive,
                  ]}
                >
                  👧 Female
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                onPress={handleCreateStudent}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>Add Student</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => setShowStudentModal(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MODAL: BULK IMPORT STUDENTS */}
      <Modal visible={showBulkImportModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}
        >
          <View style={[styles.bulkModalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                <Ionicons name="cloud-upload" size={20} color="#10B981" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>📥 Bulk Import Students</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                  Add multiple students to the selected division from CSV / Excel list
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowBulkImportModal(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 500 }} showsVerticalScrollIndicator={false}>
              {/* 1. Destination Hierarchy Breadcrumb */}
              <View style={[styles.bulkHierarchyCard, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
                <Text style={[styles.bulkHierarchyTitle, { color: colors.primary }]}>🎯 Target Destination</Text>
                <View style={styles.hierarchyTree}>
                  <View style={styles.hierarchyTreeRow}>
                    <Text style={styles.hierarchyTreeEmoji}>🏛️</Text>
                    <Text style={[styles.hierarchyTreeText, { color: colors.textPrimary, fontWeight: '700' }]}>
                      {currentCollege?.name || 'Selected College'}
                    </Text>
                  </View>
                  <Text style={[styles.hierarchyArrow, { color: colors.textMuted }]}>↓</Text>
                  <View style={styles.hierarchyTreeRow}>
                    <Text style={styles.hierarchyTreeEmoji}>🏢</Text>
                    <Text style={[styles.hierarchyTreeText, { color: colors.textPrimary, fontWeight: '600' }]}>
                      {currentBranch?.name || 'Selected Branch'} ({currentBranch?.code || ''})
                    </Text>
                  </View>
                  <Text style={[styles.hierarchyArrow, { color: colors.textMuted }]}>↓</Text>
                  <View style={styles.hierarchyTreeRow}>
                    <Text style={styles.hierarchyTreeEmoji}>🎓</Text>
                    <Text style={[styles.hierarchyTreeText, { color: colors.textPrimary, fontWeight: '600' }]}>
                      Semester {currentDivision?.semester || 4}
                    </Text>
                  </View>
                  <Text style={[styles.hierarchyArrow, { color: colors.textMuted }]}>↓</Text>
                  <View style={styles.hierarchyTreeRow}>
                    <Text style={styles.hierarchyTreeEmoji}>🏷️</Text>
                    <Text style={[styles.hierarchyTreeText, { color: colors.textPrimary, fontWeight: '800' }]}>
                      Division {currentDivision?.name || 'A'} ({currentDivision?.academicYear || '2026-2027'})
                    </Text>
                  </View>
                </View>
              </View>

              {/* 2. Format Requirements Notice */}
              <View style={[styles.bulkFormatCard, { backgroundColor: isDarkMode ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)', borderColor: isDarkMode ? 'rgba(59, 130, 246, 0.25)' : 'rgba(59, 130, 246, 0.15)' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <Ionicons name="document-text" size={16} color="#3B82F6" />
                  <Text style={[styles.bulkFormatTitle, { color: isDarkMode ? '#93C5FD' : '#1D4ED8' }]}>
                    📋 Required File Format (CSV / Excel)
                  </Text>
                </View>
                <Text style={[styles.bulkFormatBody, { color: colors.textSecondary }]}>
                  Your CSV or Excel sheet should have exactly these columns:
                </Text>

                <View style={[styles.csvExampleBox, { backgroundColor: isDarkMode ? '#0F172A' : '#F1F5F9', borderColor: colors.border }]}>
                  <Text style={[styles.csvExampleHeader, { color: colors.primary }]}>srNo,rollNo,studentName</Text>
                  <Text style={[styles.csvExampleLine, { color: colors.textPrimary }]}>1,TY2627CPE001,PARAG PANKAJ JAIN</Text>
                  <Text style={[styles.csvExampleLine, { color: colors.textPrimary }]}>2,TY2627CPE002,SANSKAR SATISH THORAT</Text>
                  <Text style={[styles.csvExampleLine, { color: colors.textPrimary }]}>3,TY2627CPE003,ABHISHEK SUNIL KATE</Text>
                </View>

                <View style={styles.bulkRulesList}>
                  <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>• <Text style={{ fontWeight: '700', color: colors.textPrimary }}>srNo, rollNo, studentName</Text> header required.</Text>
                  <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>• One student per row, matching official roll-call.</Text>
                  <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>• <Text style={{ fontWeight: '700', color: colors.textPrimary }}>No DOB or Gender</Text> needed.</Text>
                  <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>• Default password is set to <Text style={{ fontWeight: '700', color: colors.textPrimary }}>Roll Number</Text> (forced change on 1st login).</Text>
                  <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>• Destination hierarchy above is automatically assigned.</Text>
                </View>
              </View>

              {/* 3. Actions: Download Template & Choose File */}
              <View style={styles.bulkActionButtonsRow}>
                <TouchableOpacity
                  style={[styles.bulkActionButton, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                  onPress={handleDownloadCSVTemplate}
                  activeOpacity={0.8}
                >
                  <Ionicons name="download-outline" size={16} color={colors.primary} />
                  <Text style={[styles.bulkActionButtonText, { color: colors.primary }]}>Download Template</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.bulkActionButton, { backgroundColor: colors.primary, borderColor: colors.primary }]}
                  onPress={handlePickCSVFile}
                  activeOpacity={0.8}
                >
                  <Ionicons name="folder-open" size={16} color="#FFF" />
                  <Text style={[styles.bulkActionButtonText, { color: '#FFF' }]}>Choose CSV File</Text>
                </TouchableOpacity>
              </View>

              {/* File / Paste Mode Switcher */}
              <View style={[styles.bulkTabContainer, { backgroundColor: colors.cardSecondary }]}>
                <TouchableOpacity
                  style={[styles.bulkTabBtn, bulkInputMode === 'file' && { backgroundColor: colors.cardSolid, borderColor: colors.border, borderWidth: 1 }]}
                  onPress={() => setBulkInputMode('file')}
                >
                  <Text style={[styles.bulkTabBtnText, { color: bulkInputMode === 'file' ? colors.primary : colors.textMuted }]}>
                    📄 Uploaded File {uploadedFileName ? `(${uploadedFileName})` : ''}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.bulkTabBtn, bulkInputMode === 'paste' && { backgroundColor: colors.cardSolid, borderColor: colors.border, borderWidth: 1 }]}
                  onPress={() => setBulkInputMode('paste')}
                >
                  <Text style={[styles.bulkTabBtnText, { color: bulkInputMode === 'paste' ? colors.primary : colors.textMuted }]}>
                    ✍️ Paste CSV Text
                  </Text>
                </TouchableOpacity>
              </View>

              {bulkInputMode === 'paste' && (
                <View style={{ marginBottom: 12 }}>
                  <TextInput
                    style={[
                      styles.csvTextInput,
                      {
                        backgroundColor: colors.cardSecondary,
                        borderColor: colors.border,
                        color: colors.textPrimary,
                      },
                    ]}
                    multiline
                    numberOfLines={6}
                    placeholder="Paste CSV rows here:&#10;srNo,rollNo,studentName&#10;1,TY2627CPE001,PARAG PANKAJ JAIN&#10;2,TY2627CPE002,SANSKAR SATISH THORAT"
                    placeholderTextColor={colors.textMuted}
                    value={rawCSVText}
                    onChangeText={(t) => {
                      setRawCSVText(t);
                      setBulkStudentsList(parseCSVText(t));
                    }}
                  />
                </View>
              )}

              {/* 4. Live Preview Table */}
              {bulkStudentsList.length > 0 && (
                <View style={[styles.bulkPreviewContainer, { borderColor: colors.border }]}>
                  <View style={styles.bulkPreviewHeaderRow}>
                    <Text style={[styles.bulkPreviewTitle, { color: colors.textPrimary }]}>
                      👥 Parsed Student Roster ({bulkStudentsList.length})
                    </Text>
                    <View style={styles.bulkBadgeValid}>
                      <Text style={styles.bulkBadgeValidText}>
                        {bulkStudentsList.filter((s) => !s.isDuplicate).length} Valid
                      </Text>
                    </View>
                  </View>

                  <ScrollView nestedScrollEnabled style={{ maxHeight: 200 }}>
                    {bulkStudentsList.map((item, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.bulkPreviewRow,
                          {
                            backgroundColor: idx % 2 === 0 ? colors.cardSecondary : 'transparent',
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <Text style={[styles.bulkColSr, { color: colors.textMuted }]}>{item.srNo || idx + 1}</Text>
                        <Text style={[styles.bulkColRoll, { color: colors.primary }]}>{item.rollNo}</Text>
                        <Text style={[styles.bulkColName, { color: colors.textPrimary }]} numberOfLines={1}>
                          {item.studentName}
                        </Text>
                        {item.isDuplicate ? (
                          <Text style={styles.bulkDupBadge}>Duplicate</Text>
                        ) : (
                          <Text style={styles.bulkReadyBadge}>Ready</Text>
                        )}
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: bulkStudentsList.length > 0 ? '#10B981' : colors.cardSecondary,
                    opacity: bulkStudentsList.length > 0 ? 1 : 0.5,
                  },
                ]}
                onPress={handleBulkImportStudents}
                disabled={bulkStudentsList.length === 0 || isImporting}
                activeOpacity={0.8}
              >
                {isImporting ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={styles.saveBtnText}>
                    🚀 Confirm & Import ({bulkStudentsList.filter((s) => !s.isDuplicate).length} Students)
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => setShowBulkImportModal(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MODAL: BULK IMPORT CREDENTIALS & RESULTS */}
      <Modal visible={showCredentialsModal} transparent animationType="fade">
        <View style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.bulkModalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                <Ionicons name="checkmark-circle" size={22} color="#10B981" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>🎉 Bulk Import Successful!</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                  {importResult?.message || `Successfully created student accounts.`}
                </Text>
              </View>
            </View>

            {/* Results Statistics */}
            <View style={styles.bulkResultStatRow}>
              <View style={[styles.bulkStatCard, { backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.15)' : 'rgba(16, 185, 129, 0.1)' }]}>
                <Text style={[styles.bulkStatNum, { color: '#10B981' }]}>{importResult?.importedCount || 0}</Text>
                <Text style={[styles.bulkStatLabel, { color: '#10B981' }]}>Imported</Text>
              </View>
              <View style={[styles.bulkStatCard, { backgroundColor: isDarkMode ? 'rgba(245, 158, 11, 0.15)' : 'rgba(245, 158, 11, 0.1)' }]}>
                <Text style={[styles.bulkStatNum, { color: '#F59E0B' }]}>{importResult?.skippedCount || 0}</Text>
                <Text style={[styles.bulkStatLabel, { color: '#F59E0B' }]}>Skipped (Existing)</Text>
              </View>
              <View style={[styles.bulkStatCard, { backgroundColor: isDarkMode ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)' }]}>
                <Text style={[styles.bulkStatNum, { color: '#EF4444' }]}>{importResult?.errorCount || 0}</Text>
                <Text style={[styles.bulkStatLabel, { color: '#EF4444' }]}>Invalid</Text>
              </View>
            </View>

            {/* Credentials Roster Table */}
            <View style={[styles.bulkCredentialsCard, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
              <View style={styles.bulkCredHeaderRow}>
                <Text style={[styles.bulkCredTitle, { color: colors.textPrimary }]}>
                  🔑 Student Login Credentials
                </Text>
                <TouchableOpacity
                  style={[styles.copyCredBtn, { backgroundColor: colors.primary }]}
                  onPress={handleCopyCredentials}
                  activeOpacity={0.8}
                >
                  <Ionicons name="copy-outline" size={14} color="#FFF" />
                  <Text style={styles.copyCredBtnText}>Copy All</Text>
                </TouchableOpacity>
              </View>

              <ScrollView nestedScrollEnabled style={{ maxHeight: 220 }}>
                {importResult?.students?.map((s, idx) => (
                  <View
                    key={s._id || idx}
                    style={[
                      styles.credRow,
                      {
                        backgroundColor: idx % 2 === 0 ? colors.cardSolid : 'transparent',
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.credColSr, { color: colors.textMuted }]}>{s.srNo || idx + 1}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.credColName, { color: colors.textPrimary }]}>{s.name}</Text>
                      <Text style={[styles.credColMeta, { color: colors.textMuted }]}>
                        Roll: <Text style={{ color: colors.primary, fontWeight: '700' }}>{s.rollNo}</Text> • Pass:{' '}
                        <Text style={{ color: '#10B981', fontWeight: '700' }}>{s.defaultPassword}</Text>
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                onPress={() => setShowCredentialsModal(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL: POST OFFICIAL ANNOUNCEMENT */}
      <Modal visible={showAnnouncementModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.modalOverlay, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' }]}
        >
          <View style={[styles.modalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconBadge, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                <Ionicons name="megaphone" size={20} color="#F59E0B" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Post Official Notice</Text>
                <Text style={[styles.modalSub, { color: colors.textSecondary }]}>Broadcast announcements to students</Text>
              </View>
            </View>

            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Announcement Title"
              placeholderTextColor={colors.textMuted}
              value={newAnnouncement.title}
              onChangeText={(t) => setNewAnnouncement({ ...newAnnouncement, title: t })}
            />
            <TextInput
              style={[
                styles.modalInput,
                {
                  height: 90,
                  textAlignVertical: 'top',
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="Notice Content / Details..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newAnnouncement.content}
              onChangeText={(t) => setNewAnnouncement({ ...newAnnouncement, content: t })}
            />

            {/* Category selection */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Category:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 6 }}>
              {['general', 'exam', 'holiday', 'submission', 'workshop', 'placement'].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                    newAnnouncement.category === cat && [styles.catChipActive, { backgroundColor: colors.primary, borderColor: colors.primary }],
                  ]}
                  onPress={() => setNewAnnouncement({ ...newAnnouncement, category: cat })}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      { color: colors.textSecondary },
                      newAnnouncement.category === cat && { color: '#FFF', fontWeight: '800' },
                    ]}
                  >
                    {cat.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Toggles */}
            <View style={{ flexDirection: 'row', gap: 10, marginVertical: 8 }}>
              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  newAnnouncement.isPinned && [styles.toggleBtnActive, { backgroundColor: '#F59E0B', borderColor: '#F59E0B' }],
                ]}
                onPress={() => setNewAnnouncement({ ...newAnnouncement, isPinned: !newAnnouncement.isPinned })}
              >
                <Ionicons name="pin" size={16} color={newAnnouncement.isPinned ? '#FFF' : colors.textSecondary} />
                <Text style={{ color: newAnnouncement.isPinned ? '#FFF' : colors.textSecondary, marginLeft: 4, fontWeight: '700', fontSize: 12 }}>
                  Pin Notice
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  newAnnouncement.isEmergency && [styles.toggleBtnActive, { backgroundColor: '#EF4444', borderColor: '#EF4444' }],
                ]}
                onPress={() => setNewAnnouncement({ ...newAnnouncement, isEmergency: !newAnnouncement.isEmergency })}
              >
                <Ionicons name="alert-circle" size={16} color={newAnnouncement.isEmergency ? '#FFF' : colors.textSecondary} />
                <Text style={{ color: newAnnouncement.isEmergency ? '#FFF' : colors.textSecondary, marginLeft: 4, fontWeight: '700', fontSize: 12 }}>
                  Emergency Alert
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                onPress={handleCreateAnnouncement}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>Broadcast Notice</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => setShowAnnouncementModal(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 60,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  headerSub: {
    fontSize: 12,
    marginTop: 2,
  },
  mainTabs: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  mainTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  mainTabBtnActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  mainTabBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  mainTabBtnTextActive: {
    color: '#FFF',
    fontWeight: '800',
  },
  hierarchySection: {
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepNumberBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  subSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginVertical: 10,
  },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  addSmallBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
  },
  chipsScroll: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  hierarchyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 10,
  },
  hierarchyChipActiveEmerald: {
    borderColor: '#10B981',
    borderWidth: 1.5,
  },
  hierarchyChipActiveBlue: {
    borderColor: '#3B82F6',
    borderWidth: 1.5,
  },
  hierarchyChipActivePurple: {
    borderColor: '#8B5CF6',
    borderWidth: 1.5,
  },
  hierarchyChipTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  hierarchyChipSub: {
    fontSize: 11,
    marginTop: 2,
  },
  divisionConsoleContainer: {
    marginTop: 10,
  },
  divisionConsoleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#8B5CF6',
  },
  divisionHeaderInfo: {
    flex: 1,
  },
  divisionConsoleTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  divisionConsoleSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  promotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  promotePillText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
  },
  repsContainer: {
    gap: 10,
    marginBottom: 12,
  },
  repCard: {
    padding: 14,
    borderWidth: 1,
  },
  repCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  repTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  repRoleTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F59E0B',
  },
  removeRepText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },
  repAssignedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  repAvatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  repAvatarText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  repAssignedName: {
    fontSize: 15,
    fontWeight: '700',
  },
  repAssignedMeta: {
    fontSize: 12,
  },
  changeRepBtn: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  changeRepBtnText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '700',
  },
  assignRepEmptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(245, 158, 11, 0.4)',
    borderRadius: 8,
    gap: 6,
  },
  assignRepEmptyBtnText: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '700',
  },
  subjectCard: {
    width: '48%',
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
  },
  subjectCode: {
    fontSize: 13,
    fontWeight: '800',
    color: '#3B82F6',
  },
  subjectName: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  subjectFaculty: {
    fontSize: 10,
    marginTop: 2,
  },
  studentCard: {
    padding: 12,
    marginBottom: 8,
  },
  studentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  studentName: {
    fontSize: 15,
    fontWeight: '700',
  },
  rollBadge: {
    fontSize: 11,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: '600',
  },
  studentMeta: {
    fontSize: 12,
    marginTop: 4,
  },
  studentActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    borderTopWidth: 1,
    paddingTop: 8,
    flexWrap: 'wrap',
  },
  studentActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  studentActionPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  announcementCard: {
    padding: 14,
    marginBottom: 10,
  },
  announcementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  emergencyTag: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  emergencyTagText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  pinnedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  pinnedTagText: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '800',
  },
  annCategoryPill: {
    color: '#3B82F6',
    fontSize: 10,
    fontWeight: '800',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  annTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },
  annContent: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  annFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 8,
  },
  annDate: {
    fontSize: 11,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  statCard: {
    width: '48%',
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  // Modals Styling
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  modalIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  modalSub: {
    fontSize: 12,
    marginTop: 2,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 10,
  },
  studentInfoBanner: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  genderBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderBtnActiveMale: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  genderBtnActiveFemale: {
    backgroundColor: '#EC4899',
    borderColor: '#EC4899',
  },
  genderBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  genderBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 4,
  },
  catChip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 6,
  },
  catChipActive: {
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  toggleBtnActive: {
    borderWidth: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  saveBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  cancelBtn: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  studentSelectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  studentSelectName: {
    fontSize: 14,
    fontWeight: '700',
  },
  studentSelectMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  cancelModalBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  cancelModalText: {
    fontSize: 14,
    fontWeight: '700',
  },
  // Bulk Import Modal Custom Styles
  bulkModalCard: {
    width: '100%',
    maxWidth: 580,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
  },
  bulkHierarchyCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  bulkHierarchyTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  hierarchyTree: {
    paddingLeft: 4,
  },
  hierarchyTreeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hierarchyTreeEmoji: {
    fontSize: 14,
  },
  hierarchyTreeText: {
    fontSize: 13,
  },
  hierarchyArrow: {
    fontSize: 12,
    marginLeft: 18,
    marginVertical: 1,
  },
  bulkFormatCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  bulkFormatTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  bulkFormatBody: {
    fontSize: 12,
    marginBottom: 8,
  },
  csvExampleBox: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  csvExampleHeader: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 3,
  },
  csvExampleLine: {
    fontSize: 11,
    opacity: 0.9,
  },
  bulkRulesList: {
    gap: 3,
  },
  bulkRuleItem: {
    fontSize: 11,
    lineHeight: 16,
  },
  bulkActionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  bulkActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  bulkActionButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  bulkTabContainer: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
    marginBottom: 10,
    gap: 4,
  },
  bulkTabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulkTabBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  csvTextInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 12,
    height: 100,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  bulkPreviewContainer: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 14,
  },
  bulkPreviewHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  bulkPreviewTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  bulkBadgeValid: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  bulkBadgeValidText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '800',
  },
  bulkPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 8,
  },
  bulkColSr: {
    width: 28,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  bulkColRoll: {
    width: 120,
    fontSize: 12,
    fontWeight: '800',
  },
  bulkColName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  bulkReadyBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  bulkDupBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  // Result & Credentials Modal
  bulkResultStatRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  bulkStatCard: {
    flex: 1,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulkStatNum: {
    fontSize: 20,
    fontWeight: '900',
  },
  bulkStatLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  bulkCredentialsCard: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 14,
  },
  bulkCredHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  bulkCredTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  copyCredBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  copyCredBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  credRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 10,
  },
  credColSr: {
    width: 24,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  credColName: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  credColMeta: {
    fontSize: 11,
  },
});

export default SuperAdminDashboard;

