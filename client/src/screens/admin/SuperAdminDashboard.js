import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import api from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import RoleBadge from '../../components/RoleBadge';

// Modular Styles
import { adminStyles as styles } from './styles/adminStyles';

// Modular Modals
import AddCollegeModal from './modals/AddCollegeModal';
import AddBranchModal from './modals/AddBranchModal';
import AddDivisionModal from './modals/AddDivisionModal';
import AddSubjectModal from './modals/AddSubjectModal';
import AddStudentModal from './modals/AddStudentModal';
import BulkImportModal from './modals/BulkImportModal';
import CredentialsModal from './modals/CredentialsModal';
import AssignRepModal from './modals/AssignRepModal';
import AnnouncementModal from './modals/AnnouncementModal';
import PromoteSemesterModal from './modals/PromoteSemesterModal';

// Modular Tabs
import HierarchyTab from './components/HierarchyTab';
import AnnouncementsTab from './components/AnnouncementsTab';
import OverviewTab from './components/OverviewTab';

// Student Import Utilities
import * as XLSX from 'xlsx';
import {
  parseExcelWorkbook,
  parseCSVorText,
  generateExcelTemplateBuffer,
  generateCSVTemplateString,
} from './utils/studentImportParser';

export const SuperAdminDashboard = ({ defaultTab = 'hierarchy' }) => {
  const { colors } = useTheme();
  const [stats, setStats] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [branches, setBranches] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const onPullRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchAdminData();
    } finally {
      setRefreshing(false);
    }
  };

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
  const [newDivision, setNewDivision] = useState({
    collegeId: '',
    branchId: '',
    name: '',
    semester: 4,
    academicYear: '2026-2027',
  });
  const [newSubject, setNewSubject] = useState({
    name: '',
    code: '',
    semester: 4,
    facultyName: '',
    totalUnits: 5,
  });
  const [targetPromoteSemester, setTargetPromoteSemester] = useState(5);
  const [newStudent, setNewStudent] = useState({
    name: '',
    rollNo: '',
    srNo: '',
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
  const currentCollege = colleges.find((c) => c._id === selectedCollegeId);
  const filteredBranches = branches.filter(
    (b) => (b.collegeId?._id || b.collegeId) === selectedCollegeId
  );
  const currentBranch = branches.find((b) => b._id === selectedBranchId);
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
          academicYear: '2026-2027',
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
    return parseCSVorText(text);
  };

  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'text/csv',
          'text/comma-separated-values',
          'text/plain',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          '*/*',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const file = result.assets[0];
      setUploadedFileName(file.name);

      const isExcel =
        file.name?.toLowerCase().endsWith('.xlsx') ||
        file.name?.toLowerCase().endsWith('.xls') ||
        file.mimeType?.includes('sheet') ||
        file.mimeType?.includes('excel');

      if (Platform.OS === 'web' && file.file) {
        if (isExcel) {
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              const data = new Uint8Array(e.target.result);
              const workbook = XLSX.read(data, { type: 'array' });
              const parsed = parseExcelWorkbook(workbook);
              setBulkStudentsList(parsed);
            } catch (err) {
              Alert.alert('Excel Read Error', 'Failed to parse Excel file. Please ensure it is a valid .xlsx or .xls file.');
            }
          };
          reader.readAsArrayBuffer(file.file);
        } else {
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              const text = e.target.result;
              setRawCSVText(text);
              const parsed = parseCSVorText(text);
              setBulkStudentsList(parsed);
            } catch (err) {
              Alert.alert('CSV Read Error', 'Failed to parse CSV file.');
            }
          };
          reader.readAsText(file.file);
        }
      } else {
        const response = await fetch(file.uri);
        if (isExcel) {
          const arrayBuffer = await response.arrayBuffer();
          const data = new Uint8Array(arrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const parsed = parseExcelWorkbook(workbook);
          setBulkStudentsList(parsed);
        } else {
          const text = await response.text();
          setRawCSVText(text);
          const parsed = parseCSVorText(text);
          setBulkStudentsList(parsed);
        }
      }
    } catch (err) {
      Alert.alert(
        'File Read Notice',
        'Could not open file directly. You can paste the CSV / student rows into the text box.'
      );
    }
  };

  const handleDownloadExcelTemplate = () => {
    try {
      const b64 = generateExcelTemplateBuffer();
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const byteCharacters = atob(b64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'CR_Connect_Student_Import_Template.xlsx');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        Alert.alert(
          'Template Downloaded',
          'Excel template "CR_Connect_Student_Import_Template.xlsx" downloaded.'
        );
      } else {
        Alert.alert(
          'Excel Template Available',
          'Template contains headers: Sr. No., Roll No, Student Name, Gender.'
        );
      }
    } catch (e) {
      Alert.alert('Error', 'Could not generate Excel template.');
    }
  };

  const handleDownloadCSVTemplate = () => {
    const templateCSV = generateCSVTemplateString();

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([templateCSV], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'cr_connect_students_template.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      Alert.alert(
        'Template Downloaded',
        'CSV template "cr_connect_students_template.csv" has been downloaded.'
      );
    } else {
      setRawCSVText(templateCSV);
      setBulkStudentsList(parseCSVorText(templateCSV));
      Alert.alert(
        'Sample Template Loaded',
        'Sample template loaded into the editor with sample rows.'
      );
    }
  };

  const handleBulkImportStudents = async () => {
    if (!selectedCollegeId || !selectedBranchId || !selectedDivisionId || !currentDivision) {
      Alert.alert('Selection Missing', 'Please select College, Branch, and Division');
      return;
    }
    if (!bulkStudentsList || bulkStudentsList.length === 0) {
      Alert.alert(
        'No Students Found',
        'Please choose an Excel / CSV file or paste valid student rows.'
      );
      return;
    }

    const validStudents = bulkStudentsList.filter((s) => s.isValid && !s.isDuplicate);
    if (validStudents.length === 0) {
      Alert.alert(
        'No Valid Students',
        'Please fix row errors (missing Roll No, Student Name, or Gender) or duplicates before importing.'
      );
      return;
    }

    try {
      setIsImporting(true);
      const res = await api.post('/admin/students/bulk', {
        collegeId: selectedCollegeId,
        branchId: selectedBranchId,
        divisionId: selectedDivisionId,
        semester: currentDivision.semester,
        students: validStudents.map((s) => ({
          srNo: s.srNo,
          rollNo: s.rollNo,
          studentName: s.studentName,
          gender: s.gender,
        })),
      });

      if (res.data.success) {
        setImportResult(res.data);
        setShowBulkImportModal(false);
        setShowCredentialsModal(true);
        setBulkStudentsList([]);
        setRawCSVText('');
        setUploadedFileName('');
        await fetchAdminData();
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
      Alert.alert(
        'Credentials Ready',
        `Generated ${importResult.students.length} student logins with default passwords set to their Roll Number.`
      );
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
        divisionId,
        userId: studentId,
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
        Alert.alert(
          'Semester Promoted',
          res.data.message || 'Division and students promoted successfully'
        );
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
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading Super Admin Console...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onPullRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      {/* Header Banner */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            ⚡ Super Admin Console
          </Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            Platform Hierarchy, Classes, CR/LR & Announcements
          </Text>
        </View>
        <RoleBadge role="superadmin" />
      </View>

      {/* Main Mode Switcher */}
      <View
        style={[
          styles.mainTabs,
          {
            backgroundColor: colors.cardSecondary,
            borderColor: colors.border,
            borderWidth: 1,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.mainTabBtn,
            mainTab === 'hierarchy' && [
              styles.mainTabBtnActive,
              { backgroundColor: colors.primary },
            ],
          ]}
          onPress={() => setMainTab('hierarchy')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="git-network-outline"
            size={18}
            color={mainTab === 'hierarchy' ? '#FFF' : colors.textSecondary}
          />
          <Text
            style={[
              styles.mainTabBtnText,
              { color: colors.textSecondary },
              mainTab === 'hierarchy' && styles.mainTabBtnTextActive,
            ]}
          >
            Classes & Hierarchy
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.mainTabBtn,
            mainTab === 'announcements' && [
              styles.mainTabBtnActive,
              { backgroundColor: colors.primary },
            ],
          ]}
          onPress={() => setMainTab('announcements')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="megaphone-outline"
            size={18}
            color={mainTab === 'announcements' ? '#FFF' : colors.textSecondary}
          />
          <Text
            style={[
              styles.mainTabBtnText,
              { color: colors.textSecondary },
              mainTab === 'announcements' && styles.mainTabBtnTextActive,
            ]}
          >
            Announcements
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.mainTabBtn,
            mainTab === 'overview' && [
              styles.mainTabBtnActive,
              { backgroundColor: colors.primary },
            ],
          ]}
          onPress={() => setMainTab('overview')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="bar-chart-outline"
            size={18}
            color={mainTab === 'overview' ? '#FFF' : colors.textSecondary}
          />
          <Text
            style={[
              styles.mainTabBtnText,
              { color: colors.textSecondary },
              mainTab === 'overview' && styles.mainTabBtnTextActive,
            ]}
          >
            Stats & Analytics
          </Text>
        </TouchableOpacity>
      </View>

      {/* ============================================================ */}
      {/* TAB 1: ACADEMIC HIERARCHY SELECTOR & CLASS CONSOLE           */}
      {/* ============================================================ */}
      {mainTab === 'hierarchy' && (
        <HierarchyTab
          colleges={colleges}
          selectedCollegeId={selectedCollegeId}
          setSelectedCollegeId={setSelectedCollegeId}
          setShowCollegeModal={setShowCollegeModal}
          handleDeleteCollege={handleDeleteCollege}
          branches={branches}
          filteredBranches={filteredBranches}
          selectedBranchId={selectedBranchId}
          setSelectedBranchId={setSelectedBranchId}
          setShowBranchModal={setShowBranchModal}
          handleDeleteBranch={handleDeleteBranch}
          divisions={divisions}
          filteredDivisions={filteredDivisions}
          selectedDivisionId={selectedDivisionId}
          setSelectedDivisionId={setSelectedDivisionId}
          setShowDivisionModal={setShowDivisionModal}
          handleDeleteDivision={handleDeleteDivision}
          currentDivision={currentDivision}
          semesterSubjects={semesterSubjects}
          divisionStudents={divisionStudents}
          setTargetPromoteSemester={setTargetPromoteSemester}
          setShowPromoteModal={setShowPromoteModal}
          handleRemoveRep={handleRemoveRep}
          setAssigningRep={setAssigningRep}
          setShowSubjectModal={setShowSubjectModal}
          handleDeleteSubject={handleDeleteSubject}
          setBulkStudentsList={setBulkStudentsList}
          setRawCSVText={setRawCSVText}
          setUploadedFileName={setUploadedFileName}
          setShowBulkImportModal={setShowBulkImportModal}
          setShowStudentModal={setShowStudentModal}
          handleAssignRep={handleAssignRep}
          handleResetPassword={handleResetPassword}
          handleDeleteStudent={handleDeleteStudent}
          onRefresh={fetchAdminData}
          loading={loading}
        />
      )}

      {/* ============================================================ */}
      {/* TAB 2: OFFICIAL ANNOUNCEMENTS MANAGEMENT                     */}
      {/* ============================================================ */}
      {mainTab === 'announcements' && (
        <AnnouncementsTab
          announcements={announcements}
          setShowAnnouncementModal={setShowAnnouncementModal}
          handleTogglePinAnnouncement={handleTogglePinAnnouncement}
          handleDeleteAnnouncement={handleDeleteAnnouncement}
        />
      )}

      {/* ============================================================ */}
      {/* TAB 3: OVERVIEW & SYSTEM STATS                               */}
      {/* ============================================================ */}
      {mainTab === 'overview' && (
        <OverviewTab
          stats={stats}
          colleges={colleges}
          branches={branches}
          divisions={divisions}
          subjects={subjects}
          students={students}
        />
      )}

      {/* ============================================================ */}
      {/* MODALS SECTION                                               */}
      {/* ============================================================ */}

      <AddCollegeModal
        visible={showCollegeModal}
        onClose={() => setShowCollegeModal(false)}
        collegeData={newCollege}
        setCollegeData={setNewCollege}
        onSubmit={handleCreateCollege}
      />

      <AddBranchModal
        visible={showBranchModal}
        onClose={() => setShowBranchModal(false)}
        branchData={newBranch}
        setBranchData={setNewBranch}
        currentCollege={currentCollege}
        onSubmit={handleCreateBranch}
      />

      <AddDivisionModal
        visible={showDivisionModal}
        onClose={() => setShowDivisionModal(false)}
        divisionData={newDivision}
        setDivisionData={setNewDivision}
        currentBranch={currentBranch}
        onSubmit={handleCreateDivision}
      />

      <AddSubjectModal
        visible={showSubjectModal}
        onClose={() => setShowSubjectModal(false)}
        subjectData={newSubject}
        setSubjectData={setNewSubject}
        currentDivision={currentDivision}
        onSubmit={handleCreateSubject}
      />

      <PromoteSemesterModal
        visible={showPromoteModal}
        onClose={() => setShowPromoteModal(false)}
        targetPromoteSemester={targetPromoteSemester}
        setTargetPromoteSemester={setTargetPromoteSemester}
        currentDivision={currentDivision}
        onSubmit={handlePromoteSemester}
      />

      <AddStudentModal
        visible={showStudentModal}
        onClose={() => setShowStudentModal(false)}
        studentData={newStudent}
        setStudentData={setNewStudent}
        currentDivision={currentDivision}
        onSubmit={handleCreateStudent}
      />

      <BulkImportModal
        visible={showBulkImportModal}
        onClose={() => setShowBulkImportModal(false)}
        currentCollege={currentCollege}
        currentBranch={currentBranch}
        currentDivision={currentDivision}
        bulkInputMode={bulkInputMode}
        setBulkInputMode={setBulkInputMode}
        uploadedFileName={uploadedFileName}
        rawCSVText={rawCSVText}
        setRawCSVText={setRawCSVText}
        bulkStudentsList={bulkStudentsList}
        setBulkStudentsList={setBulkStudentsList}
        parseCSVText={parseCSVText}
        handleDownloadExcelTemplate={handleDownloadExcelTemplate}
        handleDownloadCSVTemplate={handleDownloadCSVTemplate}
        handlePickFile={handlePickFile}
        handleBulkImportStudents={handleBulkImportStudents}
        isImporting={isImporting}
      />

      <CredentialsModal
        visible={showCredentialsModal}
        onClose={() => {
          setShowCredentialsModal(false);
          fetchAdminData();
        }}
        importResult={importResult}
        handleCopyCredentials={handleCopyCredentials}
      />

      <AnnouncementModal
        visible={showAnnouncementModal}
        onClose={() => setShowAnnouncementModal(false)}
        announcementData={newAnnouncement}
        setAnnouncementData={setNewAnnouncement}
        onSubmit={handleCreateAnnouncement}
      />

      <AssignRepModal
        assigningRep={assigningRep}
        onClose={() => setAssigningRep(null)}
        currentDivision={currentDivision}
        divisionStudents={divisionStudents}
        handleAssignRep={handleAssignRep}
      />
    </ScrollView>
  );
};

export default SuperAdminDashboard;
